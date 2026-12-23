// Records every rehearsed clip into public/clips, for the hosted version. Run on Windows after changing a scene:
//   npm run record
import { mkdir, readdir, rm, writeFile } from 'node:fs/promises';
import { dictionary } from 'cmu-pronouncing-dictionary';
import { everythingSheSays } from './walk.js';
import { speak, phonesOf, stop } from '../speech/index.js';
import { SCENES } from '../public/shared/scenes.js';
import { words, edits } from '../public/shared/lipcheck.js';
import { lookOf } from '../public/shared/phones.js';
import { clipName } from '../public/shared/clipname.js';

const OUT = new URL('../public/clips/', import.meta.url);
await mkdir(OUT, { recursive: true });
for (const f of await readdir(OUT)) if (f.endsWith('.json')) await rm(new URL(f, OUT));

function muLaw(sample) {
  const sign = sample < 0 ? 128 : 0, x = Math.min(32635, Math.abs(sample)) + 132;
  const exp = 31 - Math.clz32(x) - 7;
  return ~(sign | exp << 4 | x >> exp + 3 & 15) & 255;
}
let bytes = 0;
const clips = [...(await everythingSheSays()).values()];
for (const { text, rate } of clips) {
  const { wav, ms, phones } = await speak(text, rate);
  const pcm = Buffer.from(wav, 'base64').subarray(44), out = Buffer.alloc(pcm.length >> 1);
  for (let i = 0; i < out.length; i++) out[i] = muLaw(pcm.readInt16LE(i * 2));
  const file = JSON.stringify({ ms, phones, ulaw: out.toString('base64') });
  bytes += file.length;
  await writeFile(new URL(`${clipName(text, rate)}.json`, OUT), file);
}

// Her own words as the voice says them, plus every dictionary word close enough to be mistaken for one.
const mine = new Map();
for (const s of Object.values(SCENES)) for (const l of s.lines) for (const w of words(`${l.text} ${l.another}`)) if (!mine.has(w)) mine.set(w, await phonesOf(w));
stop();
const looks = [...mine.values()].map((p) => p.map(lookOf));
const list = Object.fromEntries([...mine].map(([w, p]) => [w, p.join(' ')]));
for (const [word, sound] of Object.entries(dictionary)) {
  if (mine.has(word) || !/^[a-z']+$/.test(word)) continue;
  const phones = sound.toLowerCase().split(' ').map((p) => p === 'hh' ? 'h' : p === 'ah0' ? 'ax' : p.replace(/\d/, ''));
  const look = phones.map(lookOf);
  if (looks.some((l) => Math.abs(l.length - look.length) < 2 && edits(l, look) <= (l.length >= 4 ? 1 : 0))) list[word] = phones.join(' ');
}
await writeFile(new URL('words.json', OUT), JSON.stringify(list));
console.log(`${clips.length} clips, ${(bytes / 1e6).toFixed(1)} MB, ${Object.keys(list).length} words`);
