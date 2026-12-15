import { DIFFICULTIES, MODES, clampBoard, customMultiplier, timeLimitMs } from './constants.js';
import { randomSeed } from './rng.js';
import { dailyConfig } from './daily.js';

export function buildConfig({ difficulty = 'beginner', mode = 'classic', custom, seed, settings }) {
  const diff = DIFFICULTIES[difficulty] ? difficulty : 'beginner';
  const d = DIFFICULTIES[diff];
  let rows = d.rows;
  let cols = d.cols;
  let mines = d.mines;
  let mult = d.mult;
  let boardKey = diff;
  if (diff === 'custom') {
    const src = custom || d;
    const b = clampBoard(src.rows, src.cols, src.mines);
    rows = b.rows; cols = b.cols; mines = b.mines;
    mult = customMultiplier(b);
    boardKey = 'custom:' + rows + 'x' + cols + 'x' + mines;
  }
  const m = MODES[mode] ? mode : 'classic';
  const s = settings || {};
  return {
    rows, cols, mines, difficulty: diff, boardKey, mode: m, seed: seed || randomSeed(), daily: '', mult,
    safeStart: s.safeStart !== false, noGuess: !!s.noGuess, practice: m === 'practice',
    timeLimit: m === 'timed' ? timeLimitMs({ rows, cols }) : 0
  };
}

export function buildDaily(key) {
  return { ...dailyConfig(key), boardKey: 'daily', difficulty: 'daily', mode: 'classic', practice: false, timeLimit: 0 };
}

export function configFromEntry(e, settings) {
  const mode = MODES[e.mode] ? e.mode : 'classic';
  const preset = DIFFICULTIES[e.difficulty] && e.difficulty !== 'custom' ? e.difficulty : '';
  const base = preset
    ? buildConfig({ difficulty: preset, mode, seed: e.seed, settings })
    : buildConfig({ difficulty: 'custom', mode, custom: { rows: e.rows, cols: e.cols, mines: e.mines }, seed: e.seed, settings });
  return { ...base, noGuess: !!e.noGuess };
}
