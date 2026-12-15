import Modal from '../ui/Modal.jsx';
import Button from '../ui/Button.jsx';
import Icon from '../ui/Icon.jsx';
import { Pill } from '../ui/Card.jsx';
import { ACHIEVEMENTS } from '../../lib/achievements.js';
import { rankFor } from '../../lib/constants.js';
import { fmtNumber, formatPercent } from '../../lib/format.js';
import { shortTime } from '../../lib/share.js';

export default function ResultModal({ open, onClose, result, onAgain, onReplay, onShare }) {
  if (!result) return null;
  const e = result.entry;
  const out = result.out;
  const title = e.won ? 'Board cleared' : e.reason === 'time' ? 'Time is up' : 'Mine hit';
  const gain = out.xpGain + out.bonusXp;
  const cells = [
    ['Time', shortTime(e.time)], ['Score', fmtNumber(e.score)], ['3BV per second', e.bvps.toFixed(2)],
    ['Accuracy', formatPercent(e.accuracy)], ['Efficiency', formatPercent(e.efficiency)], ['Hints used', String(e.hints)]
  ];
  return (
    <Modal open={open} onClose={onClose} title="" actions={(
      <>
        <Button variant="ghost" onClick={onClose}>Close</Button>
        <Button variant="primary" onClick={onAgain}>{e.won && e.mode === 'endless' ? 'Next board' : 'Play again'}</Button>
      </>
    )}>
      <div className="hero">
        <div className={'hero-ico ' + (e.won ? 'win' : 'loss')}><Icon name={e.won ? 'Trophy' : 'Bomb'} size={30} /></div>
        <h2>{title}</h2>
        <div className="row-wrap">
          {out.newBest ? <Pill tone="success">New best time</Pill> : null}
          {e.daily ? <Pill tone="accent">Daily</Pill> : null}
          {e.noGuess ? <Pill>No-guess board</Pill> : null}
          {e.practice ? <Pill>Practice, not recorded</Pill> : null}
          {e.mode === 'endless' ? <Pill tone="accent">Streak {e.streak}</Pill> : null}
        </div>
      </div>
      <div className="sum-grid">
        {cells.map((c) => <div key={c[0]} className="sum-item"><small>{c[0]}</small><b>{c[1]}</b></div>)}
      </div>
      {!e.practice ? (
        <p className="text-dim" style={{ marginTop: 'var(--s-4)' }}>
          +{fmtNumber(gain)} XP
          {out.levelAfter > out.levelBefore ? ' | Level ' + out.levelAfter + ' ' + rankFor(out.levelAfter) : ''}
        </p>
      ) : null}
      {out.unlocked.map((id) => {
        const a = ACHIEVEMENTS.find((x) => x.id === id);
        return a ? <p key={id} className="text-dim">Unlocked: {a.title}</p> : null;
      })}
      <div className="btn-row" style={{ marginTop: 'var(--s-4)' }}>
        <Button variant="secondary" size="sm" onClick={onReplay}>Replay seed</Button>
        <Button variant="secondary" size="sm" onClick={onShare}>Copy result</Button>
      </div>
    </Modal>
  );
}
