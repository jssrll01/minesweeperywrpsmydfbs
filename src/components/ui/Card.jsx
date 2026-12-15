import { cx } from '../../lib/cx.js';

export function Card({ flush, className, children, ...rest }) {
  return <div className={cx('card', flush && 'card-flush', className)} {...rest}>{children}</div>;
}

export function Pill({ tone, children, className }) {
  return <span className={cx('pill', tone && 'pill-' + tone, className)}>{children}</span>;
}

export function SectionTitle({ children }) {
  return <h2 className="section-title">{children}</h2>;
}
