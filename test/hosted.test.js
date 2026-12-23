import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { everythingSheSays } from '../scripts/walk.js';
import { clipName } from '../public/shared/clipname.js';
import { lipCheck } from '../public/shared/lipcheck.js';

const at = (f) => new URL(`../public/clips/${f}`, import.meta.url);
test('every rehearsed clip has been recorded, with its mouth timing', async () => {
  const said = await everythingSheSays({ games: 400, seed: 99 }); // other games than the ones recorded from
  const names = new Set();
  for (const { text, rate } of said.values()) {
    const name = clipName(text, rate); names.add(name);
    assert.ok(existsSync(at(`${name}.json`)), `not recorded, run "npm run record": ${rate} ${text}`);
    const clip = JSON.parse(readFileSync(at(`${name}.json`)));
    assert.ok(clip.ms > 200 && clip.phones.length > 2, text);
    assert.ok(Math.abs(clip.ulaw.length * 0.75 / 16 - clip.ms) < 3, `length of ${text}`);
  }
  assert.equal(names.size, said.size, 'two clips share a name');
});
test('lookalikes still work from the word list alone', async () => {
  const list = JSON.parse(readFileSync(at('words.json')));
  const phonesOf = async (w) => list[w]?.split(' ') ?? [`?${w}`];
  const c = async (a, b) => (await lipCheck(a, b, phonesOf)).lookalikes;
  assert.deepEqual(await c('It leaves in fifteen minutes.', 'fifty'), [{ said: 'fifteen', read: 'fifty', kind: 'near' }]);
  assert.deepEqual(await c('Do you want that hot or cold?', 'do you want that hot or gold'), [{ said: 'cold', read: 'gold', kind: 'same' }]);
  assert.deepEqual(await c('Did you come by bus or by car?', 'did you come by bus or by train'), []);
  assert.deepEqual(await c('Your train is on platform four.', 'your train is on platform for'), []);
});
