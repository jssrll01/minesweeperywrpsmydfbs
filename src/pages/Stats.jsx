import { useState } from 'react';
import { Link } from 'react-router-dom';
import PageHeader from '../components/layout/PageHeader.jsx';
import { Card, SectionTitle } from '../components/ui/Card.jsx';
import ProgressBar from '../components/ui/ProgressBar.jsx';
import Segmented from '../components/ui/Segmented.jsx';
import Select from '../components/ui/Select.jsx';
import Button from '../components/ui/Button.jsx';
import Icon from '../components/ui/Icon.jsx';
import EmptyState from '../components/ui/EmptyState.jsx';
import { LineChart, FormStrip } from '../components/ui/Charts.jsx';
import { useData } from '../store/DataContext.jsx';
import { useConfirm } from '../store/ConfirmContext.jsx';
import { useToast } from '../store/ToastContext.jsx';
import { useCountUp } from '../hooks/useCountUp.js';
import { levelFromXp } from '../lib/scoring.js';
import { rankFor } from '../lib/constants.js';
import { fmtNumber, formatDuration, formatPercent } from '../lib/format.js';
import { boardLabel, shortTime } from '../lib/share.js';

function CountStat({ label, value, text }) {
  const v = useCountUp(value, 700, 0);
  return <div className="stat"><small>{label}</small><b>{text ? text(v) : fmtNumber(v)}</b></div>;
}

export default function Stats() {
  const { data, resetStats } = useData();
  const confirm = useConfirm();
  const toast = useToast();
  const st = data.stats;
  const lv = levelFromXp(data.profile.xp);
  const keys = Object.keys(st.perDiff).filter((k) => st.perDiff[k].games > 0);
  const [key, setKey] = useState('');
  const [metric, setMetric] = useState('time');
  const sel = keys.indexOf(key) >= 0 ? key : keys[0] || '';
  const wins = data.history.filter((h) => h.won && h.boardKey === sel).slice(0, 20).reverse();
  const values = wins.map((h) => (metric === 'time' ? Math.round(h.time / 1000) : h.score));
  const form = data.history.slice(0, 30).reverse().map((h) => h.won);
  const winRate = st.games ? st.wins / st.games : 0;
  const winTime = Object.values(st.perDiff).reduce((a, p) => a + p.totalWinTime, 0);

  const reset = async () => {
    const ok = await confirm({ title: 'Reset statistics?', message: 'Stats, history, achievements, XP and daily progress will be cleared. Settings are kept.', confirmLabel: 'Reset', danger: true });
    if (ok) { resetStats(); toast.success('Statistics reset'); }
  };

  return (
    <div className="page">
      <PageHeader title="Stats" sub={'Level ' + lv.level + ' ' + rankFor(lv.level)}
        actions={<Link to="/history" className="icon-btn has-bg" aria-label="History"><Icon name="History" /></Link>} />
      <Card>
        <div className="row" style={{ justifyContent: 'space-between' }}>
          <b className="display">Level {lv.level}</b>
          <span className="text-dim num">{fmtNumber(lv.current)} / {fmtNumber(lv.needed)} XP</span>
        </div>
        <div style={{ marginTop: 'var(--s-3)' }}><ProgressBar value={lv.pct} label="Level progress" /></div>
      </Card>
      <div className="stat-grid stagger">
        <CountStat label="Games" value={st.games} />
        <CountStat label="Wins" value={st.wins} />
        <CountStat label="Win rate" value={winRate * 100} text={(v) => Math.round(v) + '%'} />
        <div className="stat"><small>Play time</small><b>{formatDuration(st.totalTime)}</b></div>
        <CountStat label="Current streak" value={st.currentStreak} />
        <CountStat label="Best streak" value={st.bestStreak} />
        <CountStat label="Best score" value={st.bestScore} />
        <div className="stat"><small>Average win time</small><b>{st.wins ? shortTime(winTime / st.wins) : '-'}</b></div>
      </div>
      {st.games === 0 ? (
        <EmptyState icon="BarChart3" title="No games yet" text="Finish a game to see trends and records here." action={<Link to="/" className="btn btn-primary">Play now</Link>} />
      ) : (
        <>
          <SectionTitle>Trend</SectionTitle>
          <Card>
            <div className="stack">
              {keys.length > 1 ? <Select value={sel} options={keys.map((k) => ({ value: k, label: boardLabel(k) }))} onChange={setKey} label="Board" /> : null}
              <Segmented label="Metric" value={metric} onChange={setMetric} options={[{ value: 'time', label: 'Win time' }, { value: 'score', label: 'Win score' }]} />
              <LineChart values={values} format={(v) => (metric === 'time' ? v + 's' : fmtNumber(v))} />
            </div>
          </Card>
          <SectionTitle>Recent form</SectionTitle>
          <Card><FormStrip items={form} /></Card>
          <SectionTitle>By difficulty</SectionTitle>
          {keys.map((k) => {
            const p = st.perDiff[k];
            const rate = p.games ? p.wins / p.games : 0;
            return (
              <Card key={k}>
                <div className="row" style={{ justifyContent: 'space-between' }}>
                  <b className="display">{boardLabel(k)}</b>
                  <span className="text-dim num">{p.wins} / {p.games} wins ({formatPercent(rate)})</span>
                </div>
                <div style={{ margin: 'var(--s-3) 0' }}><ProgressBar value={rate} success label="Win rate" /></div>
                <div className="strip">
                  <div className="stat"><small>Best time</small><b>{shortTime(p.bestTime)}</b></div>
                  <div className="stat"><small>Average</small><b>{p.wins ? shortTime(p.totalWinTime / p.wins) : '-'}</b></div>
                  <div className="stat"><small>Best score</small><b>{fmtNumber(p.bestScore)}</b></div>
                </div>
              </Card>
            );
          })}
        </>
      )}
      <Button variant="danger" onClick={reset}>Reset statistics</Button>
    </div>
  );
}
