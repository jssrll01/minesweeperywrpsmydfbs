import { useEffect, useRef, useState } from 'react';

export function useCountUp(target, ms = 600, startFrom) {
  const first = startFrom === undefined ? target : startFrom;
  const [v, setV] = useState(first);
  const from = useRef(first);
  useEffect(() => {
    const start = from.current;
    if (start === target || ms <= 0) {
      from.current = target;
      setV(target);
      return undefined;
    }
    let raf = 0;
    const t0 = performance.now();
    const step = (now) => {
      const p = Math.min(1, (now - t0) / ms);
      const eased = 1 - Math.pow(1 - p, 3);
      const val = start + (target - start) * eased;
      from.current = val;
      setV(p >= 1 ? target : val);
      if (p < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [target, ms]);
  return v;
}
