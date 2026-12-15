import PageHeader from '../components/layout/PageHeader.jsx';
import { Card, SectionTitle } from '../components/ui/Card.jsx';
import { APP_NAME, APP_VERSION } from '../lib/constants.js';

const KEYS = [['F', 'Toggle flag mode'], ['H', 'Use a hint'], ['P', 'Pause or resume'], ['R', 'Restart'], ['N', 'New game']];

export default function About() {
  return (
    <div className="page">
      <PageHeader title="About" sub={APP_NAME + ' version ' + APP_VERSION} />
      <Card>
        <p className="text-dim">Mines is a premium minesweeper puzzle game. It runs entirely in your browser. Your progress, settings and history are stored on this device only, and nothing is sent to a server.</p>
      </Card>
      <SectionTitle>Keyboard shortcuts</SectionTitle>
      <Card>
        <div className="stack">
          {KEYS.map((k) => (
            <div key={k[0]} className="row" style={{ justifyContent: 'space-between' }}>
              <span>{k[1]}</span><span className="kbd">{k[0]}</span>
            </div>
          ))}
        </div>
      </Card>
      <SectionTitle>Notes</SectionTitle>
      <Card>
        <p className="text-dim">Right-click, text selection, zoom gestures and developer shortcuts are disabled as deterrents. They cannot fully prevent inspection of a web app.</p>
      </Card>
    </div>
  );
}
