export function installProtection() {
  if (typeof window === 'undefined' || window.__minesProtect) return;
  window.__minesProtect = true;
  const isField = (t) => t && t.closest && t.closest('input, textarea, [contenteditable="true"]');
  const stop = (e) => { e.preventDefault(); };

  document.addEventListener('contextmenu', stop);
  document.addEventListener('selectstart', (e) => { if (!isField(e.target)) e.preventDefault(); });
  document.addEventListener('dragstart', stop);
  ['gesturestart', 'gesturechange', 'gestureend'].forEach((n) => document.addEventListener(n, stop));
  document.addEventListener('touchmove', (e) => {
    if (e.touches && e.touches.length > 1) e.preventDefault();
  }, { passive: false });
  document.addEventListener('wheel', (e) => { if (e.ctrlKey) e.preventDefault(); }, { passive: false });

  document.addEventListener('keydown', (e) => {
    const ctrl = e.ctrlKey || e.metaKey;
    const fKey = /^F([1-9]|1[0-2])$/.test(e.key);
    const devCombo = ctrl && e.shiftKey && ['KeyI', 'KeyJ', 'KeyC'].includes(e.code);
    const macCombo = e.metaKey && e.altKey && ['KeyI', 'KeyJ', 'KeyC', 'KeyU'].includes(e.code);
    const viewSource = ctrl && e.code === 'KeyU';
    const zoom = ctrl && ['+', '-', '=', '0'].includes(e.key);
    if (fKey || devCombo || macCombo || viewSource || zoom) {
      e.preventDefault();
      e.stopPropagation();
    }
  }, true);
}
