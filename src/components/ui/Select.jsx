import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { ChevronDown, Check } from 'lucide-react';

export default function Select({ value, options, onChange, label }) {
  const [open, setOpen] = useState(false);
  const [pos, setPos] = useState(null);
  const [active, setActive] = useState(0);
  const btn = useRef(null);
  const menu = useRef(null);
  const idx = options.findIndex((o) => o.value === value);
  const cur = options[idx >= 0 ? idx : 0];

  const openMenu = useCallback(() => {
    if (!btn.current) return;
    const r = btn.current.getBoundingClientRect();
    const vh = window.innerHeight;
    const need = Math.min(options.length * 44 + 12, 320);
    const below = vh - r.bottom - 12;
    const above = r.top - 12;
    const up = below < need && above > below;
    const h = Math.max(120, Math.min(need, up ? above : below));
    setPos({
      left: Math.max(8, Math.min(r.left, window.innerWidth - r.width - 8)),
      width: r.width,
      maxHeight: h,
      top: up ? undefined : r.bottom + 6,
      bottom: up ? vh - r.top + 6 : undefined
    });
    setActive(idx >= 0 ? idx : 0);
    setOpen(true);
  }, [idx, options.length]);

  const close = useCallback(() => setOpen(false), []);
  const pick = (i) => {
    const o = options[i];
    if (o) onChange(o.value);
    setOpen(false);
    if (btn.current) btn.current.focus();
  };

  useEffect(() => {
    if (!open) return undefined;
    const down = (e) => {
      if (menu.current && menu.current.contains(e.target)) return;
      if (btn.current && btn.current.contains(e.target)) return;
      close();
    };
    const scroll = (e) => { if (menu.current && menu.current.contains(e.target)) return; close(); };
    document.addEventListener('pointerdown', down, true);
    window.addEventListener('resize', close);
    window.addEventListener('scroll', scroll, true);
    return () => {
      document.removeEventListener('pointerdown', down, true);
      window.removeEventListener('resize', close);
      window.removeEventListener('scroll', scroll, true);
    };
  }, [open, close]);

  useEffect(() => {
    if (!open || !menu.current) return;
    const el = menu.current.children[active];
    if (el && el.scrollIntoView) el.scrollIntoView({ block: 'nearest' });
  }, [active, open]);

  const onKey = (e) => {
    if (!open) {
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); openMenu(); }
      return;
    }
    if (e.key === 'ArrowDown') { e.preventDefault(); setActive((a) => Math.min(options.length - 1, a + 1)); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setActive((a) => Math.max(0, a - 1)); }
    else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(active); }
    else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close(); }
    else if (e.key === 'Tab') close();
  };

  return (
    <>
      <button
        ref={btn}
        type="button"
        className="select-btn"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={label}
        onClick={() => (open ? close() : openMenu())}
        onKeyDown={onKey}
      >
        <span>{cur ? cur.label : ''}</span>
        <ChevronDown size={18} aria-hidden="true" />
      </button>
      {open && pos ? createPortal(
        <div ref={menu} className="select-menu" role="listbox" style={{ left: pos.left, width: pos.width, top: pos.top, bottom: pos.bottom, maxHeight: pos.maxHeight }}>
          {options.map((o, i) => (
            <button
              key={o.value}
              type="button"
              role="option"
              aria-selected={o.value === value}
              tabIndex={-1}
              className={'select-opt' + (i === active ? ' is-active' : '')}
              onPointerEnter={() => setActive(i)}
              onClick={() => pick(i)}
            >
              <span>{o.label}</span>
              {o.value === value ? <Check size={18} aria-hidden="true" /> : null}
            </button>
          ))}
        </div>,
        document.body
      ) : null}
    </>
  );
}
