import { useEffect, useRef } from 'react';
import { Minus, Plus } from 'lucide-react';

export default function Stepper({ value, min, max, step = 1, onChange, label = 'value' }) {
  const timer = useRef(0);
  const iv = useRef(0);
  const val = useRef(value);
  const cb = useRef(onChange);
  val.current = value;
  cb.current = onChange;

  const stop = () => { clearTimeout(timer.current); clearInterval(iv.current); };
  useEffect(() => stop, []);

  const apply = (dir) => {
    const n = Math.min(max, Math.max(min, val.current + dir * step));
    if (n === val.current) { stop(); return; }
    val.current = n;
    cb.current(n);
  };
  const down = (dir) => (e) => {
    if (e.button > 0) return;
    apply(dir);
    stop();
    timer.current = setTimeout(() => { iv.current = setInterval(() => apply(dir), 70); }, 400);
  };
  const click = (dir) => (e) => { if (e.detail === 0) apply(dir); };

  return (
    <div className="stepper" role="group" aria-label={label}>
      <button type="button" className="stepper-btn" aria-label={'Decrease ' + label} disabled={value <= min} onPointerDown={down(-1)} onPointerUp={stop} onPointerLeave={stop} onPointerCancel={stop} onClick={click(-1)}>
        <Minus size={18} aria-hidden="true" />
      </button>
      <span className="stepper-val" aria-live="polite">{value}</span>
      <button type="button" className="stepper-btn" aria-label={'Increase ' + label} disabled={value >= max} onPointerDown={down(1)} onPointerUp={stop} onPointerLeave={stop} onPointerCancel={stop} onClick={click(1)}>
        <Plus size={18} aria-hidden="true" />
      </button>
    </div>
  );
}
