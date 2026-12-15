import PageHeader from '../components/layout/PageHeader.jsx';
import { Card } from '../components/ui/Card.jsx';
import Icon from '../components/ui/Icon.jsx';

const ITEMS = [
  ['Target', 'Goal', 'Reveal every tile that is not a mine. Revealing a mine ends the game.'],
  ['Hand', 'Reveal', 'Tap a tile. A number tells you how many of its eight neighbors are mines. Empty areas open automatically.'],
  ['Flag', 'Flag', 'Long-press a tile, or turn on flag mode, to mark a suspected mine. On desktop, right-click also flags.'],
  ['Zap', 'Chord', 'Tap a number when it has that many flags around it to reveal all of its other neighbors at once.'],
  ['Shield', 'First tap', 'Your first tap and its neighbors never contain a mine. Turn this off in Settings if you want a harder start.'],
  ['Lightbulb', 'Hints', 'A hint highlights a safe tile in blue, or a mine in red. You get a limited number per game, and Speedrun has none.'],
  ['Sparkles', 'Scoring', 'Opening tiles quickly builds a combo. Harder boards multiply your score. Fast, accurate, hint-free wins earn the biggest bonus.'],
  ['Layers', 'Modes', 'Classic, Practice, Timed, Speedrun and Endless. Practice results are never recorded.'],
  ['Calendar', 'Daily challenge', 'Everyone gets the same board each day. Win on consecutive days to build a streak.'],
  ['Share2', 'Seed codes', 'Copy a seed code to replay or share a board. Only mines near your first tap are moved, so layouts stay nearly identical.']
];

export default function HowToPlay() {
  return (
    <div className="page">
      <PageHeader title="How to play" />
      <div className="stack stagger">
        {ITEMS.map((it, i) => (
          <Card key={it[1]} style={{ '--i': i }}>
            <div className="guide-item">
              <div className="item-ico acc"><Icon name={it[0]} size={22} /></div>
              <div>
                <div className="item-title">{it[1]}</div>
                <div className="item-sub">{it[2]}</div>
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
