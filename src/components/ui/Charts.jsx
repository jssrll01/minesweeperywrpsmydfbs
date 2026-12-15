export function LineChart({ values, format, height = 150 }) {
  const fmt = format || ((v) => String(v));
  if (!values || values.length < 2) return <div className="chart-empty text-dim">Play more games to see a trend.</div>;
  const W = 320;
  const P = 26;
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = max - min || 1;
  const pts = values.map((v, i) => [P + (i * (W - P * 2)) / (values.length - 1), P / 2 + (1 - (v - min) / span) * (height - P)]);
  const line = pts.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' ');
  const last = pts[pts.length - 1];
  const base = (height - P / 2).toFixed(1);
  const area = line + ' L' + last[0].toFixed(1) + ' ' + base + ' L' + pts[0][0].toFixed(1) + ' ' + base + ' Z';
  return (
    <svg viewBox={'0 0 ' + W + ' ' + height} className="chart" role="img" aria-label="Trend chart">
      <path d={area} className="chart-area" />
      <path d={line} className="chart-line" />
      {pts.map((p, i) => <circle key={i} cx={p[0]} cy={p[1]} r="3" className="chart-dot" />)}
      <text x="4" y="10" className="chart-txt">{fmt(max)}</text>
      <text x="4" y={height - 2} className="chart-txt">{fmt(min)}</text>
    </svg>
  );
}

export function FormStrip({ items }) {
  return (
    <div className="form-strip" aria-label="Recent results">
      {items.map((w, i) => <i key={i} className={w ? 'w' : ''} />)}
    </div>
  );
}
