import { REVEALED, FLAG, neighborTable } from './grid.js';

export function deduce(rows, cols, counts, revealed, mineK) {
  const nb = neighborTable(rows, cols);
  const size = rows * cols;
  const safeSet = new Set();
  const mineSet = new Set();
  const cons = [];
  const byCell = new Map();

  for (let i = 0; i < size; i++) {
    if (!revealed[i] || counts[i] === 0) continue;
    const cells = [];
    let known = 0;
    const l = nb[i];
    for (let k = 0; k < l.length; k++) {
      const n = l[k];
      if (mineK[n]) known++;
      else if (!revealed[n]) cells.push(n);
    }
    if (!cells.length) continue;
    const rem = counts[i] - known;
    if (rem === 0) { cells.forEach((c) => safeSet.add(c)); continue; }
    if (rem === cells.length) { cells.forEach((c) => mineSet.add(c)); continue; }
    const idx = cons.length;
    cons.push({ cells, rem });
    for (const c of cells) {
      let list = byCell.get(c);
      if (!list) { list = []; byCell.set(c, list); }
      list.push(idx);
    }
  }
  if (safeSet.size || mineSet.size) return { safe: [...safeSet], mineList: [...mineSet] };

  for (let a = 0; a < cons.length; a++) {
    const A = cons[a];
    const aset = new Set(A.cells);
    const seen = new Set();
    for (const c of A.cells) {
      for (const b of byCell.get(c)) {
        if (b === a || seen.has(b)) continue;
        seen.add(b);
        const B = cons[b];
        if (B.cells.length <= A.cells.length) continue;
        const bset = new Set(B.cells);
        let sub = true;
        for (const x of A.cells) { if (!bset.has(x)) { sub = false; break; } }
        if (!sub) continue;
        const diff = B.cells.filter((x) => !aset.has(x));
        const diffRem = B.rem - A.rem;
        if (diffRem === 0) diff.forEach((x) => safeSet.add(x));
        else if (diffRem === diff.length) diff.forEach((x) => mineSet.add(x));
      }
    }
  }
  return { safe: [...safeSet], mineList: [...mineSet] };
}

export function isSolvable(b, start) {
  const { rows, cols, size, counts, mines } = b;
  const nb = neighborTable(rows, cols);
  const revealed = new Uint8Array(size);
  const mineK = new Uint8Array(size);
  const safeTotal = size - b.mineCount;
  let revCount = 0;

  const open = (s) => {
    if (revealed[s] || mines[s]) return;
    const q = [s];
    revealed[s] = 1;
    revCount++;
    while (q.length) {
      const c = q.pop();
      if (counts[c] !== 0) continue;
      const l = nb[c];
      for (let k = 0; k < l.length; k++) {
        const n = l[k];
        if (!revealed[n] && !mines[n]) { revealed[n] = 1; revCount++; q.push(n); }
      }
    }
  };

  open(start);
  for (let guard = 0; guard < size * 2; guard++) {
    if (revCount === safeTotal) return true;
    const d = deduce(rows, cols, counts, revealed, mineK);
    if (!d.safe.length && !d.mineList.length) break;
    d.mineList.forEach((m) => { mineK[m] = 1; });
    d.safe.forEach((s) => open(s));
  }
  return revCount === safeTotal;
}

export function findHint(b) {
  const { rows, cols, size, counts, mines, state } = b;
  const revealed = new Uint8Array(size);
  for (let i = 0; i < size; i++) if (state[i] === REVEALED) revealed[i] = 1;
  const d = deduce(rows, cols, counts, revealed, new Uint8Array(size));
  const safe = d.safe.find((i) => !mines[i]);
  if (safe !== undefined) return { index: safe, type: 'safe' };
  const m = d.mineList.find((i) => mines[i] && state[i] !== FLAG);
  if (m !== undefined) return { index: m, type: 'mine' };
  const nb = neighborTable(rows, cols);
  let any = -1;
  for (let i = 0; i < size; i++) {
    if (mines[i] || revealed[i] || state[i] === FLAG) continue;
    if (any < 0) any = i;
    const l = nb[i];
    for (let k = 0; k < l.length; k++) if (revealed[l[k]]) return { index: i, type: 'safe' };
  }
  return any >= 0 ? { index: any, type: 'safe' } : null;
}
