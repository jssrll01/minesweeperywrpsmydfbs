import { useEffect, useRef, useState } from 'react';
import { Play } from 'lucide-react';
import Tile from './Tile.jsx';
import Icon from '../ui/Icon.jsx';
import Button from '../ui/Button.jsx';

export default function Board({ game, settings, onResume }) {
  const { board, status, hint, exploded } = game;
  const { rows, cols } = game.cfg;
  const frame = useRef(null);
  const press = useRef(null);
  const [width, setWidth] = useState(0);

  useEffect(() => {
    const el = frame.current;
    if (!el) return undefined;
    const measure = () => setWidth(el.clientWidth);
    measure();
    let ro = null;
    if (typeof ResizeObserver !== 'undefined') { ro = new ResizeObserver(measure); ro.observe(el); }
    window.addEventListener('resize', measure);
    window.addEventListener('orientationchange', measure);
    return () => {
      if (ro) ro.disconnect();
      window.removeEventListener('resize', measure);
      window.removeEventListener('orientationchange', measure);
    };
  }, []);

  const gap = settings.gridGap;
  const fit = width > 0 ? Math.floor((width - 26 - (cols - 1) * gap) / cols) : settings.tileSize;
  const tile = Math.max(22, Math.min(settings.tileSize, fit));
  const won = status === 'won';

  const clear = () => { const p = press.current; if (p) clearTimeout(p.t); press.current = null; };
  const cellOf = (e) => {
    const el = e.target && e.target.closest ? e.target.closest('[data-i]') : null;
    return el ? Number(el.dataset.i) : -1;
  };
  const onDown = (e) => {
    const i = cellOf(e);
    if (i < 0) return;
    if (e.pointerType === 'mouse') {
      if (e.button === 2 || e.button === 1) { e.preventDefault(); game.longPress(i); return; }
      if (e.button !== 0) return;
    }
    clear();
    const p = { i, x: e.clientX, y: e.clientY, long: false, t: 0 };
    if (e.pointerType !== 'mouse') {
      p.t = setTimeout(() => { p.long = true; game.longPress(p.i); }, settings.longPressMs);
    }
    press.current = p;
  };
  const onUp = (e) => {
    const p = press.current;
    if (!p) return;
    clear();
    if (p.long) return;
    if (cellOf(e) === p.i) game.tap(p.i);
  };
  const onMove = (e) => {
    const p = press.current;
    if (p && Math.hypot(e.clientX - p.x, e.clientY - p.y) > 12) clear();
  };

  const tiles = [];
  for (let i = 0; i < board.size; i++) {
    const s = board.state[i];
    const lit = s === 1 || s === 4 || s === 5;
    tiles.push(
      <Tile key={i} i={i} s={s} c={s === 1 ? board.counts[i] : 0} w={lit || won ? board.wave[i] : 0}
        h={hint && hint.index === i ? (hint.type === 'mine' ? 2 : 1) : 0} ex={i === exploded} fs={settings.flagStyle} />
    );
  }

  return (
    <div ref={frame} className="board-frame" style={{ '--board-radius': settings.boardRadius + 'px' }}>
      <div className="board-scroll" onPointerDown={onDown} onPointerUp={onUp} onPointerMove={onMove} onPointerCancel={clear}>
        <div className={'board' + (won ? ' won' : '')} data-tile={settings.tileStyle} role="group"
          aria-label={'Minefield ' + rows + ' by ' + cols}
          style={{ '--cols': cols, '--tile': tile + 'px', '--gap': gap + 'px', '--tile-radius': settings.tileRadius + 'px' }}>
          {tiles}
        </div>
      </div>
      {status === 'paused' ? (
        <div className="board-cover">
          <Icon name="Pause" size={32} />
          <h2>Paused</h2>
          <Button variant="primary" icon={Play} onClick={onResume}>Resume</Button>
        </div>
      ) : null}
    </div>
  );
}
