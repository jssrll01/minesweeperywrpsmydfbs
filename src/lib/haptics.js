let enabled = true;

export function configureHaptics(on) {
  enabled = !!on;
}

export function vibrate(pattern) {
  if (!enabled) return;
  try {
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') navigator.vibrate(pattern);
  } catch (e) {}
}
