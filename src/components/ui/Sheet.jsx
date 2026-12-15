import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { usePresence } from '../../hooks/usePresence.js';

export default function Sheet({ open, onClose, title, children }) {
  const { mounted, closing } = usePresence(open);
  const [dy, setDy] = useState(0);
  const [gone, setGone] = useState(false);
  const start = useRef(null);
  const ref = useRef(null);

  useEffect(() => {
    if (open) { setDy(0); setGone(false); }
  }, [open]);

  useEffect(() => {
    if (!open) return undefined;
    const t = setTimeout(() => { if (ref.current) ref.current.focus(); }, 30);
    const h = (e) => { if (e.key === 'Escape') { e.stopPropagation(); if (onClose) onClose(); } };
    window.addEventListener('keydown', h);
    return () => { clearTimeout(t); window.removeEventListener('keydown', h); };
  }, [open, onClose]);

  if (!mounted) return null;

  let style;
  if (gone) style = { transform: 'translateY(100%)', transition: 'transform 220ms ease', animation: 'none' };
  else if (dy > 0) style = { transform: 'translateY(' + dy + 'px)', animation: 'none' };

  return createPortal(
    <div
      className={'overlay overlay-sheet' + (closing ? ' is-closing' : '')}
      onPointerDown={(e) => { if (e.target === e.currentTarget && onClose) onClose(); }}
    >
      <div className={'sheet' + (dy > 0 && !gone ? ' is-dragging' : '')} role="dialog" aria-modal="true" aria-label={title} tabIndex={-1} ref={ref} style={style}>
        <div
          className="sheet-handle"
          onPointerDown={(e) => {
            start.current = e.clientY;
            try { e.currentTarget.setPointerCapture(e.pointerId); } catch (err) {}
          }}
          onPointerMove={(e) => { if (start.current !== null) setDy(Math.max(0, e.clientY - start.current)); }}
          onPointerUp={() => {
            if (start.current === null) return;
            start.current = null;
            if (dy > 90) { setGone(true); if (onClose) onClose(); } else setDy(0);
          }}
          onPointerCancel={() => { start.current = null; setDy(0); }}
        >
          <i />
        </div>
        {title ? <h2 className="sheet-title">{title}</h2> : null}
        {children}
      </div>
    </div>,
    document.body
  );
}
