import { useRef } from 'react';

export default function Slider({ value, min, max, step = 1, onChange, label, format }) {
  const ref = useRef(null);
  const drag = useRef(false);
  const p = max > min ? (value - min) / (max - min) : 0;

  const clampStep = (v) => {
    const s = Math.round(v / step) * step;
    return Number(Math.min(max, Math.max(min, s)).toFixed(6));
  };
  const setFrom = (x) => {
    if (!ref.current) return;
    const r = ref.current.getBoundingClientRect();
    const w = Math.max(1, r.width - 22);
    const t = Math.min(1, Math.max(0, (x - r.left - 11) / w));
    const v = clampStep(min + t * (max - min));
    if (v !== value) onChange(v);
  };
  const onKey = (e) => {
    let v = null;
    if (e.key === 'ArrowRight' || e.key === 'ArrowUp') v = value + step;
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') v = value - step;
    else if (e.key === 'Home') v = min;
    else if (e.key === 'End') v = max;
    if (v === null) return;
    e.preventDefault();
    onChange(clampStep(v));
  };

  return (
    <div
      ref={ref}
      className="slider"
      role="slider"
      tabIndex={0}
      aria-label={label}
      aria-valuemin={min}
      aria-valuemax={max}
      aria-valuenow={value}
      aria-valuetext={format ? format(value) : undefined}
      style={{ '--p': p }}
      onPointerDown={(e) => {
        drag.current = true;
        try { e.currentTarget.setPointerCapture(e.pointerId); } catch (err) {}
        setFrom(e.clientX);
      }}
      onPointerMove={(e) => { if (drag.current) setFrom(e.clientX); }}
      onPointerUp={(e) => {
        drag.current = false;
        try { e.currentTarget.releasePointerCapture(e.pointerId); } catch (err) {}
      }}
      onPointerCancel={() => { drag.current = false; }}
      onKeyDown={onKey}
    >
      <div className="slider-track"><i /></div>
      <div className="slider-thumb" />
    </div>
  );
}
