import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import PageHeader from '../components/layout/PageHeader.jsx';
import { SettingGroup, SettingRow } from '../components/ui/Setting.jsx';
import { Card, Pill } from '../components/ui/Card.jsx';
import Toggle from '../components/ui/Toggle.jsx';
import Select from '../components/ui/Select.jsx';
import Segmented from '../components/ui/Segmented.jsx';
import Slider from '../components/ui/Slider.jsx';
import Stepper from '../components/ui/Stepper.jsx';
import Button from '../components/ui/Button.jsx';
import ProgressBar from '../components/ui/ProgressBar.jsx';
import Icon from '../components/ui/Icon.jsx';
import Tile from '../components/game/Tile.jsx';
import { IosSheet } from '../components/layout/InstallCard.jsx';
import { useData } from '../store/DataContext.jsx';
import { useToast } from '../store/ToastContext.jsx';
import { useConfirm } from '../store/ConfirmContext.jsx';
import { usePwa } from '../hooks/usePwa.js';
import { isIOS, promptInstall } from '../lib/pwa.js';
import { DIFFICULTIES, DIFFICULTY_ORDER, MODES } from '../lib/constants.js';
import { exportJSON, parseImport, storageUsage } from '../lib/storage.js';
import { downloadText, readFileText, copyText } from '../lib/share.js';
import { dateKey } from '../lib/format.js';

const O = (pairs) => pairs.map(([value, label]) => ({ value, label }));
const ACCENTS = O([['electric', 'Electric blue'], ['azure', 'Azure'], ['cyan', 'Cyan'], ['ice', 'Ice']]);
const TILES = O([['soft', 'Soft'], ['flat', 'Flat'], ['outlined', 'Outlined'], ['beveled', 'Beveled']]);
const NUMS = O([['classic', 'Classic colors'], ['mono', 'Monochrome'], ['accent', 'Accent only']]);
const FLAGS = O([['solid', 'Solid'], ['outline', 'Outline'], ['triangle', 'Triangle']]);
const TIMERS = O([['clock', 'Clock (1:05)'], ['seconds', 'Seconds (65)'], ['centis', 'Centiseconds']]);
const DIFFS = DIFFICULTY_ORDER.map((k) => ({ value: k, label: DIFFICULTIES[k].label }));
const MODESO = Object.values(MODES).map((m) => ({ value: m.id, label: m.label }));
const PREVIEW = [[0, 0], [1, 1], [1, 2], [1, 3], [2, 0], [4, 0]];

export default function Settings() {
  const { settings: s, updateSettings, getData, importData, resetStats, resetAll } = useData();
  const toast = useToast();
  const confirm = useConfirm();
  const pwa = usePwa();
  const [ios, setIos] = useState(false);
  const file = useRef(null);
  const set = (k) => (v) => updateSettings({ [k]: v });
  const tog = (k, label, hint) => (
    <SettingRow key={k} label={label} hint={hint}><Toggle checked={!!s[k]} onChange={set(k)} label={label} /></SettingRow>
  );
  const sel = (k, label, options, hint) => (
    <SettingRow key={k} label={label} hint={hint} wide><Select value={s[k]} options={options} onChange={set(k)} label={label} /></SettingRow>
  );
  const sld = (k, label, min, max, unit) => (
    <SettingRow key={k} label={label} hint={s[k] + (unit || '')} wide><Slider value={s[k]} min={min} max={max} onChange={set(k)} label={label} /></SettingRow>
  );

  const doExport = () => {
    downloadText('mines-backup-' + dateKey() + '.json', exportJSON(getData()), 'application/json');
    toast.success('Backup created');
  };
  const copyExport = async () => {
    const ok = await copyText(exportJSON(getData()));
    if (ok) toast.success('Backup copied'); else toast.error('Could not copy');
  };
  const onFile = async (ev) => {
    const f = ev.target.files && ev.target.files[0];
    ev.target.value = '';
    if (!f) return;
    try {
      if (f.size > 5 * 1024 * 1024) throw new Error('This file is too large.');
      const d = parseImport(await readFileText(f));
      const ok = await confirm({ title: 'Replace all data?', message: 'Importing replaces your current progress with the backup.', confirmLabel: 'Import', danger: true });
      if (ok) { importData(d); toast.success('Data imported'); }
    } catch (err) {
      toast.error('Import failed', err && err.message ? err.message : 'Unknown error');
    }
  };
  const doResetStats = async () => {
    const ok = await confirm({ title: 'Reset statistics?', message: 'Stats, history, achievements, XP and daily progress are cleared. Settings stay.', confirmLabel: 'Reset', danger: true });
    if (ok) { resetStats(); toast.success('Statistics reset'); }
  };
  const doResetAll = async () => {
    const ok = await confirm({ title: 'Reset everything?', message: 'All data and settings return to defaults.', confirmLabel: 'Reset all', danger: true });
    if (ok) { resetAll(); toast.success('Everything reset'); }
  };

  const u = storageUsage();
  const kb = Math.max(1, Math.round(u.bytes / 1024));

  return (
    <div className="page">
      <PageHeader title="Settings" sub="Changes save automatically" />
      <SettingGroup title="Appearance">
        <div style={{ padding: 'var(--s-4)' }}>
          <div className="board-frame" style={{ '--board-radius': s.boardRadius + 'px' }}>
            <div className="board-scroll">
              <div className="board" data-tile={s.tileStyle} style={{ '--cols': 6, '--tile': s.tileSize + 'px', '--gap': s.gridGap + 'px', '--tile-radius': s.tileRadius + 'px' }}>
                {PREVIEW.map((p, i) => <Tile key={i} i={i} s={p[0]} c={p[1]} w={0} h={0} ex={false} fs={s.flagStyle} />)}
              </div>
            </div>
          </div>
        </div>
        <SettingRow label="Theme"><div style={{ width: 230 }}><Segmented label="Theme" value={s.theme} onChange={set('theme')} options={O([['midnight', 'Midnight'], ['graphite', 'Graphite'], ['oled', 'OLED']])} /></div></SettingRow>
        {sel('accent', 'Accent color', ACCENTS)}
        {sel('tileStyle', 'Tile style', TILES)}
        {sld('tileSize', 'Tile size', 22, 48, ' px')}
        {sld('tileRadius', 'Tile corners', 0, 14, ' px')}
        {sld('boardRadius', 'Board corners', 0, 28, ' px')}
        {sld('gridGap', 'Grid gap', 0, 8, ' px')}
        {sel('numberStyle', 'Number colors', NUMS)}
        {sel('flagStyle', 'Flag style', FLAGS)}
        <SettingRow label="Density"><div style={{ width: 230 }}><Segmented label="Density" value={s.density} onChange={set('density')} options={O([['comfortable', 'Comfortable'], ['compact', 'Compact']])} /></div></SettingRow>
        <SettingRow label="Animations"><div style={{ width: 230 }}><Segmented label="Animations" value={s.animSpeed} onChange={set('animSpeed')} options={O([['normal', 'Normal'], ['reduced', 'Reduced'], ['off', 'Off']])} /></div></SettingRow>
        {tog('respectReducedMotion', 'Respect system reduce motion')}
      </SettingGroup>
      <SettingGroup title="Gameplay">
        {sel('defaultDifficulty', 'Default difficulty', DIFFS)}
        {sel('defaultMode', 'Default mode', MODESO)}
        {tog('safeStart', 'Safe start', 'First tap and its neighbors are mine free')}
        {tog('noGuess', 'No-guess boards', 'Boards solvable by logic when possible')}
        {tog('questionMarks', 'Question marks', 'Flags cycle through a question state')}
        {tog('forgiveness', 'Mistake forgiveness', 'Forgive one mine per game, not in Daily or Speedrun')}
        {tog('chordEnabled', 'Chord reveal')}
        {sld('longPressMs', 'Long-press time', 250, 700, ' ms')}
        {tog('autoFlagOnWin', 'Auto-flag on win')}
        {tog('hintsEnabled', 'Hints')}
        <SettingRow label="Hints per game"><Stepper value={s.hintCount} min={0} max={5} onChange={set('hintCount')} label="hints" /></SettingRow>
        {tog('autoPause', 'Auto-pause when hidden')}
        {tog('confirmRestart', 'Confirm before restart')}
        {tog('keyboardShortcuts', 'Keyboard shortcuts', 'F flag, H hint, P pause, R restart, N new game')}
      </SettingGroup>
      <SettingGroup title="Display">
        {sel('timerFormat', 'Timer format', TIMERS)}
        {tog('showTimer', 'Show timer')}
        {tog('showMineCounter', 'Show mine counter')}
        {tog('leftHanded', 'Left-handed layout')}
      </SettingGroup>
      <SettingGroup title="Feedback">
        {tog('sound', 'Sound effects')}
        {sld('volume', 'Volume', 0, 100, '%')}
        {tog('haptics', 'Haptic feedback')}
      </SettingGroup>
      <SettingGroup title="App">
        <SettingRow label="Install app" hint="Play offline from your home screen">
          {pwa.installed ? <Pill tone="success">Installed</Pill>
            : <Button variant="primary" size="sm" onClick={() => (pwa.canInstall ? promptInstall() : setIos(true))}>{pwa.canInstall ? 'Install' : isIOS() ? 'How to' : 'Help'}</Button>}
        </SettingRow>
        <div className="setting-row" style={{ flexDirection: 'column', alignItems: 'stretch' }}>
          <div className="row" style={{ justifyContent: 'space-between' }}>
            <span className="setting-label">Storage used</span>
            <span className="text-dim num">{kb} KB</span>
          </div>
          <ProgressBar value={u.pct} label="Storage usage" />
        </div>
        <SettingRow label="Export data" hint="Save a JSON backup"><Button size="sm" icon={undefined} onClick={doExport}>Export</Button></SettingRow>
        <SettingRow label="Copy backup" hint="Copy the JSON to the clipboard"><Button size="sm" onClick={copyExport}>Copy</Button></SettingRow>
        <SettingRow label="Import data" hint="Restore from a backup file">
          <Button size="sm" onClick={() => file.current && file.current.click()}>Import</Button>
          <input ref={file} type="file" accept="application/json,.json" className="sr-only" tabIndex={-1} aria-label="Import backup file" onChange={onFile} />
        </SettingRow>
        <SettingRow label="Reset statistics"><Button size="sm" variant="danger" onClick={doResetStats}>Reset</Button></SettingRow>
        <SettingRow label="Reset everything"><Button size="sm" variant="danger" onClick={doResetAll}>Reset all</Button></SettingRow>
      </SettingGroup>
      <Card flush>
        <Link to="/how-to-play" className="link-row">How to play<Icon name="ChevronRight" /></Link>
        <Link to="/about" className="link-row">About<Icon name="ChevronRight" /></Link>
      </Card>
      <IosSheet open={ios} onClose={() => setIos(false)} />
    </div>
  );
}
