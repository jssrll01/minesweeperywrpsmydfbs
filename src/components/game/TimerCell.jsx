import { useEffect, useState } from 'react';
import Icon from '../ui/Icon.jsx';
import TickNumber from '../ui/TickNumber.jsx';
import { formatTime } from '../../lib/format.js';

export default function TimerCell({ getTime, status, format, limit, gameId }) {
  const [ms, setMs] = useState(() => getTime());
  useEffect(() => {
    setMs(getTime());
    if (status !== 'playing') return undefined;
    const iv = setInterval(() => setMs(getTime()), format === 'centis' ? 50 : 200);
    return () => clearInterval(iv);
  }, [status, format, getTime, gameId]);
  const v = limit > 0 ? Math.max(0, limit - ms) : ms;
  const t = limit > 0 && format !== 'centis' ? Math.ceil(v / 1000) * 1000 : v;
  const text = formatTime(t, format);
  return (
    <div className={'hud-cell' + (limit > 0 && v < 10000 ? ' is-danger' : '')} role="timer" aria-label="Time">
      <Icon name="Clock" size={20} />
      {format === 'centis' ? <span className="hud-num">{text}</span> : <TickNumber value={text} />}
    </div>
  );
}
