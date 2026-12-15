export const HIDDEN = 0;
export const REVEALED = 1;
export const FLAG = 2;
export const QUESTION = 3;
export const MINE_SHOWN = 4;
export const WRONG_FLAG = 5;

const cache = new Map();

export function neighborTable(rows, cols) {
  const key = rows * 256 + cols;
  const hit = cache.get(key);
  if (hit) return hit;
  const table = new Array(rows * cols);
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const list = [];
      for (let dr = -1; dr <= 1; dr++) {
        for (let dc = -1; dc <= 1; dc++) {
          if (!dr && !dc) continue;
          const rr = r + dr;
          const cc = c + dc;
          if (rr >= 0 && rr < rows && cc >= 0 && cc < cols) list.push(rr * cols + cc);
        }
      }
      table[r * cols + c] = Uint16Array.from(list);
    }
  }
  if (cache.size > 8) cache.clear();
  cache.set(key, table);
  return table;
}
