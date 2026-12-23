import test from 'node:test';
import assert from 'node:assert/strict';
import { Session, askedFor, VOICE_STEPS } from '../public/shared/session.js';
import { RehearsedBrain } from '../public/shared/rehearsed.js';
import { SCENES } from '../public/shared/scenes.js';
import { lipCheck } from '../public/shared/lipcheck.js';

// A tiny pronouncing dictionary, so these tests run without the Windows voice.
const SOUNDS = { bat: 'b ae t', mat: 'm ae t', pat: 'p ae t', cat: 'k ae t', four: 'f ao r', for: 'f ao r', fifteen: 'f ih f t iy n', fifty: 'f ih f t iy', pass: 'p ae s', the: 'dh ax' };
const phonesOf = async (w) => (SOUNDS[w] ?? [...w].join(' ')).split(' ');
const make = (scene = 'cafe') => new Session({
  scene, brain: new RehearsedBrain(scene),
  speak: async (text, rate) => ({ wav: '', ms: 100, phones: [], rate }),
  lipCheck: (a, b) => lipCheck(a, b, phonesOf),
});

test('lookalikes: same mouth, near miss, homophones and real differences', async () => {
  const c = (a, b) => lipCheck(a, b, phonesOf);
  assert.deepEqual((await c('pass the bat', 'pass the mat')).lookalikes, [{ said: 'bat', read: 'mat', kind: 'same' }]);
  assert.deepEqual((await c('pass the bat', 'pass the cat')).lookalikes, []);
  assert.deepEqual((await c('it leaves in fifteen', 'fifty')).lookalikes, [{ said: 'fifteen', read: 'fifty', kind: 'near' }]);
  assert.deepEqual((await c('platform four', 'platform for')).lookalikes, []);
  assert.equal((await c('pass the bat', '')).similarity, 0);
});

test('requests for help are recognised, ordinary answers are not', () => {
  assert.equal(askedFor('Say that again?'), 'again');
  assert.equal(askedFor('Sorry?'), 'again');
  assert.equal(askedFor('Slower, please.'), 'slower');
  assert.equal(askedFor('Can you say it another way?'), 'another');
  assert.equal(askedFor('give me a hint'), 'word');
  assert.equal(askedFor("I don't know"), 'tell');
  for (const t of ['Cold please', 'A large one', 'What sizes have you got?', 'Take away', 'Two weeks, slowly getting worse']) assert.equal(askedFor(t), null, t);
});

test('every rehearsed line rejects a bluff and accepts being read back', async () => {
  for (const [id, scene] of Object.entries(SCENES)) {
    for (const l of scene.lines) {
      for (const bluff of ['yes', 'okay', 'no', 'sure']) assert.ok(!l.accept.test(bluff), `${id}: "${l.text}" accepts "${bluff}"`);
      assert.ok(l.text.toLowerCase().includes(l.keyword), `${id}: keyword "${l.keyword}" is not in "${l.text}"`);
    }
    const s = make(id); await s.open();
    for (const l of scene.lines) await s.turn(l.text);
    assert.equal(s.over, true); assert.equal(s.summary().first, 5);
  }
});

test('the voice fades to silence as lines are read, unless pinned', async () => {
  const s = make(); const levels = [(await s.open()).level];
  for (const a of ['hot', 'large', 'take away']) levels.push((await s.turn(a)).level);
  assert.deepEqual(levels, VOICE_STEPS);
  const p = make(); await p.open(); p.setVoice(0);
  assert.equal((await p.turn('hot')).level, 1);
});

test('a bluff is caught, then help is counted honestly', async () => {
  const s = make(); await s.open();
  const bluff = await s.turn('Yes.');
  assert.match(bluff.say.text, /polite nod/); assert.equal(bluff.done, 0);
  await s.help('tell');
  const after = await s.turn('hot');
  assert.equal(after.done, 1); assert.equal(s.results[0].how, 'told');
});

test('small talk is not a miss, and a model that never stops is still ended', async () => {
  const s = make(); const line = { text: 'red or blue', another: 'blue or red', keyword: 'red' };
  let verdict = 'chat';
  s.brain = { name: 'fake', open: async () => ({ say: 'hi', line, face: 'warm' }), reply: async () => ({ verdict, say: 'x', line, face: 'warm' }) };
  await s.open(); await s.turn('how old are you'); assert.equal(s.missed, false); assert.equal(s.line.tries, 0);
  verdict = 'yes'; let last; for (let i = 0; i < 5; i++) last = await s.turn('red');
  assert.equal(last.over, true); assert.equal(last.line, null); assert.equal(last.summary.first, 5);
});
