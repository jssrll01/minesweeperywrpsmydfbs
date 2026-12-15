import { HIDDEN, REVEALED, FLAG, QUESTION, MINE_SHOWN, WRONG_FLAG, neighborTable } from './grid.js';
import { makeRng } from './rng.js';
import { isSolvable } from './solver.js';

export { HIDDEN, REVEALED, FLAG, QUESTION, MINE_SHOWN, WRONG_FLAG };

export function createBoard(rows, cols) {
  const size = rows * cols;
  return {
    rows, cols, size,
    mines: new Uint8Array(size),
    counts: new Uint8Array(size),
    state: new Uint8Array(size),
    wave: new Uint8Array(size),
    revealed: 0, flags: 0, mineCount: 0, placed: false
  };
}

export function cloneBoard(b) {
  return { ...b, state: b.state.slice(), wave: b.wave.slice() };
}

export function placeMines(board, safeIdx, mineCount, rng, safeStart = true) {
  const { rows, cols, size } = board;
  const nb = neighborTable(rows, cols);
  const total = Math.max(0, Math.min(mineCount, size - 1));
  const mines = new Uint8Array(size);
  const safe = new Uint8Array(size);
  if (safeIdx >= 0) {
    safe[safeIdx] = 1;
    if (safeStart) { const l = nb[safeIdx]; for (let k = 0; k < l.length; k++) safe[l[k]] = 1; }
  }
  let safeCount = 0;
  for (let i = 0; i < size; i++) safeCount += safe[i];
  if (size - safeCount < total) {
    safe.fill(0);
    if (safeIdx >= 0) safe[safeIdx] = 1;
  }

  const order = new Uint16Array(size);
  for (let i = 0; i < size; i++) order[i] = i;
  for (let k = 0; k < total; k++) {
    const j = k + Math.floor(rng() * (size - k));
    const tmp = order[k]; order[k] = order[j]; order[j] = tmp;
    mines[order[k]] = 1;
  }

  let cursor = 0;
  for (let i = 0; i < size; i++) {
    if (safe[i] && mines[i]) {
      mines[i] = 0;
      while (cursor < size && (mines[cursor] || safe[cursor])) cursor++;
      if (cursor < size) mines[cursor] = 1;
    }
  }

  const counts = new Uint8Array(size);
  for (let i = 0; i < size; i++) {
    if (mines[i]) continue;
    let n = 0;
    const l = nb[i];
    for (let k = 0; k < l.length; k++) n += mines[l[k]];
    counts[i] = n;
  }
  return { ...board, state: board.state.slice(), wave: board.wave.slice(), mines, counts, mineCount: total, placed: true };
}

export function generateBoard({ rows, cols, mines, seed, safeIdx, safeStart, noGuess }) {
  const base = createBoard(rows, cols);
  if (!noGuess || !safeStart || safeIdx < 0) {
    return { board: placeMines(base, safeIdx, mines, makeRng(seed), safeStart), noGuess: false };
  }
  const t0 = Date.now();
  let last = null;
  for (let a = 0; a < 80; a++) {
    const b = placeMines(base, safeIdx, mines, makeRng(seed + '#' + a), true);
    last = b;
    if (isSolvable(b, safeIdx)) return { board: b, noGuess: true };
    if (Date.now() - t0 > 350) break;
  }
  return { board: last, noGuess: false };
}

export function revealFrom(b, start, w0 = 0) {
  const { state, counts, mines, wave } = b;
  const nb = neighborTable(b.rows, b.cols);
  const s0 = state[start];
  if ((s0 !== HIDDEN && s0 !== QUESTION) || mines[start]) return 0;
  const q = new Uint16Array(b.size);
  let head = 0;
  let tail = 0;
  state[start] = REVEALED;
  wave[start] = w0;
  q[tail++] = start;
  while (head < tail) {
    const cur = q[head++];
    if (counts[cur] !== 0) continue;
    const d = Math.min(60, wave[cur] + 1);
    const l = nb[cur];
    for (let k = 0; k < l.length; k++) {
      const n = l[k];
      const s = state[n];
      if ((s === HIDDEN || s === QUESTION) && !mines[n]) {
        state[n] = REVEALED;
        wave[n] = d;
        q[tail++] = n;
      }
    }
  }
  b.revealed += tail;
  return tail;
}

export function chordReveal(b, idx) {
  const { state, counts, mines } = b;
  if (state[idx] !== REVEALED || counts[idx] === 0) return null;
  const l = neighborTable(b.rows, b.cols)[idx];
  let f = 0;
  for (let k = 0; k < l.length; k++) if (state[l[k]] === FLAG) f++;
  if (f !== counts[idx]) return null;
  let opened = 0;
  let hit = -1;
  for (let k = 0; k < l.length; k++) {
    const n = l[k];
    const s = state[n];
    if (s === HIDDEN || s === QUESTION) {
      if (mines[n]) { if (hit < 0) hit = n; } else opened += revealFrom(b, n, 0);
    }
  }
  return { opened, hit };
}

export function toggleMark(b, i, useQuestion) {
  const s = b.state[i];
  if (s === HIDDEN) { b.state[i] = FLAG; b.flags++; return FLAG; }
  if (s === FLAG) {
    b.flags--;
    if (useQuestion) { b.state[i] = QUESTION; return QUESTION; }
    b.state[i] = HIDDEN;
    return HIDDEN;
  }
  if (s === QUESTION) { b.state[i] = HIDDEN; return HIDDEN; }
  return -1;
}

export function applyLoss(b, exploded) {
  const { mines, state, wave, cols, size } = b;
  const er = exploded >= 0 ? Math.floor(exploded / cols) : 0;
  const ec = exploded >= 0 ? exploded % cols : 0;
  for (let i = 0; i < size; i++) {
    const r = Math.floor(i / cols);
    const c = i % cols;
    const dist = exploded >= 0 ? Math.max(Math.abs(r - er), Math.abs(c - ec)) : (r + c) >> 1;
    if (mines[i] && state[i] !== FLAG) { state[i] = MINE_SHOWN; wave[i] = Math.min(60, dist); }
    else if (!mines[i] && state[i] === FLAG) { state[i] = WRONG_FLAG; wave[i] = Math.min(60, dist); }
  }
}

export function applyWin(b, autoFlag) {
  const { mines, state, wave, cols, size } = b;
  let flags = 0;
  for (let i = 0; i < size; i++) {
    const r = Math.floor(i / cols);
    const c = i % cols;
    wave[i] = Math.min(60, r + c);
    if (mines[i]) { if (autoFlag) state[i] = FLAG; }
    if (state[i] === FLAG) flags++;
  }
  b.flags = flags;
}

export function computeBV(b) {
  const { rows, cols, size, counts, mines } = b;
  const nb = neighborTable(rows, cols);
  const seen = new Uint8Array(size);
  let bv = 0;
  for (let i = 0; i < size; i++) {
    if (mines[i] || seen[i] || counts[i] !== 0) continue;
    bv++;
    const q = [i];
    seen[i] = 1;
    while (q.length) {
      const c = q.pop();
      const l = nb[c];
      for (let k = 0; k < l.length; k++) {
        const n = l[k];
        if (seen[n] || mines[n]) continue;
        seen[n] = 1;
        if (counts[n] === 0) q.push(n);
      }
    }
  }
  for (let i = 0; i < size; i++) if (!mines[i] && !seen[i]) bv++;
  return bv;
}
