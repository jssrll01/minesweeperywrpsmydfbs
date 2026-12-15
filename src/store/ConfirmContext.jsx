import { createContext, useCallback, useContext, useRef, useState } from 'react';
import Modal from '../components/ui/Modal.jsx';
import Button from '../components/ui/Button.jsx';

const Ctx = createContext(null);

export function ConfirmProvider({ children }) {
  const [req, setReq] = useState(null);
  const [open, setOpen] = useState(false);
  const res = useRef(null);

  const confirm = useCallback((opts) => new Promise((resolve) => {
    if (res.current) res.current(false);
    res.current = resolve;
    setReq(opts || {});
    setOpen(true);
  }), []);

  const done = (v) => {
    setOpen(false);
    const r = res.current;
    res.current = null;
    if (r) r(v);
  };

  const r = req || {};
  return (
    <Ctx.Provider value={confirm}>
      {children}
      <Modal
        open={open}
        onClose={() => done(false)}
        title={r.title || 'Are you sure?'}
        actions={(
          <>
            <Button variant="ghost" onClick={() => done(false)}>{r.cancelLabel || 'Cancel'}</Button>
            <Button variant={r.danger ? 'danger' : 'primary'} onClick={() => done(true)}>{r.confirmLabel || 'Confirm'}</Button>
          </>
        )}
      >
        {r.message ? <p className="text-dim">{r.message}</p> : null}
      </Modal>
    </Ctx.Provider>
  );
}

export function useConfirm() {
  const c = useContext(Ctx);
  if (!c) throw new Error('useConfirm must be used inside ConfirmProvider');
  return c;
}
