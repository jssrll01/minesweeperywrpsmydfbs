import { DIFFICULTIES, MODES } from './constants.js';
import { fmtNumber, formatPercent, formatTime } from './format.js';
import { encodeSeedCode } from './rng.js';

export function shortTime(ms) {
  return ms > 0 ? formatTime(ms, ms < 60000 ? 'centis' : 'clock') : '-';
}

export function boardLabel(key) {
  if (!key) return 'Unknown';
  if (key === 'daily') return 'Daily';
  if (key.indexOf('custom:') === 0) {
    const p = key.slice(7).split('x');
    return 'Custom ' + p[0] + 'x' + p[1] + ' / ' + p[2];
  }
  return DIFFICULTIES[key] ? DIFFICULTIES[key].label : key;
}

export function modeLabel(m) {
  return MODES[m] ? MODES[m].label : 'Classic';
}

export function cfgTitle(c) {
  return c.daily ? 'Daily challenge' : boardLabel(c.boardKey || c.difficulty);
}

export function resultText(e) {
  const lines = ['Mines - ' + (e.won ? 'Cleared' : 'Lost') + ' ' + boardLabel(e.boardKey)];
  if (e.daily) lines.push('Daily ' + e.daily);
  lines.push('Time ' + shortTime(e.time) + ' | Score ' + fmtNumber(e.score));
  lines.push('3BV ' + e.bv + ' | Accuracy ' + formatPercent(e.accuracy));
  lines.push('Seed ' + encodeSeedCode(e));
  return lines.join('\n');
}

export async function copyText(text) {
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch (e) {}
  try {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(ta);
    return ok;
  } catch (e) {
    return false;
  }
}

export function downloadText(name, text, mime) {
  const blob = new Blob([text], { type: mime || 'text/plain' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

export function readFileText(file) {
  return new Promise((res, rej) => {
    const r = new FileReader();
    r.onload = () => res(String(r.result || ''));
    r.onerror = () => rej(new Error('Could not read the file.'));
    r.readAsText(file);
  });
}
