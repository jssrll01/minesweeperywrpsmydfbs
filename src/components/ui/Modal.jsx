import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { usePresence } from '../../hooks/usePresence.js';

export default function Modal({ open, onClose, title, children, actions, dismissible = true }) {
  const { mounted, closing } = usePresence(open);
  const ref = useRef(null);
  const prev = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    prev.current = document.activeElement;
    const t = setTimeout(() => { if (ref.current) ref.current.focus(); }, 30);
    return () => {
      clearTimeout(t);
      const p = prev.current;
      if (p && p.focus) { try { p.focus(); } catch (e) {} }
    };
  }, [open]);

  useEffect(() => {
    if (!open) return undefined;
    const h = (e) => {
      if (e.key === 'Escape' && dismissible) { e.stopPropagation(); if (onClose) onClose(); }
    };
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  }, [open, dismissible, onClose]);

  if (!mounted) return null;
  return createPortal(
    <div
      className={'overlay' + (closing ? ' is-closing' : '')}
      onPointerDown={(e) => { if (e.target === e.currentTarget && dismissible && onClose) onClose(); }}
    >
      <div className="modal" role="dialog" aria-modal="true" aria-label={title} tabIndex={-1} ref={ref}>
        {title ? <h2 className="modal-title">{title}</h2> : null}
        {children}
        {actions ? <div className="modal-actions">{actions}</div> : null}
      </div>
    </div>,
    document.body
  );
}
