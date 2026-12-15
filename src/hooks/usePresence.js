import { useEffect, useState } from 'react';

export function usePresence(open, ms = 240) {
  const [mounted, setMounted] = useState(!!open);
  const [closing, setClosing] = useState(false);
  useEffect(() => {
    if (open) {
      setMounted(true);
      setClosing(false);
      return undefined;
    }
    if (!mounted) return undefined;
    setClosing(true);
    const t = setTimeout(() => { setMounted(false); setClosing(false); }, ms);
    return () => clearTimeout(t);
  }, [open]);
  return { mounted: mounted || !!open, closing: closing && !open };
}
