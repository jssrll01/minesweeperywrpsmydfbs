export default function TickNumber({ value, className }) {
  const s = String(value);
  const chars = [...s];
  return (
    <span className={'tick-wrap' + (className ? ' ' + className : '')} aria-label={s}>
      {chars.map((ch, i) => (
        <span key={chars.length - i + ':' + ch} className="tick" aria-hidden="true">{ch}</span>
      ))}
    </span>
  );
}
