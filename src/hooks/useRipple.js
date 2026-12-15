import { useCallback } from 'react';

export function useRipple() {
  return useCallback((e) => {
    const el = e.currentTarget;
    if (!el || el.disabled) return;
    const r = el.getBoundingClientRect();
    const size = Math.max(r.width, r.height) * 2;
    const x = e.clientX || r.left + r.width / 2;
    const y = e.clientY || r.top + r.height / 2;
    const s = document.createElement('span');
    s.className = 'ripple';
    s.setAttribute('aria-hidden', 'true');
    s.style.width = size + 'px';
    s.style.height = size + 'px';
    s.style.left = x - r.left - size / 2 + 'px';
    s.style.top = y - r.top - size / 2 + 'px';
    el.appendChild(s);
    setTimeout(() => { if (s.parentNode) s.parentNode.removeChild(s); }, 700);
  }, []);
}
