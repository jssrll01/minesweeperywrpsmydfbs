export default function ProgressBar({ value = 0, success, label }) {
  const v = Math.min(1, Math.max(0, Number.isFinite(value) ? value : 0));
  return (
    <div className={'progress' + (success ? ' success' : '')} role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(v * 100)}>
      <i style={{ '--p': v }} />
    </div>
  );
}
