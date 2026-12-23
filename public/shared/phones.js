// SAPI US-English phone ids, and how each one looks on the lips.
const NAMES = ['', '-', '!', '&', ',', '.', '?', 'sil', '1', '2', 'aa', 'ae', 'ah', 'ao', 'aw', 'ax', 'ay', 'b',
  'ch', 'd', 'dh', 'eh', 'er', 'ey', 'f', 'g', 'h', 'ih', 'iy', 'jh', 'k', 'l', 'm', 'n', 'ng', 'ow', 'oy', 'p',
  'r', 's', 'sh', 't', 'th', 'uh', 'uw', 'v', 'w', 'y', 'z', 'zh'];
export const phoneName = (id) => NAMES[id] ?? 'sil';

// Sounds in one group make the same mouth, so nobody can tell them apart by eye alone.
// Deliberately conservative: vowels are only merged when they really are near-identical.
const GROUPS = {
  'p b m': ['p', 'b', 'm'], 'f v': ['f', 'v'], 'th': ['th', 'dh'], 't d n': ['t', 'd', 'n'], 's z': ['s', 'z'],
  'sh ch j': ['sh', 'zh', 'ch', 'jh'], 'k g ng': ['k', 'g', 'ng'],
  'ee i': ['iy', 'ih'], 'oo': ['uw', 'uh'], 'uh': ['ah', 'ax'], 'ah aw': ['aa', 'ao'],
};
const LOOK = new Map(Object.entries(GROUPS).flatMap(([g, list]) => list.map((p) => [p, g])));
export const lookOf = (name) => LOOK.get(name) ?? name;
