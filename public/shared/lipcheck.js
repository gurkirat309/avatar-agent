// Compares what someone thinks they saw with what was actually mouthed.
import { lookOf } from './phones.js';

export const words = (s) => s.toLowerCase().replace(/[’]/g, "'").match(/[a-z0-9']+/g) ?? [];

export function edits(a, b) {
  let row = b.map((_, i) => i + 1);
  a.forEach((x, i) => {
    let diag = i, left = i + 1;
    row = row.map((up, j) => {
      const v = Math.min(up + 1, left + 1, diag + (x === b[j] ? 0 : 1));
      diag = up; left = v;
      return v;
    });
  });
  return b.length ? row.at(-1) : a.length;
}

/** 0 = same word or same on the lips, 1 = nothing alike. */
function distance(a, b) {
  if (a.word === b.word) return 0;
  return edits(a.look, b.look) / Math.max(a.look.length, b.look.length, 1);
}

function pairKind(a, b) {
  if (a.word === b.word) return null;
  const n = edits(a.look, b.look);
  if (n === 0) return a.phones.join() === b.phones.join() ? null : 'same'; // "for" / "four" are not a misread
  return n === 1 && Math.min(a.look.length, b.look.length) >= 5 ? 'near' : null;
}

/**
 * similarity: 0..1, how much of the line the guess covers in order.
 * lookalikes: [{ said, read, kind }] words that differ but look the same (or nearly) on the lips.
 */
export async function lipCheck(line, guess, phonesOf) {
  const load = async (list) => {
    const out = [];
    for (const word of list) { const phones = await phonesOf(word); out.push({ word, phones, look: phones.map(lookOf) }); }
    return out;
  };
  const L = await load(words(line).slice(0, 24));
  const G = await load(words(guess).slice(0, 24));
  if (!L.length || !G.length) return { similarity: 0, lookalikes: [] };

  // Word-level alignment, so an extra or missing word does not throw everything after it off.
  const cost = Array.from({ length: L.length + 1 }, (_, i) => Array.from({ length: G.length + 1 }, (_, j) => (i && j ? 0 : i + j)));
  for (let i = 1; i <= L.length; i++) for (let j = 1; j <= G.length; j++) {
    cost[i][j] = Math.min(cost[i - 1][j] + 1, cost[i][j - 1] + 1, cost[i - 1][j - 1] + distance(L[i - 1], G[j - 1]));
  }
  const similarity = Math.max(0, 1 - cost[L.length][G.length] / Math.max(L.length, G.length));

  const found = [];
  const add = (l, g) => { const kind = pairKind(l, g); if (kind) found.push({ said: l.word, read: g.word, kind }); };
  if (similarity >= 0.45) {
    for (let i = L.length, j = G.length; i && j;) {
      if (cost[i][j] === cost[i - 1][j - 1] + distance(L[i - 1], G[j - 1])) add(L[--i], G[--j]);
      else if (cost[i][j] === cost[i - 1][j] + 1) i--; else j--;
    }
    found.reverse();
  } else if (G.length <= 3) {
    // A short answer ("fifty") rather than a read-back: look for the word it was mistaken for.
    const inLine = new Set(L.map((x) => x.word));
    for (const g of G) if (!inLine.has(g.word) && g.look.length >= 3) for (const l of L) add(l, g);
  }
  return { similarity, lookalikes: found };
}
