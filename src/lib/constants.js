export const APP_NAME = 'Mines';
export const APP_VERSION = '1.0.0';
export const STORAGE_KEY = 'mines.data';
export const SCHEMA_VERSION = 1;
export const HISTORY_LIMIT = 500;

export const LIMITS = { minRows: 5, maxRows: 50, minCols: 5, maxCols: 50 };

export const DIFFICULTIES = {
  beginner: { id: 'beginner', label: 'Beginner', rows: 9, cols: 9, mines: 10, mult: 1 },
  intermediate: { id: 'intermediate', label: 'Intermediate', rows: 16, cols: 16, mines: 40, mult: 2 },
  expert: { id: 'expert', label: 'Expert', rows: 16, cols: 30, mines: 99, mult: 3 },
  custom: { id: 'custom', label: 'Custom', rows: 12, cols: 12, mines: 25, mult: 2 }
};
export const DIFFICULTY_ORDER = ['beginner', 'intermediate', 'expert', 'custom'];

export const MODES = {
  classic: { id: 'classic', label: 'Classic', desc: 'Standard rules. Results count toward your stats.', hints: true, pause: true },
  practice: { id: 'practice', label: 'Practice', desc: 'Unlimited hints. Nothing is recorded.', hints: true, unlimitedHints: true, pause: true },
  timed: { id: 'timed', label: 'Timed', desc: 'Clear the board before the clock runs out.', hints: true, pause: true },
  speedrun: { id: 'speedrun', label: 'Speedrun', desc: 'No hints, no pause. Centisecond timer.', hints: false, pause: false, precise: true },
  endless: { id: 'endless', label: 'Endless', desc: 'Chain wins. One loss ends the streak.', hints: true, pause: true }
};

export const NAV_ITEMS = [
  { to: '/', label: 'Play', icon: 'Home', match: ['/'] },
  { to: '/daily', label: 'Daily', icon: 'CalendarDays', match: ['/daily'] },
  { to: '/stats', label: 'Stats', icon: 'BarChart3', match: ['/stats', '/history'] },
  { to: '/achievements', label: 'Awards', icon: 'Trophy', match: ['/achievements'] },
  { to: '/settings', label: 'Settings', icon: 'Settings', match: ['/settings', '/about', '/how-to-play'] }
];

export const RANKS = ['Rookie', 'Scout', 'Sapper', 'Defuser', 'Tactician', 'Specialist', 'Veteran', 'Strategist', 'Master', 'Grandmaster', 'Legend'];
export function rankFor(level) {
  return RANKS[Math.min(RANKS.length - 1, Math.floor((Math.max(1, level) - 1) / 3))];
}

export function clampInt(v, min, max, def) {
  const n = Math.round(Number(v));
  if (!Number.isFinite(n)) return def;
  return Math.min(max, Math.max(min, n));
}

export function maxMines(rows, cols) {
  return Math.max(1, rows * cols - 9);
}

export function clampBoard(rows, cols, mines) {
  const r = clampInt(rows, LIMITS.minRows, LIMITS.maxRows, 9);
  const c = clampInt(cols, LIMITS.minCols, LIMITS.maxCols, 9);
  const m = clampInt(mines, 1, maxMines(r, c), Math.min(10, maxMines(r, c)));
  return { rows: r, cols: c, mines: m };
}

export function customMultiplier({ rows, cols, mines }) {
  const d = mines / (rows * cols);
  return Math.min(4, Math.max(1, Math.round(d * 150) / 10));
}

export function timeLimitMs({ rows, cols }) {
  return Math.round(rows * cols * 1.1) * 1000;
}

const E = (values, def) => ({ type: 'enum', values, def });
const B = (def) => ({ type: 'boolean', def });
const N = (min, max, def) => ({ type: 'number', min, max, def });

export const SETTINGS_SCHEMA = {
  theme: E(['midnight', 'graphite', 'oled'], 'midnight'),
  accent: E(['electric', 'azure', 'cyan', 'ice'], 'electric'),
  tileStyle: E(['soft', 'flat', 'outlined', 'beveled'], 'soft'),
  tileSize: N(22, 48, 32),
  tileRadius: N(0, 14, 7),
  boardRadius: N(0, 28, 16),
  gridGap: N(0, 8, 2),
  numberStyle: E(['classic', 'mono', 'accent'], 'classic'),
  flagStyle: E(['solid', 'outline', 'triangle'], 'solid'),
  animSpeed: E(['normal', 'reduced', 'off'], 'normal'),
  respectReducedMotion: B(true),
  haptics: B(true),
  sound: B(true),
  volume: N(0, 100, 60),
  timerFormat: E(['clock', 'seconds', 'centis'], 'clock'),
  defaultDifficulty: E(['beginner', 'intermediate', 'expert', 'custom'], 'beginner'),
  defaultMode: E(['classic', 'practice', 'timed', 'speedrun', 'endless'], 'classic'),
  showTimer: B(true),
  showMineCounter: B(true),
  density: E(['comfortable', 'compact'], 'comfortable'),
  leftHanded: B(false),
  confirmRestart: B(true),
  safeStart: B(true),
  noGuess: B(false),
  questionMarks: B(false),
  forgiveness: B(false),
  autoPause: B(true),
  hintsEnabled: B(true),
  hintCount: N(0, 5, 3),
  chordEnabled: B(true),
  longPressMs: N(250, 700, 380),
  autoFlagOnWin: B(true),
  keyboardShortcuts: B(true)
};

export const DEFAULT_SETTINGS = Object.fromEntries(
  Object.entries(SETTINGS_SCHEMA).map(([k, v]) => [k, v.def])
);
