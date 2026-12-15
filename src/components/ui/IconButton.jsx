import { useRipple } from '../../hooks/useRipple.js';
import { cx } from '../../lib/cx.js';

export default function IconButton({ label, active, bg, badge, children, className, onPointerDown, type = 'button', ...rest }) {
  const ripple = useRipple();
  return (
    <button
      type={type}
      aria-label={label}
      title={label}
      className={cx('icon-btn', active && 'is-active', bg && 'has-bg', className)}
      onPointerDown={(e) => { ripple(e); if (onPointerDown) onPointerDown(e); }}
      {...rest}
    >
      {children}
      {badge > 0 ? <span className="badge">{badge > 99 ? '99+' : badge}</span> : null}
    </button>
  );
}
