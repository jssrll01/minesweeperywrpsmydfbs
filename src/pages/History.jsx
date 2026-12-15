import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import PageHeader from '../components/layout/PageHeader.jsx';
import Segmented from '../components/ui/Segmented.jsx';
import Select from '../components/ui/Select.jsx';
import Sheet from '../components/ui/Sheet.jsx';
import Button from '../components/ui/Button.jsx';
import Icon from '../components/ui/Icon.jsx';
import IconButton from '../components/ui/IconButton.jsx';
import EmptyState from '../components/ui/EmptyState.jsx';
import { useData } from '../store/DataContext.jsx';
import { useGameCtx } from '../store/GameContext.jsx';
import { useConfirm } from '../store/ConfirmContext.jsx';
import { useToast } from '../store/ToastContext.jsx';
import { configFromEntry } from '../lib/gameConfig.js';
import { boardLabel, modeLabel, shortTime, resultText, copyText } from '../lib/share.js';
import { fmtNumber, formatDateTime, formatPercent } from '../lib/format.js';

const SORTS = [{ value: 'new', label: 'Newest' }, { value: 'old', label: 'Oldest' }, { value: 'time', label: 'Best time' }, { value: 'score', label: 'Best score' }];

export default function History() {
  const { data, settings, deleteHistory, clearHistory } = useData();
  const game = useGameCtx();
  const confirm = useConfirm();
  const toast = useToast();
  const navigate = useNavigate();
  const [f, setF] = useState('all');
  const [d, setD] = useState('all');
  const [sort, setSort] = useState('new');
  const [limit, setLimit] = useState(40);
  const [open, setOpen] = useState(null);

  const keys = [];
  data.history.forEach((h) => { if (keys.indexOf(h.boardKey) < 0) keys.push(h.boardKey); });
  let list = data.history.filter((h) => (f === 'all' || (f === 'win') === h.won) && (d === 'all' || h.boardKey === d));
  if (sort === 'old') list = list.slice().reverse();
  else if (sort === 'time') list = list.filter((h) => h.won).sort((a, b) => a.time - b.time);
  else if (sort === 'score') list = list.slice().sort((a, b) => b.score - a.score);

  const e = open ? data.history.find((h) => h.id === open) : null;
  const replay = () => { game.start(configFromEntry(e, settings), false); setOpen(null); navigate('/'); };
  const copy = async () => { const ok = await copyText(resultText(e)); if (ok) toast.success('Result copied'); else toast.error('Could not copy'); };
  const del = () => { deleteHistory(e.id); setOpen(null); toast.info('Entry deleted'); };
  const clearAll = async () => {
    const ok = await confirm({ title: 'Delete all history?', message: 'Records and achievements are kept. Only the game list is cleared.', confirmLabel: 'Delete all', danger: true });
    if (ok) { clearHistory(); toast.info('History cleared'); }
  };

  return (
    <div className="page">
      <PageHeader title="History" sub={data.history.length + ' games saved'}
        actions={data.history.length ? <IconButton label="Delete all history" bg onClick={clearAll}><Icon name="Trash2" /></IconButton> : null} />
      {data.history.length === 0 ? (
        <EmptyState icon="History" title="No history yet" text="Finished games appear here." />
      ) : (
        <>
          <Segmented label="Result filter" value={f} onChange={(v) => { setF(v); setLimit(40); }} options={[{ value: 'all', label: 'All' }, { value: 'win', label: 'Wins' }, { value: 'loss', label: 'Losses' }]} />
          <div className="stat-grid">
            <Select value={d} label="Board" onChange={(v) => { setD(v); setLimit(40); }} options={[{ value: 'all', label: 'All boards' }].concat(keys.map((k) => ({ value: k, label: boardLabel(k) })))} />
            <Select value={sort} label="Sort" onChange={setSort} options={SORTS} />
          </div>
          {list.length === 0 ? <EmptyState icon="Target" title="Nothing matches" text="Try another filter." /> : null}
          <div className="stack stagger">
            {list.slice(0, limit).map((h, i) => (
              <button key={h.id} type="button" className="item" style={{ '--i': Math.min(i, 12) }} onClick={() => setOpen(h.id)}>
                <div className={'item-ico ' + (h.won ? 'win' : 'loss')}><Icon name={h.won ? 'Trophy' : 'Bomb'} /></div>
                <div className="item-body">
                  <div className="item-title">{boardLabel(h.boardKey)}</div>
                  <div className="item-sub">{modeLabel(h.mode)} - {formatDateTime(h.at)}</div>
                </div>
                <div className="item-end">{shortTime(h.time)}<div className="item-sub">{fmtNumber(h.score)}</div></div>
              </button>
            ))}
          </div>
          {list.length > limit ? <Button variant="secondary" onClick={() => setLimit(limit + 40)}>Show more</Button> : null}
        </>
      )}
      <Sheet open={!!e} onClose={() => setOpen(null)} title={e ? (e.won ? 'Cleared' : 'Lost') + ' - ' + boardLabel(e.boardKey) : ''}>
        {e ? (
          <div className="stack">
            <p className="text-dim">{modeLabel(e.mode)} - {formatDateTime(e.at)}{e.daily ? ' - Daily ' + e.daily : ''}</p>
            <div className="sum-grid" style={{ marginTop: 0 }}>
              {[['Time', shortTime(e.time)], ['Score', fmtNumber(e.score)], ['3BV', String(e.bv)], ['3BV per second', e.bvps.toFixed(2)],
                ['Accuracy', formatPercent(e.accuracy)], ['Efficiency', formatPercent(e.efficiency)], ['Clicks', String(e.clicks)], ['Flags', String(e.flags)],
                ['Chords', String(e.chords)], ['Hints', String(e.hints)], ['Best combo', 'x' + e.combo], ['Multiplier', 'x' + e.mult]].map((c) => (
                <div key={c[0]} className="sum-item"><small>{c[0]}</small><b>{c[1]}</b></div>
              ))}
            </div>
            <div className="btn-row">
              <Button variant="primary" onClick={replay}>Replay seed</Button>
              <Button variant="secondary" onClick={copy}>Copy</Button>
              <Button variant="danger" onClick={del}>Delete</Button>
            </div>
          </div>
        ) : null}
      </Sheet>
    </div>
  );
}
