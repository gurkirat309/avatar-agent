import { spawn } from 'node:child_process';
import { createInterface } from 'node:readline';
import { fileURLToPath } from 'node:url';
import { phoneName } from '../public/shared/phones.js';

const SCRIPT = fileURLToPath(new URL('./speak.ps1', import.meta.url));
const CACHE_MAX = 400;

let worker = null;
let nextId = 1;
const waiting = new Map();
const cache = new Map();

function start() {
  const proc = spawn('powershell', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', SCRIPT], { windowsHide: true });
  let ready;
  const w = { proc, voice: null, ready: new Promise((ok, fail) => { ready = { ok, fail }; }) };
  w.ready.catch(() => {});
  let stderr = '';
  proc.stderr.on('data', (d) => { stderr = (stderr + d).slice(-2000); });
  proc.stdin.on('error', () => {});
  createInterface({ input: proc.stdout }).on('line', (line) => {
    let msg;
    try { msg = JSON.parse(line); } catch { return; }
    if (msg.ready) { w.voice = msg.voice; return ready.ok(); }
    const job = waiting.get(msg.id);
    if (!job) return;
    waiting.delete(msg.id);
    msg.error ? job.fail(new Error(msg.error)) : job.ok(msg);
  });
  const down = (why) => {
    if (worker === w) worker = null;
    const err = new Error(`The speech engine stopped: ${why}`);
    ready.fail(err);
    for (const [id, job] of waiting) if (job.w === w) { waiting.delete(id); job.fail(err); }
  };
  proc.on('error', (e) => down(e.message));
  proc.on('exit', (code) => down(stderr.trim() || `exit code ${code}`));
  return w;
}

/** Speak `text`. Returns { wav (base64), ms, phones: [{ t, d, p }] } with p as a phone name. */
export async function speak(text, rate = 0) {
  const key = `${rate}|${text}`;
  if (cache.has(key)) return cache.get(key);
  worker ??= start();
  const w = worker;
  await w.ready;
  const id = nextId++;
  const raw = await new Promise((ok, fail) => {
    const timer = setTimeout(() => { waiting.delete(id); fail(new Error('The speech engine took too long.')); }, 15000);
    const done = (f) => (v) => { clearTimeout(timer); f(v); };
    waiting.set(id, { ok: done(ok), fail: done(fail), w });
    w.proc.stdin.write(JSON.stringify({ id, text, rate }) + '\n');
  });
  const clip = { wav: raw.wav, ms: raw.ms, phones: raw.phones.map(({ t, d, p }) => ({ t, d, p: phoneName(p) })) };
  cache.set(key, clip);
  if (cache.size > CACHE_MAX) cache.delete(cache.keys().next().value);
  return clip;
}

/** Just the sounds in one word, used to work out what it looks like. */
export async function phonesOf(word) {
  return (await speak(word, 0)).phones.map((x) => x.p).filter((p) => /^[a-z]+$/.test(p) && p !== 'sil');
}

export async function warmUp() { await speak('Hello.', 0); return worker?.voice; }
export function stop() { worker?.proc.kill(); worker = null; }
