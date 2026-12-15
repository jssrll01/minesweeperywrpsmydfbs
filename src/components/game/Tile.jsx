import { memo } from 'react';
import { Flag, Bomb, X } from 'lucide-react';

function FlagGlyph({ fs }) {
  if (fs === 'triangle') {
    return (
      <svg className="tile-ico" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M7 3v18" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" fill="none" />
        <path d="M7 4l12 5-12 5z" fill="currentColor" />
      </svg>
    );
  }
  return <Flag className="tile-ico" strokeWidth={2.4} fill={fs === 'outline' ? 'none' : 'currentColor'} aria-hidden="true" />;
}

function Tile({ i, s, c, w, h, ex, fs }) {
  let cls = 'tile t' + s;
  let body = null;
  if (s === 1) { cls += ' n' + c; if (c > 0) body = c; }
  else if (s === 2) body = <FlagGlyph fs={fs} />;
  else if (s === 3) body = '?';
  else if (s === 4) body = <Bomb className="tile-ico" aria-hidden="true" />;
  else if (s === 5) body = (<><Bomb className="tile-ico" aria-hidden="true" /><X className="wrong-x" strokeWidth={3} aria-hidden="true" /></>);
  if (h) cls += h === 2 ? ' hint hint-mine' : ' hint';
  if (ex) cls += ' ex';
  return <div className={cls} data-i={i} style={w ? { '--w': w } : undefined}>{body}</div>;
}

export default memo(Tile);
