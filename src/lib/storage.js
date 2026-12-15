import { STORAGE_KEY, SCHEMA_VERSION, SETTINGS_SCHEMA, DEFAULT_SETTINGS, HISTORY_LIMIT, clampBoard } from './constants.js';

const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const num = (v, d = 0, min = 0, max = Number.MAX_SAFE_INTEGER) => {
  const n = Number(v);
  return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : d;
};
const badKey = (k) => k === '__proto__' || k === 'constructor' || k === 'prototype';

export function newPerDiff() {
  return { games: 0, wins: 0, totalWinTime: 0, bestTime: 0, bestScore: 0 };
}

export function defaultData() {
  return {
    v: SCHEMA_VERSION,
    settings: { ...DEFAULT_SETTINGS },
    stats: {
      games: 0, wins: 0, losses: 0, totalTime: 0, totalClicks: 0, flagsPlaced: 0, chords: 0,
      currentStreak: 0, bestStreak: 0, bestScore: 0, bestCombo: 0, bestEndless: 0,
      perDiff: {}, counters: {}
    },
    history: [],
    achievements: { unlocked: {} },
    daily: { results: {}, streak: 0, bestStreak: 0, lastWinDate: '' },
    profile: { xp: 0 },
    lastCustom: { rows: 12, cols: 12, mines: 25 },
    meta: { createdAt: Date.now(), onboarded: false, installHintDismissed: false }
  };
}

export function sanitizeSettings(raw) {
  const src = isObj(raw) ? raw : {};
  const out = {};
  for (const k of Object.keys(SETTINGS_SCHEMA)) {
    const s = SETTINGS_SCHEMA[k];
    const v = src[k];
    if (s.type === 'boolean') out[k] = typeof v === 'boolean' ? v : s.def;
    else if (s.type === 'enum') out[k] = s.values.includes(v) ? v : s.def;
    else out[k] = typeof v === 'number' && Number.isFinite(v) ? Math.round(Math.min(s.max, Math.max(s.min, v))) : s.def;
  }
  return out;
}

const NUM_KEYS = ['time', 'score', 'clicks', 'effective', 'accuracy', 'bv', 'bvps', 'efficiency', 'hints', 'flags', 'chords', 'combo', 'streak', 'rows', 'cols', 'mines', 'mult', 'revealed', 'forgiven'];

function sanitizeEntry(e) {
  if (!isObj(e) || typeof e.id !== 'string' || typeof e.won !== 'boolean') return null;
  const str = (v, d) => (typeof v === 'string' ? v : d);
  const out = {
    id: e.id.slice(0, 40),
    at: num(e.at, 0),
    won: e.won,
    mode: str(e.mode, 'classic'),
    difficulty: str(e.difficulty, 'beginner'),
    boardKey: str(e.boardKey, str(e.difficulty, 'beginner')),
    seed: str(e.seed, '').slice(0, 40),
    daily: str(e.daily, ''),
    reason: str(e.reason, ''),
    noGuess: !!e.noGuess,
    practice: !!e.practice
  };
  for (const k of NUM_KEYS) out[k] = num(e[k], 0, 0, 1e12);
  return out;
}

export function sanitizeData(raw) {
  const d = defaultData();
  if (!isObj(raw)) return d;
  d.settings = sanitizeSettings(raw.settings);

  if (isObj(raw.stats)) {
    const s = raw.stats;
    for (const k of ['games', 'wins', 'losses', 'totalTime', 'totalClicks', 'flagsPlaced', 'chords', 'currentStreak', 'bestStreak', 'bestScore', 'bestCombo', 'bestEndless']) {
      d.stats[k] = num(s[k], 0);
    }
    if (isObj(s.perDiff)) {
      for (const key of Object.keys(s.perDiff).slice(0, 200)) {
        const p = s.perDiff[key];
        if (badKey(key) || !isObj(p)) continue;
        d.stats.perDiff[key] = { games: num(p.games), wins: num(p.wins), totalWinTime: num(p.totalWinTime), bestTime: num(p.bestTime), bestScore: num(p.bestScore) };
      }
    }
    if (isObj(s.counters)) {
      for (const key of Object.keys(s.counters).slice(0, 60)) {
        if (!badKey(key)) d.stats.counters[key] = num(s.counters[key]);
      }
    }
  }

  if (Array.isArray(raw.history)) d.history = raw.history.map(sanitizeEntry).filter(Boolean).slice(0, HISTORY_LIMIT);

  if (isObj(raw.achievements) && isObj(raw.achievements.unlocked)) {
    for (const id of Object.keys(raw.achievements.unlocked).slice(0, 200)) {
      if (!badKey(id)) d.achievements.unlocked[id] = num(raw.achievements.unlocked[id], 0);
    }
  }

  if (isObj(raw.daily)) {
    const r = raw.daily;
    d.daily.streak = num(r.streak);
    d.daily.bestStreak = num(r.bestStreak);
    d.daily.lastWinDate = typeof r.lastWinDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(r.lastWinDate) ? r.lastWinDate : '';
    if (isObj(r.results)) {
      for (const key of Object.keys(r.results).slice(0, 800)) {
        const x = r.results[key];
        if (!/^\d{4}-\d{2}-\d{2}$/.test(key) || !isObj(x)) continue;
        d.daily.results[key] = { won: !!x.won, attempts: num(x.attempts), time: num(x.time), score: num(x.score), at: num(x.at) };
      }
    }
  }

  if (isObj(raw.profile)) d.profile.xp = num(raw.profile.xp);
  if (isObj(raw.lastCustom)) d.lastCustom = clampBoard(raw.lastCustom.rows, raw.lastCustom.cols, raw.lastCustom.mines);
  if (isObj(raw.meta)) {
    d.meta.createdAt = num(raw.meta.createdAt, Date.now());
    d.meta.onboarded = !!raw.meta.onboarded;
    d.meta.installHintDismissed = !!raw.meta.installHintDismissed;
  }
  d.v = SCHEMA_VERSION;
  return d;
}

const MIGRATIONS = {};

export function migrate(raw) {
  if (!isObj(raw)) return null;
  let v = Number(raw.v) || 0;
  let cur = raw;
  while (v < SCHEMA_VERSION) {
    const fn = MIGRATIONS[v];
    if (fn) cur = fn(cur);
    v += 1;
  }
  return { ...cur, v: SCHEMA_VERSION };
}

export function loadData() {
  let text = null;
  try {
    text = localStorage.getItem(STORAGE_KEY);
    if (!text) return { data: defaultData(), recovered: false };
    return { data: sanitizeData(migrate(JSON.parse(text))), recovered: false };
  } catch (e) {
    try { if (text) localStorage.setItem(STORAGE_KEY + '.corrupt', text.slice(0, 200000)); } catch (e2) {}
    return { data: defaultData(), recovered: !!text };
  }
}

export function saveData(data) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    return true;
  } catch (e) {
    return false;
  }
}

export function storageUsage() {
  let bytes = 0;
  try {
    const t = localStorage.getItem(STORAGE_KEY);
    bytes = t ? t.length * 2 : 0;
  } catch (e) { bytes = 0; }
  const limit = 5 * 1024 * 1024;
  return { bytes, limit, pct: Math.min(1, bytes / limit) };
}

export function exportJSON(data) {
  return JSON.stringify({ app: 'mines', version: SCHEMA_VERSION, exportedAt: new Date().toISOString(), data }, null, 2);
}

export function parseImport(text) {
  let parsed;
  try { parsed = JSON.parse(text); } catch (e) { throw new Error('This file is not valid JSON.'); }
  const payload = isObj(parsed) && isObj(parsed.data) ? parsed.data : parsed;
  if (!isObj(payload) || !isObj(payload.stats)) throw new Error('This file does not look like a Mines export.');
  return sanitizeData(migrate(payload));
}
