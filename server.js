import http from 'node:http';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { extname, join, normalize, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { Session } from './public/shared/session.js';
import { SCENES } from './public/shared/scenes.js';
import { RehearsedBrain } from './public/shared/rehearsed.js';
import { GroqBrain, hasKey, hear, check } from './brain/groq.js';
import { speak, phonesOf, warmUp, stop } from './speech/index.js';
import { lipCheck } from './public/shared/lipcheck.js';

const ROOT = fileURLToPath(new URL('.', import.meta.url));
const PUBLIC = join(ROOT, 'public');
const PORT = Number(process.env.PORT) || 4173;
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.svg': 'image/svg+xml' };
const sessions = new Map();
let live = false;

const fail = (status, message) => Object.assign(new Error(message), { status, plain: true });
async function body(req, limit) {
  const parts = []; let size = 0;
  for await (const p of req) { size += p.length; if (size > limit) throw fail(413, 'That was too long.'); parts.push(p); }
  return Buffer.concat(parts);
}
async function json(req) { try { return JSON.parse(await body(req, 20000)); } catch (e) { throw e.plain ? e : fail(400, 'Bad request.'); } }
function find(id) { const s = sessions.get(id); if (!s) throw fail(404, 'That scene has ended. Pick one to start again.'); return s; }
async function oneAtATime(s, work) {
  if (s.busy) throw fail(409, 'One moment, she is still answering.');
  s.busy = true;
  try { return await work(); } finally { s.busy = false; }
}

const api = {
  'GET /api/about': async () => ({ live, scenes: Object.entries(SCENES).map(([id, { title, blurb }]) => ({ id, title, blurb })) }),
  'POST /api/start': async (req) => {
    const { scene } = await json(req);
    if (!Object.hasOwn(SCENES, scene)) throw fail(400, 'No such scene.');
    const make = (Brain) => new Session({ scene, brain: new Brain(scene), speak, lipCheck: (a, b) => lipCheck(a, b, phonesOf) });
    let s = make(live ? GroqBrain : RehearsedBrain), first;
    try { first = await s.open(); } catch (e) {
      if (!live) throw e;
      console.error('Live brain failed to open, using rehearsed scenes:', e.message);
      s = make(RehearsedBrain); first = await s.open();
    }
    sessions.set(s.id, s);
    if (sessions.size > 50) sessions.delete(sessions.keys().next().value);
    return { id: s.id, brain: s.brain.name, title: SCENES[scene].title, ...first };
  },
  'POST /api/turn': async (req) => {
    const { id, text } = await json(req);
    const said = String(text ?? '').trim().slice(0, 300);
    if (!said) throw fail(400, 'Nothing heard.');
    const s = find(id);
    return oneAtATime(s, () => s.turn(said));
  },
  'POST /api/help': async (req) => {
    const { id, kind } = await json(req);
    if (!['again', 'slower', 'another', 'word', 'tell'].includes(kind)) throw fail(400, 'No such help.');
    const s = find(id);
    return oneAtATime(s, () => s.help(kind));
  },
  'POST /api/voice': async (req) => {
    const { id, step } = await json(req);
    const s = find(id); s.setVoice(Number.isInteger(step) ? step : null);
    return { voice: s.voice, pinned: s.pinned };
  },
  'POST /api/hear': async (req) => {
    if (!live) throw fail(503, 'No speech key is set up.');
    const type = String(req.headers['content-type'] ?? 'audio/webm');
    return { text: await hear(await body(req, 5_000_000), type) };
  },
  'POST /api/save': async (req) => {
    const { id, name, note } = await json(req);
    const s = find(id);
    await mkdir(join(ROOT, 'sessions'), { recursive: true });
    const file = `${new Date().toISOString().replace(/[:.]/g, '-')}.json`;
    const record = s.record({ tester: String(name ?? '').slice(0, 80), note: String(note ?? '').slice(0, 2000) });
    await writeFile(join(ROOT, 'sessions', file), JSON.stringify(record, null, 2));
    return { file: `sessions/${file}` };
  },
  'POST /api/clip': async (req) => {
    const { text } = await json(req);
    return speak(String(text ?? '').slice(0, 60) || 'Hello', -5);
  },
};

const server = http.createServer(async (req, res) => {
  const send = (status, data) => { res.writeHead(status, { 'content-type': 'application/json' }); res.end(JSON.stringify(data)); };
  try {
    const { pathname } = new URL(req.url, 'http://localhost');
    const route = api[`${req.method} ${pathname}`];
    if (route) {
      // Only this app's own page may call the API; another site open in the browser may not.
      if (req.headers.origin && new URL(req.headers.origin).host !== req.headers.host) throw fail(403, 'Not from here.');
      return send(200, await route(req));
    }
    if (req.method !== 'GET') throw fail(404, 'Not found.');
    const file = normalize(join(PUBLIC, pathname === '/' ? 'index.html' : decodeURIComponent(pathname)));
    if (!file.startsWith(PUBLIC + sep)) throw fail(404, 'Not found.');
    const data = await readFile(file).catch(() => { throw fail(404, 'Not found.'); });
    res.writeHead(200, { 'content-type': TYPES[extname(file)] ?? 'application/octet-stream', 'cache-control': 'no-cache' });
    res.end(data);
  } catch (e) {
    if (!e.plain) console.error(e.message);
    send(e.status && e.plain ? e.status : 502, { error: e.plain ? e.message : 'I lost my place for a second. Say that again?' });
  }
});

const voice = await warmUp();
if (hasKey()) {
  try { await check(); live = true; } catch (e) { console.error(`Groq is not answering (${e.message}). Using rehearsed scenes.`); }
}
server.listen(PORT, '127.0.0.1', () => {
  console.log(`Nell is ready: http://localhost:${PORT}`);
  console.log(`Voice: ${voice}. Brain: ${live ? 'live, through Groq' : 'rehearsed scenes (add GROQ_API_KEY to .env for live conversation)'}`);
});
process.on('exit', stop);
for (const sig of ['SIGINT', 'SIGTERM']) process.on(sig, () => process.exit(0));
