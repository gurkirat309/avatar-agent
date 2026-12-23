// Nell without a server: her rehearsed scenes, from clips recorded ahead of time by scripts/record.js.
import { Session } from './shared/session.js';
import { RehearsedBrain } from './shared/rehearsed.js';
import { SCENES } from './shared/scenes.js';
import { lipCheck } from './shared/lipcheck.js';
import { clipName } from './shared/clipname.js';

export const about = { live: false, scenes: Object.entries(SCENES).map(([id, { title, blurb }]) => ({ id, title, blurb })) };
let session = null, words = null;

async function load(url) {
  const res = await fetch(url).catch(() => null);
  if (!res?.ok) throw new Error('The connection dropped. Try that again.');
  return res.json();
}
const speak = (text, rate) => load(`clips/${clipName(text, rate)}.json`);
/** Only words that could be mistaken for one of her words are listed; anything else counts as nothing alike. */
const phonesOf = async (word) => { words ??= await load('clips/words.json'); return Object.hasOwn(words, word) ? words[word].split(' ') : [`?${word}`]; };

export async function post(path, data) {
  if (path === 'start') {
    session = new Session({ scene: data.scene, brain: new RehearsedBrain(data.scene), speak, lipCheck: (a, b) => lipCheck(a, b, phonesOf) });
    return { id: session.id, brain: 'rehearsed', title: SCENES[data.scene].title, ...await session.open() };
  }
  if (!session || session.id !== data.id) throw new Error('That scene has ended. Pick one to start again.');
  if (path === 'turn') return session.turn(data.text.slice(0, 300));
  if (path === 'help') return session.help(data.kind);
  if (path === 'voice') { session.setVoice(data.step); return {}; }
  if (path === 'save') {
    const file = `nell-${new Date().toISOString().slice(0, 16).replace(/[:T]/g, '-')}.json`;
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([JSON.stringify(session.record({ tester: data.name, note: data.note }), null, 2)], { type: 'application/json' }));
    a.download = file; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    return { file };
  }
  throw new Error('Not available here.');
}
