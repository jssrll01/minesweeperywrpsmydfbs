import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import PageHeader from '../components/layout/PageHeader.jsx';
import { Card, Pill, SectionTitle } from '../components/ui/Card.jsx';
import Button from '../components/ui/Button.jsx';
import IconButton from '../components/ui/IconButton.jsx';
import Icon from '../components/ui/Icon.jsx';
import { useData } from '../store/DataContext.jsx';
import { useGameCtx } from '../store/GameContext.jsx';
import { useConfirm } from '../store/ConfirmContext.jsx';
import { dailyConfig, dailyResult, currentDailyStreak } from '../lib/daily.js';
import { buildDaily } from '../lib/gameConfig.js';
import { dateKey, parseDateKey, formatDay, fmtNumber } from '../lib/format.js';
import { shortTime } from '../lib/share.js';

const pad = (n) => String(n).padStart(2, '0');

export default function Daily() {
  const { data, settings } = useData();
  const game = useGameCtx();
  const confirm = useConfirm();
  const navigate = useNavigate();
  const today = dateKey();
  const cfg = useMemo(() => dailyConfig(today), [today]);
  const res = dailyResult(data, today);
  const streak = currentDailyStreak(data.daily, today);
  const [mon, setMon] = useState(() => { const d = parseDateKey(today); return { y: d.getFullYear(), m: d.getMonth() }; });
  const daysWon = Object.values(data.daily.results).filter((r) => r.won).length;
  const first = new Date(mon.y, mon.m, 1).getDay();
  const count = new Date(mon.y, mon.m + 1, 0).getDate();
  const title = new Date(mon.y, mon.m, 1).toLocaleDateString(undefined, { month: 'long', year: 'numeric' });
  const shift = (d) => setMon((p) => { const n = new Date(p.y, p.m + d, 1); return { y: n.getFullYear(), m: n.getMonth() }; });

  const cells = [];
  for (let i = 0; i < first; i++) cells.push(<div key={'b' + i} className="cal-d blank" />);
  for (let d = 1; d <= count; d++) {
    const key = mon.y + '-' + pad(mon.m + 1) + '-' + pad(d);
    const r = data.daily.results[key];
    let cls = 'cal-d';
    if (r && r.won) cls += ' won'; else if (r) cls += ' lost';
    if (key === today) cls += ' today';
    if (key > today) cls += ' future';
    cells.push(<div key={key} className={cls} aria-label={formatDay(key) + (r ? (r.won ? ', cleared' : ', attempted') : '')}>{d}</div>);
  }

  const play = async () => {
    const cur = game.cfg;
    const mid = game.status === 'ready' || game.status === 'playing' || game.status === 'paused';
    if (cur.daily === today && mid) { navigate('/'); return; }
    if ((game.status === 'playing' || game.status === 'paused') && settings.confirmRestart) {
      const ok = await confirm({ title: 'Abandon current game?', message: 'Progress on the current board will be lost.', confirmLabel: 'Abandon', danger: true });
      if (!ok) return;
    }
    game.start(buildDaily(today), false);
    navigate('/');
  };
  const resume = game.cfg.daily === today && (game.status === 'playing' || game.status === 'paused');

  return (
    <div className="page">
      <PageHeader title="Daily" sub={formatDay(today)} />
      <Card>
        <div className="row" style={{ justifyContent: 'space-between' }}>
          <div>
            <div className="item-title">{cfg.rows}x{cfg.cols}, {cfg.mines} mines</div>
            <div className="item-sub">No-guess board, score x{cfg.mult}</div>
          </div>
          {res && res.won ? <Pill tone="success">Cleared</Pill> : res ? <Pill tone="danger">{res.attempts} tries</Pill> : <Pill tone="accent">New</Pill>}
        </div>
        {res && res.won ? <p className="text-dim" style={{ marginTop: 'var(--s-3)' }}>Time {shortTime(res.time)} | Score {fmtNumber(res.score)}</p> : null}
        <Button variant="primary" style={{ width: '100%', marginTop: 'var(--s-4)' }} onClick={play}>
          {resume ? 'Resume challenge' : res && res.won ? 'Play again' : 'Play today'}
        </Button>
      </Card>
      <div className="strip">
        <div className="stat"><small>Streak</small><b>{streak}</b></div>
        <div className="stat"><small>Best streak</small><b>{data.daily.bestStreak}</b></div>
        <div className="stat"><small>Days won</small><b>{daysWon}</b></div>
      </div>
      <SectionTitle>Calendar</SectionTitle>
      <Card>
        <div className="cal-head">
          <IconButton label="Previous month" onClick={() => shift(-1)}><Icon name="ChevronLeft" /></IconButton>
          <b className="display">{title}</b>
          <IconButton label="Next month" onClick={() => shift(1)}><Icon name="ChevronRight" /></IconButton>
        </div>
        <div className="cal">
          {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((w, i) => <div key={i} className="cal-w">{w}</div>)}
          {cells}
        </div>
      </Card>
    </div>
  );
}
