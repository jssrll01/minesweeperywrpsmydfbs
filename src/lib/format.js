let NF = null;
try { NF = new Intl.NumberFormat('en-u-nu-latn'); } catch (e) { NF = null; }

export function fmtNumber(n) {
  const v = Number.isFinite(n) ? Math.round(n) : 0;
  return NF ? NF.format(v) : String(v);
}

export function formatTime(ms, mode = 'clock') {
  const v = Math.max(0, Math.floor(ms || 0));
  const total = Math.floor(v / 1000);
  const cs = Math.floor((v % 1000) / 10);
  if (mode === 'seconds') return String(total);
  if (mode === 'centis') return total + '.' + String(cs).padStart(2, '0');
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  if (h > 0) return h + ':' + String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0');
  return m + ':' + String(s).padStart(2, '0');
}

export function formatDuration(ms) {
  const total = Math.max(0, Math.round((ms || 0) / 1000));
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  if (h > 0) return h + 'h ' + m + 'm';
  if (m > 0) return m + 'm ' + s + 's';
  return s + 's';
}

export function formatPercent(v, digits = 0) {
  const n = Number.isFinite(v) ? v : 0;
  return (n * 100).toFixed(digits) + '%';
}

export function dateKey(d = new Date()) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return y + '-' + m + '-' + day;
}

export function parseDateKey(key) {
  const p = String(key).split('-').map(Number);
  return new Date(p[0], (p[1] || 1) - 1, p[2] || 1);
}

export function addDays(key, n) {
  const d = parseDateKey(key);
  d.setDate(d.getDate() + n);
  return dateKey(d);
}

export function formatDate(ts) {
  try {
    return new Date(ts).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
  } catch (e) { return ''; }
}

export function formatDateTime(ts) {
  try {
    return new Date(ts).toLocaleString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
  } catch (e) { return ''; }
}

export function formatDay(key) {
  try {
    return parseDateKey(key).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' });
  } catch (e) { return key; }
}
