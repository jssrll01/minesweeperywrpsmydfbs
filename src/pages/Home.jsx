import { useCallback, useEffect, useRef, useState } from 'react';
import { MODES } from '../lib/constants.js';
import { encodeSeedCode } from '../lib/rng.js';
import { fmtNumber } from '../lib/format.js';
import { cfgTitle, resultText, copyText } from '../lib/share.js';
import { useGameCtx } from '../store/GameContext.jsx';
import { useData } from '../store/DataContext.jsx';
import { useToast } from '../store/ToastContext.jsx';
import { useConfirm } from '../store/ConfirmContext.jsx';
import PageHeader from '../components/layout/PageHeader.jsx';
import InstallCard from '../components/layout/InstallCard.jsx';
import Board from '../components/game/Board.jsx';
import TimerCell from '../components/game/TimerCell.jsx';
import NewGameSheet from '../components/game/NewGameSheet.jsx';
import ResultModal from '../components/game/ResultModal.jsx';
import Icon from '../components/ui/Icon.jsx';
import IconButton from '../components/ui/IconButton.jsx';
import TickNumber from '../components/ui/TickNumber.jsx';
import Modal from '../components/ui/Modal.jsx';
import Button from '../components/ui/Button.jsx';
import { Card } from '../components/ui/Card.jsx';

export default function Home() {
  const game = useGameCtx();
  const { settings, data, markOnboarded } = useData();
  const toast = useToast();
  const confirm = useConfirm();
  const [sheet, setSheet] = useState(false);
  const [resultOpen, setResultOpen] = useState(false);
  const L = useRef({});
  const cfg = game.cfg;
  const res = game.result;
  const over = game.status === 'won' || game.status === 'lost';
  const busy = game.status === 'playing' || game.status === 'paused';

  const guard = useCallback(async () => {
    if (!busy || !settings.confirmRestart) return true;
    return confirm({ title: 'Abandon this game?', message: 'Progress on this board will be lost.', confirmLabel: 'Abandon', danger: true });
  }, [busy, settings.confirmRestart, confirm]);

  const restart = useCallback(async () => {
    if (await guard()) game.newGame();
  }, [guard, game]);

  const doHint = useCallback(() => {
    const r = game.hint();
    if (!r.ok && r.msg) toast.info('Hint', r.msg);
  }, [game, toast]);

  L.current = { game, restart, doHint, setSheet };

  useEffect(() => () => L.current.game.pause(), []);

  useEffect(() => {
    if (!res) { setResultOpen(false); return undefined; }
    if (res.seen) return undefined;
    const off = document.documentElement.getAttribute('data-anim') === 'off';
    const t = setTimeout(() => { res.seen = true; setResultOpen(true); }, off ? 150 : res.entry.won ? 700 : 1000);
    return () => clearTimeout(t);
  }, [res]);

  useEffect(() => {
    if (!settings.keyboardShortcuts) return undefined;
    const h = (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const t = e.target;
      if (t && t.tagName && /input|textarea/i.test(t.tagName)) return;
      if (document.querySelector('.overlay')) return;
      const k = e.key.toLowerCase();
      const c = L.current;
      if (k === 'f') c.game.toggleFlagMode();
      else if (k === 'h') c.doHint();
      else if (k === 'p') c.game.togglePause();
      else if (k === 'r') c.restart();
      else if (k === 'n') c.setSheet(true);
      else return;
      e.preventDefault();
    };
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  }, [settings.keyboardShortcuts]);

  const fmt = cfg.mode === 'speedrun' ? 'centis' : settings.timerFormat;
  const startFrom = async (c) => {
    if (!(await guard())) return;
    setSheet(false);
    game.start(c, false);
  };
  const share = async () => {
    const ok = await copyText(resultText(res.entry));
    if (ok) toast.success('Result copied'); else toast.error('Could not copy');
  };
  const copySeed = async () => {
    const ok = await copyText(encodeSeedCode(cfg));
    if (ok) toast.success('Seed code copied', encodeSeedCode(cfg)); else toast.error('Could not copy');
  };
  const hidden = <div className="hud-cell" style={{ visibility: 'hidden' }} />;

  return (
    <div className="page">
      <PageHeader title="Mines" sub={cfgTitle(cfg) + ' - ' + cfg.rows + 'x' + cfg.cols + ', ' + cfg.mines + ' mines - ' + (MODES[cfg.mode] ? MODES[cfg.mode].label : '')}
        actions={(
          <>
            <IconButton label="Copy seed code" bg onClick={copySeed}><Icon name="Share2" /></IconButton>
            <IconButton label="New game" bg onClick={() => setSheet(true)}><Icon name="Plus" /></IconButton>
          </>
        )} />
      <div className="hud">
        <div className="hud-a">
          {settings.showMineCounter ? (
            <div className={'hud-cell' + (game.minesLeft < 0 ? ' is-danger' : '')} aria-label="Mines left">
              <Icon name="Bomb" size={20} />
              <TickNumber value={game.minesLeft} />
            </div>
          ) : hidden}
        </div>
        <div className="hud-b"><IconButton label="Restart" bg onClick={restart}><Icon name="RotateCcw" /></IconButton></div>
        <div className="hud-c">
          {settings.showTimer ? <TimerCell getTime={game.getElapsed} status={game.status} format={fmt} limit={cfg.timeLimit} gameId={game.id} /> : hidden}
        </div>
      </div>
      <Board game={game} settings={settings} onResume={game.resume} />
      {game.status === 'ready' ? <p className="hint-line">Tap a tile to start. Long-press to flag.</p> : null}
      <div className="strip">
        <div className="stat"><small>Score</small><b>{fmtNumber(game.score)}</b></div>
        <div className="stat"><small>Combo</small><b>{game.combo > 1 ? 'x' + game.combo : '-'}</b></div>
        <div className="stat"><small>{cfg.mode === 'endless' ? 'Streak' : 'Hints used'}</small><b>{cfg.mode === 'endless' ? game.streak : game.hints}</b></div>
      </div>
      <div className="controls">
        <button type="button" className={'flag-toggle' + (game.flagMode ? ' is-on' : '')} aria-pressed={game.flagMode} onClick={game.toggleFlagMode}>
          <Icon name="Flag" size={20} />
          Flag mode
        </button>
        <div className="controls-group">
          <IconButton label="Hint" bg disabled={!game.hintsAllowed} badge={game.hintsAllowed && !game.unlimitedHints ? game.hintsLeft : 0} onClick={doHint}><Icon name="Lightbulb" /></IconButton>
          <IconButton label={game.status === 'paused' ? 'Resume' : 'Pause'} bg disabled={!game.canPause || !busy} onClick={game.togglePause}>
            <Icon name={game.status === 'paused' ? 'Play' : 'Pause'} />
          </IconButton>
        </div>
      </div>
      {over ? (
        <Card>
          <div className="btn-row">
            <Button variant="secondary" onClick={() => setResultOpen(true)}>Results</Button>
            <Button variant="primary" onClick={() => game.newGame()}>{game.status === 'won' && cfg.mode === 'endless' ? 'Next board' : 'Play again'}</Button>
          </div>
        </Card>
      ) : null}
      <InstallCard />
      <NewGameSheet open={sheet} onClose={() => setSheet(false)} current={cfg} onStart={startFrom} />
      <ResultModal open={resultOpen && !!res} onClose={() => setResultOpen(false)} result={res}
        onAgain={() => { setResultOpen(false); game.newGame(); }}
        onReplay={() => { setResultOpen(false); game.replay(); }} onShare={share} />
      <Modal open={!data.meta.onboarded} onClose={markOnboarded} title="Welcome to Mines"
        actions={<Button variant="primary" onClick={markOnboarded}>Start playing</Button>}>
        <ul className="steps">
          <li>Tap a tile to reveal it. Numbers show how many mines touch it.</li>
          <li>Long-press a tile, or turn on flag mode, to place a flag.</li>
          <li>Tap a number that has enough flags around it to reveal its neighbors.</li>
          <li>Your first tap is always safe.</li>
        </ul>
      </Modal>
    </div>
  );
}
