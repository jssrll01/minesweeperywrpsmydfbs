import { useEffect, useRef } from 'react';
import { initPwa, applyUpdate } from '../../lib/pwa.js';
import { usePwa } from '../../hooks/usePwa.js';
import { useToast } from '../../store/ToastContext.jsx';
import { useData } from '../../store/DataContext.jsx';

export default function Watchers() {
  const pwa = usePwa();
  const toast = useToast();
  const { recovered, saveOk } = useData();
  const shownUpdate = useRef(false);
  const shownRecover = useRef(false);
  const shownSave = useRef(false);

  useEffect(() => { initPwa(); }, []);

  useEffect(() => {
    if (pwa.updateReady && !shownUpdate.current) {
      shownUpdate.current = true;
      toast.push({ kind: 'info', title: 'Update available', message: 'A new version is ready.', duration: 0, action: { label: 'Update', onClick: applyUpdate } });
    }
  }, [pwa.updateReady, toast]);

  useEffect(() => {
    if (recovered && !shownRecover.current) {
      shownRecover.current = true;
      toast.error('Saved data was unreadable', 'Starting fresh. A copy was kept for recovery.');
    }
  }, [recovered, toast]);

  useEffect(() => {
    if (!saveOk && !shownSave.current) {
      shownSave.current = true;
      toast.error('Could not save', 'Storage is full or blocked. Export your data from Settings.');
    }
    if (saveOk) shownSave.current = false;
  }, [saveOk, toast]);

  return null;
}
