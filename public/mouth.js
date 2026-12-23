// Turns timed sounds into mouth movement.
//   open  jaw and lips apart     wide  corners pulled out    round  lips pushed forward
//   press lips shut together     tuck  lower lip under upper teeth
//   tongue between the teeth     tip   tongue raised behind the upper teeth    teeth  teeth close together
export const KEYS = ['open', 'wide', 'round', 'press', 'tuck', 'tongue', 'tip', 'teeth'];
const shape = (o = {}) => Object.fromEntries(KEYS.map((k) => [k, o[k] ?? 0]));

const S = {
  rest: shape({ press: 0.25 }),
  // consonants
  pbm: shape({ press: 1 }),
  fv: shape({ open: 0.14, tuck: 1, teeth: 0.4 }),
  th: shape({ open: 0.24, tongue: 1, wide: 0.1 }),
  tdn: shape({ open: 0.2, teeth: 0.75, tip: 0.5, wide: 0.15 }),
  l: shape({ open: 0.36, tip: 1, wide: 0.1 }),
  sz: shape({ open: 0.15, teeth: 1, wide: 0.4 }),
  sh: shape({ open: 0.2, teeth: 0.9, round: 0.72 }),
  kg: shape({ open: 0.26 }),
  h: shape({ open: 0.3 }),
  r: shape({ open: 0.2, round: 0.55, teeth: 0.3 }),
  w: shape({ open: 0.1, round: 1 }),
  y: shape({ open: 0.18, wide: 0.6, teeth: 0.4 }),
  // vowels
  iy: shape({ open: 0.2, wide: 1, teeth: 0.55 }),
  ih: shape({ open: 0.3, wide: 0.55, teeth: 0.2 }),
  eh: shape({ open: 0.5, wide: 0.45 }),
  ae: shape({ open: 0.74, wide: 0.6 }),
  aa: shape({ open: 1, wide: 0.05 }),
  ah: shape({ open: 0.55, wide: 0.1 }),
  ax: shape({ open: 0.32 }),
  ao: shape({ open: 0.72, round: 0.6 }),
  er: shape({ open: 0.28, round: 0.42 }),
  uh: shape({ open: 0.3, round: 0.6 }),
  uw: shape({ open: 0.16, round: 1 }),
  o: shape({ open: 0.5, round: 0.78 }),
};
export const SHAPES = S;

// Each sound: one or two target shapes, and how strongly it insists on them.
const c = (s, pull = 1) => [[s, 1, pull]];
const glide = (a, b) => [[a, 0.55, 1], [b, 0.45, 1]];
const SOUND = {
  sil: c('rest', 0.8), p: c('pbm', 3), b: c('pbm', 3), m: c('pbm', 3), f: c('fv', 3), v: c('fv', 3),
  th: c('th', 2), dh: c('th', 1.6), t: c('tdn', 0.7), d: c('tdn', 0.7), n: c('tdn', 0.7), l: c('l', 1.1),
  s: c('sz', 1.1), z: c('sz', 1.1), sh: c('sh', 1.8), zh: c('sh', 1.8), ch: c('sh', 1.8), jh: c('sh', 1.8),
  k: c('kg', 0.35), g: c('kg', 0.35), ng: c('kg', 0.35), h: c('h', 0.2), r: c('r', 1), w: c('w', 2.2), y: c('y', 1),
  iy: c('iy'), ih: c('ih'), eh: c('eh'), ae: c('ae', 1.2), aa: c('aa', 1.2), ah: c('ah'), ax: c('ax', 0.6), ao: c('ao', 1.2),
  er: c('er'), uh: c('uh'), uw: c('uw', 1.4),
  ey: glide('eh', 'iy'), ay: glide('aa', 'iy'), oy: glide('ao', 'iy'), aw: glide('aa', 'uw'), ow: glide('o', 'uw'),
};

export const STEP = 10; // ms per frame of the track
const REACH = 30;       // ms over which neighbouring sounds bleed into each other
const LEAD = 35;        // lips move a little before the sound, as they do in life

/**
 * phones: [{ t, d, p }] in ms. Returns frames of mouth values, STEP ms apart.
 * Neighbours blend (so "too" and "tea" start with different t's), but lips that must
 * touch always touch: a p, b or m that never closes would be a lie to a lip-reader.
 */
export function buildTrack(phones, ms) {
  const parts = [];
  for (const { t, d, p } of phones) {
    let at = t - LEAD;
    for (const [s, share, pull] of SOUND[p] ?? SOUND.sil) {
      parts.push({ from: at, to: at + d * share, s: S[s], pull, name: s });
      at += d * share;
    }
  }
  const frames = [];
  for (let time = 0; time <= ms + 200; time += STEP) {
    const sum = shape(); let weight = 1e-6;
    for (const q of parts) {
      const away = time < q.from ? q.from - time : time > q.to ? time - q.to : 0;
      if (away > REACH * 5) continue;
      const w = q.pull * Math.exp(-away / REACH);
      weight += w;
      for (const k of KEYS) sum[k] += w * q.s[k];
    }
    for (const k of KEYS) sum[k] /= weight;
    for (const q of parts) {
      if (q.name !== 'pbm' && q.name !== 'fv' && q.name !== 'th') continue;
      const mid = (q.from + q.to) / 2, hold = Math.max(18, (q.to - q.from) * 0.3), ramp = 42;
      const grip = Math.max(0, Math.min(1, 1 - (Math.abs(time - mid) - hold) / ramp));
      if (grip) for (const k of KEYS) if (k !== 'wide' && k !== 'round') sum[k] += (q.s[k] - sum[k]) * grip;
    }
    frames.push(sum);
  }
  return frames;
}

export function sample(track, ms) {
  const x = Math.max(0, Math.min(track.length - 1, ms / STEP));
  const i = Math.floor(x), f = x - i, a = track[i], b = track[Math.min(i + 1, track.length - 1)];
  return Object.fromEntries(KEYS.map((k) => [k, a[k] + (b[k] - a[k]) * f]));
}
