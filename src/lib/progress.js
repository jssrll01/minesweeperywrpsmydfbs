import { levelFromXp } from './scoring.js';
import { newPerDiff, defaultData } from './storage.js';
import { addDays } from './format.js';
import { HISTORY_LIMIT } from './constants.js';
import { ACHIEVEMENTS, evaluateAchievements } from './achievements.js';

const KEYS = ['time', 'score', 'clicks', 'effective', 'accuracy', 'bv', 'bvps', 'efficiency', 'hints', 'flags', 'chords', 'combo', 'streak', 'rows', 'cols', 'mines', 'mult', 'revealed', 'forgiven'];

function toEntry(raw) {
  const out = {
    id: String(raw.id || Date.now() + '-' + Math.floor(Math.random() * 1e6)),
    at: Number.isFinite(Number(raw.at)) ? Number(raw.at) : Date.now(),
    won: !!raw.won,
    mode: raw.mode || 'classic',
    difficulty: raw.difficulty || 'beginner',
    boardKey: raw.boardKey || raw.difficulty || 'beginner',
    seed: raw.seed || '',
    daily: raw.daily || '',
    reason: raw.reason || '',
    noGuess: !!raw.noGuess,
    practice: !!raw.practice
  };
  for (const k of KEYS) {
    const n = Number(raw[k]);
    out[k] = Number.isFinite(n) ? n : 0;
  }
  return out;
}

export function applyResult(data, raw) {
  const e = toEntry(raw);
  const levelBefore = levelFromXp(data.profile.xp).level;
  if (e.practice) {
    return { data, entry: e, newBest: false, xpGain: 0, bonusXp: 0, levelBefore, levelAfter: levelBefore, unlocked: [] };
  }

  const stats = { ...data.stats, perDiff: { ...data.stats.perDiff }, counters: { ...data.stats.counters } };
  const pd = { ...newPerDiff(), ...(stats.perDiff[e.boardKey] || {}) };
  const c = stats.counters;
  const inc = (k) => { c[k] = (c[k] || 0) + 1; };

  stats.games += 1;
  pd.games += 1;
  stats.totalTime += e.time;
  stats.totalClicks += e.clicks;
  stats.flagsPlaced += e.flags;
  stats.chords += e.chords;
  stats.bestCombo = Math.max(stats.bestCombo, e.combo || 0);
  if (e.streak) stats.bestEndless = Math.max(stats.bestEndless, e.streak);

  let newBest = false;
  if (e.won) {
    stats.wins += 1;
    pd.wins += 1;
    pd.totalWinTime += e.time;
    stats.currentStreak += 1;
    stats.bestStreak = Math.max(stats.bestStreak, stats.currentStreak);
    stats.bestScore = Math.max(stats.bestScore, e.score);
    pd.bestScore = Math.max(pd.bestScore, e.score);
    if (!pd.bestTime || e.time < pd.bestTime) { pd.bestTime = e.time; newBest = true; }
    if (e.difficulty === 'beginner' && e.time <= 10000) inc('fastBeginner');
    if (e.difficulty === 'expert' && e.hints === 0) inc('expertNoHint');
    if (e.accuracy >= 1 && e.clicks >= 10) inc('perfectAcc');
    if (e.flags === 0) inc('noFlagWins');
    if (e.noGuess) inc('noGuessWins');
    if (e.difficulty === 'custom') inc('customWins');
    if (e.mode === 'speedrun') inc('speedrunWins');
    if (e.rows * e.cols >= 400) inc('largeWins');
  } else {
    stats.losses += 1;
    stats.currentStreak = 0;
  }
  stats.perDiff[e.boardKey] = pd;

  let daily = data.daily;
  let firstDailyWin = false;
  if (e.daily) {
    const prev = daily.results[e.daily] || { attempts: 0, won: false, time: 0, score: 0, at: 0 };
    const r = { ...prev, attempts: prev.attempts + 1, at: e.at };
    if (e.won) {
      if (!prev.won) {
        firstDailyWin = true;
        const streak = daily.lastWinDate === addDays(e.daily, -1) ? daily.streak + 1 : 1;
        daily = { ...daily, streak, bestStreak: Math.max(daily.bestStreak, streak), lastWinDate: e.daily };
        r.won = true;
        r.time = e.time;
        r.score = e.score;
      } else if (e.score > prev.score) {
        r.time = e.time;
        r.score = e.score;
      }
    }
    daily = { ...daily, results: { ...daily.results, [e.daily]: r } };
  }

  const xpGain = e.won
    ? Math.round(20 * e.mult + e.score / 25) + (firstDailyWin ? 50 : 0)
    : 3 + Math.floor((e.revealed || 0) / 12);

  let next = {
    ...data,
    stats,
    daily,
    history: [e, ...data.history].slice(0, HISTORY_LIMIT),
    profile: { ...data.profile, xp: data.profile.xp + xpGain }
  };

  const unlocked = [];
  let bonusXp = 0;
  for (let pass = 0; pass < 4; pass++) {
    const ids = evaluateAchievements(next);
    if (!ids.length) break;
    const map = { ...next.achievements.unlocked };
    let bonus = 0;
    for (const id of ids) {
      map[id] = e.at;
      const a = ACHIEVEMENTS.find((x) => x.id === id);
      bonus += a ? a.reward : 0;
      unlocked.push(id);
    }
    bonusXp += bonus;
    next = { ...next, achievements: { unlocked: map }, profile: { ...next.profile, xp: next.profile.xp + bonus } };
  }

  return { data: next, entry: e, newBest, xpGain, bonusXp, levelBefore, levelAfter: levelFromXp(next.profile.xp).level, unlocked };
}

export function removeHistoryEntry(data, id) {
  return { ...data, history: data.history.filter((h) => h.id !== id) };
}

export function clearHistoryData(data) {
  return { ...data, history: [] };
}

export function resetStatsData(data) {
  const d = defaultData();
  return { ...data, stats: d.stats, history: [], achievements: d.achievements, daily: d.daily, profile: d.profile };
}
