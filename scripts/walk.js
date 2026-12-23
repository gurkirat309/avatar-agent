// Finds everything Nell can say in her rehearsed scenes by playing them, badly and well, many times.
import { Session } from '../public/shared/session.js';
import { RehearsedBrain } from '../public/shared/rehearsed.js';
import { SCENES } from '../public/shared/scenes.js';

function dice(seed) { let s = seed; return (n) => { s = Math.imul(s ^ (s >>> 15), 2246822519) + 0x6D2B79F5 | 0; return ((s ^ (s >>> 13)) >>> 0) % n; }; }

/** Returns a Map of "rate|text" -> { text, rate } for every clip asked for in `games` plays of each scene. */
export async function everythingSheSays({ games = 1500, seed = 1 } = {}) {
  const said = new Map(), pick = dice(seed);
  const speak = async (text, rate) => { said.set(`${rate}|${text}`, { text, rate }); return { ms: 0, phones: [] }; };
  const checks = [{ similarity: 0, lookalikes: [] }, { similarity: 0.6, lookalikes: [] }, { similarity: 0.2, lookalikes: [{ said: 'a', read: 'b', kind: 'same' }] }];
  for (const scene of Object.keys(SCENES)) for (let g = 0; g < games; g++) {
    const s = new Session({ scene, brain: new RehearsedBrain(scene), speak, lipCheck: async () => checks[pick(3)] });
    await s.open();
    for (let i = 0; i < 40 && !s.over; i++) {
      const move = pick(9);
      if (move < 4) await s.help(['slower', 'another', 'word', 'tell'][move]);
      else if (move === 4) await s.help('again');
      else if (move === 5) await s.turn('yes');
      else if (move === 6) await s.turn('qqq');
      else { s.lipCheck = async () => ({ similarity: 1, lookalikes: [] }); await s.turn('zzz'); s.lipCheck = async () => checks[pick(3)]; }
    }
    if (s.over) { await s.help('again'); await s.turn('hello'); }
  }
  return said;
}
