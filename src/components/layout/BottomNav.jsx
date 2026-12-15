import { Link, useLocation } from 'react-router-dom';
import { NAV_ITEMS } from '../../lib/constants.js';
import { playSound } from '../../lib/sound.js';
import { vibrate } from '../../lib/haptics.js';
import Icon from '../ui/Icon.jsx';

function isMatch(pathname, m) {
  if (m === '/') return pathname === '/';
  return pathname === m || pathname.indexOf(m + '/') === 0;
}

export default function BottomNav() {
  const { pathname } = useLocation();
  const n = NAV_ITEMS.length;
  const idx = NAV_ITEMS.findIndex((it) => it.match.some((m) => isMatch(pathname, m)));
  return (
    <nav className="nav" aria-label="Main">
      <div className="nav-inner" style={{ '--n': n, '--i': Math.max(idx, 0) }}>
        <span className="nav-ind" style={{ opacity: idx < 0 ? 0 : 1 }} aria-hidden="true" />
        {NAV_ITEMS.map((it, i) => (
          <Link
            key={it.to}
            to={it.to}
            className="nav-item"
            aria-current={i === idx ? 'page' : undefined}
            onClick={() => { playSound('tap'); vibrate(6); }}
          >
            <Icon name={it.icon} size={22} />
            <span>{it.label}</span>
          </Link>
        ))}
      </div>
    </nav>
  );
}
