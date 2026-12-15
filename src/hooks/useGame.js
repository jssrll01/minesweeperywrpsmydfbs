import { useEffect, useMemo, useReducer, useRef } from 'react';
import { HIDDEN, REVEALED, FLAG, QUESTION, createBoard, generateBoard, revealFrom, chordReveal, toggleMark, applyLoss, applyWin, computeBV } from '../lib/engine.js';
import { findHint } from '../lib/solver.js';
import { MODES } from '../lib/constants.js';
import { cellPoints, winBonus } from '../lib/scoring.js';
import { playSound } from '../lib/sound.js';
import { vibrate } from '../lib/haptics.js';
import { randomSeed } from '../lib/rng.js';
import { ACHIEVEMENTS } from '../lib/achievements.js';
import { buildConfig } from '../lib/gameConfig.js';
import { useData } from '../store/DataContext.jsx';
import { useToast } from '../store/ToastContext.jsx';

let gid = 0;
const now = () => performance.now();
const modeOf = (s) => MODES[s.cfg.mode] || MODES.classic;
const elapsedOf = (s) => (s.status === 'playing' ? s.acc + (now() - s.startedAt) : s.acc);
const live = (s) => s.status === 'ready' || s.status === 'playing';

function fresh(cfg, streak) {
  return {
    id: ++gid, cfg, board: createBoard(cfg.rows, cfg.cols), status: 'ready', startedAt: 0, acc: 0,
    clicks: 0, effective: 0, flagsPlaced: 0, chords: 0, hints: 0, combo: 0, bestCombo: 0, lastAct: 0,
    score: 0, forgiven: 0, exploded: -1, hint: null, result: null, streak, flagMode: false,
    genNoGuess: false, timeoutId: 0, hintTimer: 0
  };
}

function makeApi(g, sRef, dRef, force) {
  const stop = (s) => { clearTimeout(s.timeoutId); clearTimeout(s.hintTimer); };

  function schedule(s) {
    clearTimeout(s.timeoutId);
    if (s.cfg.timeLimit > 0 && s.status === 'playing') {
      s.timeoutId = setTimeout(() => {
        if (g.current === s && s.status === 'playing') finish(false, 'time', -1);
      }, Math.max(0, s.cfg.timeLimit - elapsedOf(s)));
    }
  }

  function finish(won, reason, exploded) {
    const s = g.current;
    if (s.status !== 'playing') return;
    const st = sRef.current;
    const b = s.board;
    const cfg = s.cfg;
    const time = reason === 'time' ? cfg.timeLimit : elapsedOf(s);
    s.acc = time;
    s.status = won ? 'won' : 'lost';
    stop(s);
    if (won) applyWin(b, st.autoFlagOnWin);
    else { s.exploded = exploded; applyLoss(b, exploded); }
    const bv = computeBV(b);
    const accuracy = s.clicks > 0 ? Math.min(1, s.effective / s.clicks) : 1;
    if (won) {
      s.score += winBonus({ mult: cfg.mult, timeMs: time, bv, mines: b.mineCount, hintsUsed: s.hints, accuracy, forgiven: s.forgiven });
      s.streak += 1;
    }
    const entry = {
      id: Date.now().toString(36) + Math.floor(Math.random() * 1e5).toString(36),
      at: Date.now(), won, mode: cfg.mode, difficulty: cfg.difficulty, boardKey: cfg.boardKey || cfg.difficulty,
      seed: cfg.seed, daily: cfg.daily || '', reason, noGuess: s.genNoGuess, practice: !!cfg.practice,
      time, score: s.score, clicks: s.clicks, effective: s.effective, accuracy, bv,
      bvps: time > 0 ? bv / (time / 1000) : 0, efficiency: s.clicks > 0 ? Math.min(1, bv / s.clicks) : 0,
      hints: s.hints, flags: s.flagsPlaced, chords: s.chords, combo: s.bestCombo,
      streak: cfg.mode === 'endless' ? s.streak : 0, rows: cfg.rows, cols: cfg.cols, mines: b.mineCount,
      mult: cfg.mult, revealed: b.revealed, forgiven: s.forgiven
    };
    const out = dRef.current.recordResult(entry);
    s.result = { entry, out, seen: false };
    if (won) { playSound('win'); vibrate([20, 40, 20, 40, 60]); }
    else { playSound('explode'); vibrate([60, 40, 120]); }
    out.unlocked.forEach((id) => {
      const a = ACHIEVEMENTS.find((x) => x.id === id);
      if (a) dRef.current.toast.push({ kind: 'achievement', title: 'Achievement unlocked', message: a.title, icon: a.icon, duration: 4200 });
    });
    if (out.unlocked.length) setTimeout(() => playSound('unlock'), 900);
    force();
  }

  function place(s, i) {
    if (s.board.placed) return;
    const c = s.cfg;
    const gen = generateBoard({ rows: c.rows, cols: c.cols, mines: c.mines, seed: c.seed, safeIdx: i, safeStart: c.daily ? true : c.safeStart, noGuess: c.noGuess });
    gen.board.state.set(s.board.state);
    gen.board.flags = s.board.flags;
    s.board = gen.board;
    s.genNoGuess = gen.noGuess;
  }

  function opened(s, n) {
    const t = now();
    s.effective += 1;
    s.combo = s.combo > 0 && t - s.lastAct <= 4000 ? s.combo + 1 : 1;
    s.lastAct = t;
    s.bestCombo = Math.max(s.bestCombo, s.combo);
    s.score += cellPoints(n, s.combo, s.cfg.mult);
    playSound('reveal');
    vibrate(8);
    const b = s.board;
    if (b.revealed >= b.size - b.mineCount) finish(true, 'clear', -1);
  }

  function hit(s, i) {
    const c = s.cfg;
    if (sRef.current.forgiveness && !c.daily && c.mode !== 'speedrun' && s.forgiven < 1) {
      s.board.state[i] = FLAG;
      s.board.flags += 1;
      s.forgiven += 1;
      s.combo = 0;
      playSound('explode');
      vibrate([40, 40, 40]);
      dRef.current.toast.info('Mistake forgiven', 'The mine was flagged for you. One per game.');
      force();
      return;
    }
    finish(false, 'mine', i);
  }

  function reveal(s, i) {
    const cur = s.board.state[i];
    if (cur !== HIDDEN && cur !== QUESTION) return;
    if (s.status === 'ready') {
      place(s, i);
      s.status = 'playing';
      s.startedAt = now();
      schedule(s);
    }
    const b = s.board;
    s.clicks += 1;
    if (b.mines[i]) { hit(s, i); return; }
    const n = revealFrom(b, i, 0);
    if (n > 0) opened(s, n);
    force();
  }

  function chord(s, i) {
    if (!sRef.current.chordEnabled || s.board.state[i] !== REVEALED || s.status !== 'playing') return;
    const r = chordReveal(s.board, i);
    if (!r) { vibrate(6); return; }
    if (r.opened === 0 && r.hit < 0) return;
    s.clicks += 1;
    s.chords += 1;
    if (r.hit >= 0) {
      if (r.opened > 0) s.effective += 1;
      hit(s, r.hit);
    } else opened(s, r.opened);
    force();
  }

  function mark(s, i) {
    if (s.board.state[i] === REVEALED) { chord(s, i); return; }
    const res = toggleMark(s.board, i, sRef.current.questionMarks);
    if (res === FLAG) { s.flagsPlaced += 1; playSound('flag'); vibrate(14); }
    else if (res >= 0) { playSound('unflag'); vibrate(8); }
    force();
  }

  function start(cfg, keepStreak) {
    const old = g.current;
    stop(old);
    g.current = fresh(cfg, keepStreak && cfg.mode === 'endless' ? old.streak : 0);
    force();
  }

  return {
    start,
    newGame() {
      const s = g.current;
      const st = sRef.current;
      const d = !!s.cfg.daily;
      start({ ...s.cfg, seed: d ? s.cfg.seed : randomSeed(), safeStart: d ? true : st.safeStart, noGuess: d ? true : st.noGuess }, s.status === 'won');
    },
    replay() { start({ ...g.current.cfg }, false); },
    tap(i) {
      const s = g.current;
      if (!live(s)) return;
      const cur = s.board.state[i];
      if (cur === REVEALED) { chord(s, i); return; }
      if (s.flagMode) { mark(s, i); return; }
      if (cur === FLAG) { vibrate(10); return; }
      reveal(s, i);
    },
    longPress(i) { const s = g.current; if (live(s)) mark(s, i); },
    toggleFlagMode() { const s = g.current; s.flagMode = !s.flagMode; playSound('tap'); force(); },
    hint() {
      const s = g.current;
      const st = sRef.current;
      const m = modeOf(s);
      if (!st.hintsEnabled || !m.hints) return { ok: false, msg: 'Hints are off for this mode.' };
      if (s.status === 'ready') return { ok: false, msg: 'Reveal a tile first.' };
      if (s.status !== 'playing') return { ok: false, msg: '' };
      if (!m.unlimitedHints && s.hints >= st.hintCount) return { ok: false, msg: 'No hints left.' };
      const h = findHint(s.board);
      if (!h) return { ok: false, msg: 'No hint available.' };
      s.hints += 1;
      s.hint = h;
      clearTimeout(s.hintTimer);
      s.hintTimer = setTimeout(() => { if (g.current === s) { s.hint = null; force(); } }, 3000);
      playSound('hint');
      vibrate(12);
      force();
      return { ok: true, msg: '' };
    },
    pause() {
      const s = g.current;
      if (s.status !== 'playing' || !modeOf(s).pause) return;
      s.acc = elapsedOf(s);
      s.status = 'paused';
      clearTimeout(s.timeoutId);
      force();
    },
    resume() {
      const s = g.current;
      if (s.status !== 'paused') return;
      s.status = 'playing';
      s.startedAt = now();
      schedule(s);
      force();
    },
    togglePause() { if (g.current.status === 'paused') this.resume(); else this.pause(); },
    getElapsed() { return elapsedOf(g.current); },
    dispose() { stop(g.current); }
  };
}

export default function useGameEngine() {
  const { data, settings, recordResult } = useData();
  const toast = useToast();
  const [version, force] = useReducer((x) => x + 1, 0);
  const sRef = useRef(settings);
  sRef.current = settings;
  const dRef = useRef(null);
  dRef.current = { recordResult, toast };
  const g = useRef(null);
  if (!g.current) {
    g.current = fresh(buildConfig({ difficulty: settings.defaultDifficulty, mode: settings.defaultMode, custom: data.lastCustom, settings }), 0);
  }
  const api = useMemo(() => {
    const a = makeApi(g, sRef, dRef, force);
    Object.keys(a).forEach((k) => { a[k] = a[k].bind(a); });
    return a;
  }, []);

  useEffect(() => {
    const h = () => { if (document.visibilityState === 'hidden' && sRef.current.autoPause) api.pause(); };
    document.addEventListener('visibilitychange', h);
    return () => document.removeEventListener('visibilitychange', h);
  }, [api]);
  useEffect(() => () => api.dispose(), [api]);

  const s = g.current;
  const m = modeOf(s);
  return {
    version, id: s.id, cfg: s.cfg, board: s.board, status: s.status, flagMode: s.flagMode, hint: s.hint,
    exploded: s.exploded, score: s.score, combo: s.combo, hints: s.hints,
    hintsAllowed: !!settings.hintsEnabled && !!m.hints, unlimitedHints: !!m.unlimitedHints,
    hintsLeft: m.unlimitedHints ? 0 : Math.max(0, settings.hintCount - s.hints),
    result: s.result, streak: s.streak, canPause: !!m.pause, minesLeft: s.cfg.mines - s.board.flags,
    ...api
  };
}
