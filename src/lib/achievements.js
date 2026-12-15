import { levelFromXp } from './scoring.js';

const pd = (d, k) => d.stats.perDiff[k] || {};
const cnt = (d, k) => d.stats.counters[k] || 0;
const dailyWins = (d) => Object.values(d.daily.results).filter((r) => r.won).length;

export const ACHIEVEMENTS = [
  { id: 'first_win', title: 'First Clear', desc: 'Win your first game.', icon: 'Flag', target: 1, reward: 40, value: (d) => d.stats.wins },
  { id: 'wins_10', title: 'Sweeper', desc: 'Win 10 games.', icon: 'Target', target: 10, reward: 60, value: (d) => d.stats.wins },
  { id: 'wins_50', title: 'Veteran', desc: 'Win 50 games.', icon: 'Medal', target: 50, reward: 120, value: (d) => d.stats.wins },
  { id: 'wins_100', title: 'Centurion', desc: 'Win 100 games.', icon: 'Crown', target: 100, reward: 220, value: (d) => d.stats.wins },
  { id: 'games_25', title: 'Regular', desc: 'Play 25 games.', icon: 'Star', target: 25, reward: 50, value: (d) => d.stats.games },
  { id: 'games_250', title: 'Dedicated', desc: 'Play 250 games.', icon: 'Shield', target: 250, reward: 200, value: (d) => d.stats.games },
  { id: 'streak_3', title: 'Hot Hand', desc: 'Win 3 games in a row.', icon: 'Flame', target: 3, reward: 50, value: (d) => d.stats.bestStreak },
  { id: 'streak_10', title: 'Unstoppable', desc: 'Win 10 games in a row.', icon: 'Flame', target: 10, reward: 200, value: (d) => d.stats.bestStreak },
  { id: 'beginner_10', title: 'Warm Up', desc: 'Win 10 Beginner games.', icon: 'Flag', target: 10, reward: 60, value: (d) => pd(d, 'beginner').wins || 0 },
  { id: 'inter_10', title: 'Climbing', desc: 'Win 10 Intermediate games.', icon: 'Layers', target: 10, reward: 100, value: (d) => pd(d, 'intermediate').wins || 0 },
  { id: 'expert_1', title: 'Expert Cleared', desc: 'Win an Expert game.', icon: 'Trophy', target: 1, reward: 120, value: (d) => pd(d, 'expert').wins || 0 },
  { id: 'expert_10', title: 'Master', desc: 'Win 10 Expert games.', icon: 'Crown', target: 10, reward: 250, value: (d) => pd(d, 'expert').wins || 0 },
  { id: 'fast_beginner', title: 'Quick Hands', desc: 'Win Beginner in 10 seconds or less.', icon: 'Zap', target: 1, reward: 100, value: (d) => cnt(d, 'fastBeginner') },
  { id: 'fast_expert', title: 'Lightning', desc: 'Win Expert in under 2 minutes.', icon: 'Gauge', target: 1, reward: 250, value: (d) => { const t = pd(d, 'expert').bestTime; return t > 0 && t <= 120000 ? 1 : 0; } },
  { id: 'no_hint_expert', title: 'Pure Logic', desc: 'Win Expert without hints.', icon: 'Brain', target: 1, reward: 150, value: (d) => cnt(d, 'expertNoHint') },
  { id: 'perfect_acc', title: 'Precision', desc: 'Win with 100 percent accuracy.', icon: 'Target', target: 1, reward: 100, value: (d) => cnt(d, 'perfectAcc') },
  { id: 'flagless', title: 'Barehanded', desc: 'Win without placing a flag.', icon: 'Hand', target: 1, reward: 100, value: (d) => cnt(d, 'noFlagWins') },
  { id: 'no_guess_5', title: 'Deductive', desc: 'Win 5 no-guess boards.', icon: 'Brain', target: 5, reward: 120, value: (d) => cnt(d, 'noGuessWins') },
  { id: 'custom_5', title: 'Architect', desc: 'Win 5 custom boards.', icon: 'Compass', target: 5, reward: 80, value: (d) => cnt(d, 'customWins') },
  { id: 'speedrun_3', title: 'Speedrunner', desc: 'Win 3 speedrun games.', icon: 'Rocket', target: 3, reward: 150, value: (d) => cnt(d, 'speedrunWins') },
  { id: 'daily_1', title: 'Daily Starter', desc: 'Win a daily challenge.', icon: 'Calendar', target: 1, reward: 50, value: (d) => dailyWins(d) },
  { id: 'daily_7', title: 'Weekly Ritual', desc: 'Reach a 7 day daily streak.', icon: 'Calendar', target: 7, reward: 160, value: (d) => d.daily.bestStreak },
  { id: 'daily_30', title: 'Monthly Master', desc: 'Reach a 30 day daily streak.', icon: 'Crown', target: 30, reward: 400, value: (d) => d.daily.bestStreak },
  { id: 'combo_20', title: 'Combo Artist', desc: 'Reach a 20x action combo.', icon: 'Sparkles', target: 20, reward: 90, value: (d) => d.stats.bestCombo },
  { id: 'endless_10', title: 'Endless', desc: 'Reach a 10 win endless streak.', icon: 'Infinity', target: 10, reward: 220, value: (d) => d.stats.bestEndless },
  { id: 'time_1h', title: 'Hour of Power', desc: 'Play for 1 hour in total.', icon: 'Clock', target: 3600000, reward: 70, value: (d) => d.stats.totalTime },
  { id: 'time_10h', title: 'Marathon', desc: 'Play for 10 hours in total.', icon: 'Clock', target: 36000000, reward: 250, value: (d) => d.stats.totalTime },
  { id: 'level_5', title: 'Rising', desc: 'Reach level 5.', icon: 'Star', target: 5, reward: 60, value: (d) => levelFromXp(d.profile.xp).level },
  { id: 'level_15', title: 'Elite', desc: 'Reach level 15.', icon: 'Medal', target: 15, reward: 200, value: (d) => levelFromXp(d.profile.xp).level },
  { id: 'big_board', title: 'Big Field', desc: 'Win a board with 400 or more cells.', icon: 'Layers', target: 1, reward: 100, value: (d) => cnt(d, 'largeWins') },
  { id: 'chords_100', title: 'Chord Master', desc: 'Use chord reveal 100 times.', icon: 'Zap', target: 100, reward: 80, value: (d) => d.stats.chords },
  { id: 'flags_500', title: 'Cartographer', desc: 'Place 500 flags.', icon: 'Flag', target: 500, reward: 80, value: (d) => d.stats.flagsPlaced }
];

export function achievementValue(a, d) {
  try {
    const v = a.value(d);
    return Number.isFinite(v) ? v : 0;
  } catch (e) {
    return 0;
  }
}

export function evaluateAchievements(d) {
  const out = [];
  for (const a of ACHIEVEMENTS) {
    if (!d.achievements.unlocked[a.id] && achievementValue(a, d) >= a.target) out.push(a.id);
  }
  return out;
}
