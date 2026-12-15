import { makeRng } from './rng.js';
import { customMultiplier } from './constants.js';
import { addDays, dateKey } from './format.js';

const PRESETS = [
  { rows: 9, cols: 9, mines: 10 },
  { rows: 12, cols: 12, mines: 24 },
  { rows: 16, cols: 16, mines: 40 },
  { rows: 14, cols: 20, mines: 50 }
];

export function dailyConfig(key) {
  const rng = makeRng('preset-' + key);
  const p = PRESETS[Math.floor(rng() * PRESETS.length)];
  return {
    ...p,
    difficulty: 'daily',
    mode: 'classic',
    seed: 'DAILY-' + key,
    daily: key,
    safeStart: true,
    noGuess: true,
    mult: customMultiplier(p)
  };
}

export function dailyResult(data, key) {
  return data.daily.results[key] || null;
}

export function currentDailyStreak(daily, today = dateKey()) {
  if (!daily.lastWinDate) return 0;
  if (daily.lastWinDate === today || daily.lastWinDate === addDays(today, -1)) return daily.streak;
  return 0;
}
