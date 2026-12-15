import { useEffect, useState } from 'react';
import Sheet from '../ui/Sheet.jsx';
import Select from '../ui/Select.jsx';
import Stepper from '../ui/Stepper.jsx';
import Slider from '../ui/Slider.jsx';
import Button from '../ui/Button.jsx';
import { SettingRow } from '../ui/Setting.jsx';
import { DIFFICULTIES, DIFFICULTY_ORDER, MODES, LIMITS, maxMines, customMultiplier } from '../../lib/constants.js';
import { decodeSeedCode } from '../../lib/rng.js';
import { buildConfig } from '../../lib/gameConfig.js';
import { useData } from '../../store/DataContext.jsx';
import { useToast } from '../../store/ToastContext.jsx';

const MODE_OPTS = Object.values(MODES).map((m) => ({ value: m.id, label: m.label }));
const DIFF_OPTS = DIFFICULTY_ORDER.map((k) => ({ value: k, label: DIFFICULTIES[k].label }));

export default function NewGameSheet({ open, onClose, current, onStart }) {
  const { settings, data, setLastCustom } = useData();
  const toast = useToast();
  const [mode, setMode] = useState('classic');
  const [diff, setDiff] = useState('beginner');
  const [b, setB] = useState(data.lastCustom);
  const [code, setCode] = useState('');

  useEffect(() => {
    if (!open) return;
    setMode(current.mode);
    setDiff(DIFFICULTIES[current.difficulty] ? current.difficulty : settings.defaultDifficulty);
    setB(data.lastCustom);
    setCode('');
  }, [open]);

  const setRows = (v) => setB((p) => ({ rows: v, cols: p.cols, mines: Math.min(p.mines, maxMines(v, p.cols)) }));
  const setCols = (v) => setB((p) => ({ rows: p.rows, cols: v, mines: Math.min(p.mines, maxMines(p.rows, v)) }));
  const setMines = (v) => setB((p) => ({ ...p, mines: v }));

  const go = () => {
    const t = code.trim();
    let cfg;
    if (t) {
      const d = decodeSeedCode(t);
      if (!d) { toast.error('Invalid seed code', 'Use the format 9x9x10-ABC1234.'); return; }
      const preset = DIFFICULTY_ORDER.find((k) => k !== 'custom' && DIFFICULTIES[k].rows === d.rows && DIFFICULTIES[k].cols === d.cols && DIFFICULTIES[k].mines === d.mines);
      cfg = buildConfig({ difficulty: preset || 'custom', mode, custom: d, seed: d.seed, settings });
    } else {
      cfg = buildConfig({ difficulty: diff, mode, custom: b, settings });
      if (diff === 'custom') setLastCustom(b);
    }
    onStart(cfg);
  };

  const showCustom = diff === 'custom' && !code.trim();
  const cap = maxMines(b.rows, b.cols);
  return (
    <Sheet open={open} onClose={onClose} title="New game">
      <div className="stack">
        <div className="card card-flush">
          <SettingRow label="Mode" hint={MODES[mode] ? MODES[mode].desc : ''} wide>
            <Select value={mode} options={MODE_OPTS} onChange={setMode} label="Mode" />
          </SettingRow>
          <SettingRow label="Difficulty" hint={DIFFICULTIES[diff] && diff !== 'custom' ? DIFFICULTIES[diff].rows + 'x' + DIFFICULTIES[diff].cols + ', ' + DIFFICULTIES[diff].mines + ' mines' : 'Your own board'} wide>
            <Select value={diff} options={DIFF_OPTS} onChange={setDiff} label="Difficulty" />
          </SettingRow>
          {showCustom ? (
            <>
              <SettingRow label="Rows"><Stepper value={b.rows} min={LIMITS.minRows} max={LIMITS.maxRows} onChange={setRows} label="rows" /></SettingRow>
              <SettingRow label="Columns"><Stepper value={b.cols} min={LIMITS.minCols} max={LIMITS.maxCols} onChange={setCols} label="columns" /></SettingRow>
              <SettingRow label="Mines" hint={'Max ' + cap + ', score x' + customMultiplier(b)}>
                <Stepper value={b.mines} min={1} max={cap} onChange={setMines} label="mines" />
              </SettingRow>
              <SettingRow label="Quick mines" wide><Slider value={b.mines} min={1} max={cap} onChange={setMines} label="Mines" /></SettingRow>
            </>
          ) : null}
        </div>
        <div>
          <div className="field-label">Seed code (optional)</div>
          <input className="input" value={code} onChange={(e) => setCode(e.target.value)} placeholder="9x9x10-ABC1234" autoCapitalize="characters" autoCorrect="off" spellCheck={false} maxLength={40} aria-label="Seed code" />
        </div>
        <div className="btn-row">
          <Button variant="ghost" onClick={onClose}>Cancel</Button>
          <Button variant="primary" onClick={go}>Start game</Button>
        </div>
      </div>
    </Sheet>
  );
}
