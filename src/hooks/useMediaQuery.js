import { useEffect, useState } from 'react';

export function useMediaQuery(query) {
  const get = () => {
    try { return window.matchMedia(query).matches; } catch (e) { return false; }
  };
  const [m, setM] = useState(get);
  useEffect(() => {
    let mq;
    try { mq = window.matchMedia(query); } catch (e) { return undefined; }
    const h = () => setM(mq.matches);
    h();
    if (mq.addEventListener) mq.addEventListener('change', h);
    else if (mq.addListener) mq.addListener(h);
    return () => {
      if (mq.removeEventListener) mq.removeEventListener('change', h);
      else if (mq.removeListener) mq.removeListener(h);
    };
  }, [query]);
  return m;
}
