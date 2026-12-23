import test from 'node:test';
import assert from 'node:assert/strict';
import { buildTrack, sample, SHAPES } from '../public/mouth.js';

const phones = (list) => { let t = 0; return list.map(([p, d]) => { const x = { p, d, t }; t += d; return x; }); };
const at = (track, ph) => sample(track, ph.t + ph.d / 2 - 35);

test('lips always meet on p, b and m, even in fast speech', () => {
  for (const d of [30, 60, 120]) for (const p of ['p', 'b', 'm']) {
    const ph = phones([['aa', 90], [p, d], ['aa', 90]]); const m = at(buildTrack(ph, 400), ph[1]);
    assert.ok(m.press > 0.95 && m.open < 0.05, `${p} at ${d}ms: ${JSON.stringify(m)}`);
  }
});
test('the lip reaches the teeth on f and v, the tongue shows on th', () => {
  const f = phones([['ae', 90], ['f', 50], ['iy', 90]]); assert.ok(at(buildTrack(f, 400), f[1]).tuck > 0.95);
  const h = phones([['ae', 90], ['th', 50], ['iy', 90]]); assert.ok(at(buildTrack(h, 400), h[1]).tongue > 0.95);
});
test('neighbours colour each other: the t in "too" is rounder than the t in "tea"', () => {
  const a = phones([['t', 70], ['uw', 160]]), b = phones([['t', 70], ['iy', 160]]);
  assert.ok(at(buildTrack(a, 300), a[0]).round > at(buildTrack(b, 300), b[0]).round + 0.15);
});
test('open vowels open and rounded ones round', () => {
  const ph = phones([['h', 60], ['aa', 180], ['t', 60]]); assert.ok(at(buildTrack(ph, 400), ph[1]).open > 0.75);
  const w = phones([['b', 60], ['uw', 200], ['t', 60]]); assert.ok(at(buildTrack(w, 400), w[1]).round > 0.75);
});
test('all shapes used on the mouth chart are distinct', () => {
  const seen = new Set(Object.values(SHAPES).map((s) => JSON.stringify(s))); assert.equal(seen.size, Object.keys(SHAPES).length);
});
