import { useState } from 'react';
import PageHeader from '../components/layout/PageHeader.jsx';
import Segmented from '../components/ui/Segmented.jsx';
import ProgressBar from '../components/ui/ProgressBar.jsx';
import Icon from '../components/ui/Icon.jsx';
import { Card, Pill } from '../components/ui/Card.jsx';
import { useData } from '../store/DataContext.jsx';
import { ACHIEVEMENTS, achievementValue } from '../lib/achievements.js';
import { fmtNumber, formatDuration } from '../lib/format.js';

export default function Achievements() {
  const { data } = useData();
  const [f, setF] = useState('all');
  const done = ACHIEVEMENTS.filter((a) => data.achievements.unlocked[a.id]).length;
  const list = ACHIEVEMENTS.filter((a) => {
    const u = !!data.achievements.unlocked[a.id];
    return f === 'all' || (f === 'done') === u;
  });
  return (
    <div className="page">
      <PageHeader title="Awards" sub={done + ' of ' + ACHIEVEMENTS.length + ' unlocked'} />
      <Card><ProgressBar value={done / ACHIEVEMENTS.length} success label="Achievements unlocked" /></Card>
      <Segmented label="Filter" value={f} onChange={setF} options={[{ value: 'all', label: 'All' }, { value: 'done', label: 'Unlocked' }, { value: 'todo', label: 'Locked' }]} />
      <div className="stack stagger">
        {list.map((a, i) => {
          const u = !!data.achievements.unlocked[a.id];
          const v = Math.min(achievementValue(a, data), a.target);
          const time = a.id.indexOf('time_') === 0;
          return (
            <div key={a.id} className="item" style={{ '--i': Math.min(i, 12) }}>
              <div className={'item-ico ' + (u ? 'win' : '')}><Icon name={u ? a.icon : 'Lock'} size={22} /></div>
              <div className="item-body">
                <div className="item-title">{a.title}</div>
                <div className="item-sub">{a.desc}</div>
                <div style={{ marginTop: 'var(--s-2)' }}><ProgressBar value={v / a.target} success={u} label={a.title + ' progress'} /></div>
                <div className="item-sub num">{time ? formatDuration(v) + ' / ' + formatDuration(a.target) : fmtNumber(v) + ' / ' + fmtNumber(a.target)}</div>
              </div>
              <Pill tone={u ? 'success' : undefined}>{u ? 'Done' : '+' + a.reward + ' XP'}</Pill>
            </div>
          );
        })}
      </div>
    </div>
  );
}
