import { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react';
import Icon from '../components/ui/Icon.jsx';

const Ctx = createContext(null);
let uid = 0;
const KIND_ICON = { info: 'Info', success: 'Check', danger: 'Alert', achievement: 'Trophy' };

export function ToastProvider({ children }) {
  const [list, setList] = useState([]);
  const timers = useRef(new Map());

  const dismiss = useCallback((id) => {
    const t = timers.current.get(id);
    if (t) { clearTimeout(t); timers.current.delete(id); }
    setList((p) => p.map((x) => (x.id === id ? { ...x, leaving: true } : x)));
    setTimeout(() => setList((p) => p.filter((x) => x.id !== id)), 240);
  }, []);

  const push = useCallback((t) => {
    const id = ++uid;
    const item = { kind: 'info', duration: 3400, ...t, id };
    setList((p) => [...p.slice(-2), item]);
    if (item.duration > 0) timers.current.set(id, setTimeout(() => dismiss(id), item.duration));
    return id;
  }, [dismiss]);

  const api = useMemo(() => ({
    push,
    dismiss,
    success: (title, message) => push({ kind: 'success', title, message }),
    error: (title, message) => push({ kind: 'danger', title, message, duration: 4800 }),
    info: (title, message) => push({ kind: 'info', title, message })
  }), [push, dismiss]);

  return (
    <Ctx.Provider value={api}>
      {children}
      <div className="toast-host" aria-live="polite">
        {list.map((t) => (
          <div key={t.id} className={'toast toast-' + t.kind + (t.leaving ? ' is-leaving' : '')} role="status">
            <div className="toast-ico"><Icon name={t.icon || KIND_ICON[t.kind] || 'Info'} size={18} /></div>
            <div className="toast-body">
              <div className="toast-title">{t.title}</div>
              {t.message ? <div className="toast-msg">{t.message}</div> : null}
            </div>
            <div className="toast-side">
              {t.action ? (
                <button type="button" className="btn btn-primary btn-sm" onClick={() => { t.action.onClick(); dismiss(t.id); }}>{t.action.label}</button>
              ) : null}
              {t.duration === 0 ? (
                <button type="button" className="icon-btn" aria-label="Dismiss" onClick={() => dismiss(t.id)}><Icon name="X" size={18} /></button>
              ) : null}
            </div>
          </div>
        ))}
      </div>
    </Ctx.Provider>
  );
}

export function useToast() {
  const c = useContext(Ctx);
  if (!c) throw new Error('useToast must be used inside ToastProvider');
  return c;
}
