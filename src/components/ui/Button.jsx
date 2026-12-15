import { useRipple } from '../../hooks/useRipple.js';
import { cx } from '../../lib/cx.js';

export default function Button({ variant = 'secondary', size, icon: IconC, children, className, onPointerDown, type = 'button', ...rest }) {
  const ripple = useRipple();
  return (
    <button
      type={type}
      className={cx('btn', 'btn-' + variant, size === 'sm' && 'btn-sm', className)}
      onPointerDown={(e) => { ripple(e); if (onPointerDown) onPointerDown(e); }}
      {...rest}
    >
      {IconC ? <IconC size={18} aria-hidden="true" /> : null}
      {children}
    </button>
  );
}
