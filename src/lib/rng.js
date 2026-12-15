import { LIMITS } from './constants.js';

function xmur3(str) {
  let h = 1779033703 ^ str.length;
  for (let i = 0; i < str.length; i++) {
    h = Math.imul(h ^ str.charCodeAt(i), 3432918353);
    h = (h << 13) | (h >>> 19);
  }
  return function () {
    h = Math.imul(h ^ (h >>> 16), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    h ^= h >>> 16;
    return h >>> 0;
  };
}

export function makeRng(seed) {
  const next = xmur3(String(seed));
  let a = next();
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const ALPHABET = '0123456789ABCDEFGHJKMNPQRSTVWXYZ';

export function randomSeed(len = 7) {
  const buf = new Uint8Array(len);
  try {
    crypto.getRandomValues(buf);
  } catch (e) {
    for (let i = 0; i < len; i++) buf[i] = Math.floor(Math.random() * 256);
  }
  let out = '';
  for (let i = 0; i < len; i++) out += ALPHABET[buf[i] % 32];
  return out;
}

export function encodeSeedCode({ rows, cols, mines, seed }) {
  return rows + 'x' + cols + 'x' + mines + '-' + seed;
}

export function decodeSeedCode(code) {
  const m = /^(\d{1,2})x(\d{1,2})x(\d{1,4})-([0-9A-Za-z_-]{1,24})$/.exec(String(code || '').trim());
  if (!m) return null;
  const rows = Number(m[1]);
  const cols = Number(m[2]);
  const mines = Number(m[3]);
  if (rows < LIMITS.minRows || rows > LIMITS.maxRows || cols < LIMITS.minCols || cols > LIMITS.maxCols) return null;
  if (mines < 1 || mines > rows * cols - 9) return null;
  return { rows, cols, mines, seed: m[4].toUpperCase() };
}
