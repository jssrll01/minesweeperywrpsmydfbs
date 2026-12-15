export function comboMultiplier(combo) {
  return 1 + Math.min(Math.max(combo - 1, 0), 9) * 0.1;
}

export function cellPoints(opened, combo, mult) {
  return Math.round(opened * 10 * comboMultiplier(combo) * mult);
}

export function winBonus({ mult, timeMs, bv, mines, hintsUsed, accuracy, forgiven }) {
  const par = Math.max(5, bv * 0.9) * 1000;
  const ratio = par / Math.max(timeMs, 1000);
  const timeFactor = Math.min(2.5, Math.max(0.3, ratio));
  const bonus = (500 + mines * 20) * mult * timeFactor * (0.5 + 0.5 * accuracy);
  return Math.max(0, Math.round(bonus - hintsUsed * 75 - forgiven * 100));
}

const xpAt = (l) => Math.round(60 * Math.pow(l - 1, 1.6));

export function levelFromXp(xp) {
  const v = Math.max(0, Number(xp) || 0);
  let l = 1;
  while (xpAt(l + 1) <= v && l < 99) l++;
  const cur = xpAt(l);
  const next = xpAt(l + 1);
  const needed = Math.max(1, next - cur);
  return { level: l, current: v - cur, needed, pct: Math.min(1, (v - cur) / needed) };
}
