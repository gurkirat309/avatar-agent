import { Face } from './face.js';
import { Player } from './player.js';
import { Ears } from './ears.js';

// On this computer a small server runs Nell. On a public site there is none, and the page runs her itself.
const hosted = /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname) && !location.search.includes('hosted') ? null : await import('./hosted.js');

const $ = (id) => document.getElementById(id);
const face = new Face($('face'));
const player = new Player();
let about = { live: false, scenes: [] };
let id = null, last = null, busy = false, micOn = true, run = 0;

const post = async (path, data) => {
  if (hosted) return hosted.post(path, data);
  const raw = data instanceof Blob;
  let res;
  try { res = await fetch(`/api/${path}`, { method: 'POST', headers: { 'content-type': raw ? data.type || 'audio/webm' : 'application/json' }, body: raw ? data : JSON.stringify(data) }); }
  catch { throw new Error('Nell has stopped running. Start her again on this computer.'); }
  const out = await res.json();
  if (!res.ok) throw new Error(out.error);
  return out;
};
const status = (text = '') => { $('status').textContent = text; };

const ears = new Ears({
  onText: (text) => answer(text),
  onLevel: (l) => $('mic').style.setProperty('--l', l),
  onState: (state, interim) => {
    if (state === 'listening') { face.mood = 'listening'; status('Your turn. She is listening.'); }
    if (state === 'hearing') { if (!interim || Math.random() < 0.3) face.nod(); status(interim || 'She can hear you.'); }
    if (state === 'working') { face.mood = 'thinking'; status('One moment.'); }
    if (state === 'blocked' || state === 'missing') { setMic(false); status(state === 'blocked' ? 'The microphone is blocked. Type instead.' : 'No microphone found. Type instead.'); $('text').focus(); }
    if (state === 'noservice') { setMic(false); status('This browser cannot turn speech into text. Type instead.'); $('text').focus(); }
    if (state === 'failed') { setMic(false); status('Could not catch that. Type it, or turn the mic back on.'); }
  },
});

function setMic(on) {
  micOn = on; $('mic').setAttribute('aria-pressed', on); $('micText').textContent = on ? 'Mic on' : 'Mic off';
  if (!on) { ears.close(); if (id && !busy) status('Type your answer.'); }
}
function show(stage) {
  $('app').dataset.stage = stage;
  for (const s of ['door', 'talk', 'end']) $(s).hidden = s !== stage;
  scrollTo(0, 0);
}
function setBusy(on) {
  busy = on;
  document.querySelectorAll('.helps button, .send').forEach((b) => { b.disabled = on; });
}

function drawLine(text, open) {
  const el = $('line'); el.replaceChildren();
  if (!text) return;
  if (open) { el.textContent = text; return; }
  const list = text.split(' ');
  el.setAttribute('aria-label', `A line of ${list.length} words, on her lips`);
  for (const w of list) { const i = document.createElement('i'); i.style.width = `${1.1 + w.replace(/\W/g, '').length * 0.38}rem`; el.append(i); }
}
function drawState(r) {
  $('pips').replaceChildren(...Array.from({ length: r.total }, (_, i) => { const li = document.createElement('li'); if (i < r.done) li.className = 'read'; return li; }));
  document.querySelector(`[name=voice][value="${r.voice}"]`).checked = true;
}

/** Plays one reply from Nell: what she says aloud, then the line on her lips. */
async function perform(r) {
  const mine = ++run;
  last = r; ears.stop(); setBusy(false); drawState(r);
  face.mood = r.face; face.gaze = [0, 0];
  $('say').textContent = r.say?.text ?? '';
  $('note').textContent = r.note ? `You read “${r.note.read}”. She said “${r.note.said}”. ${r.note.kind === 'same' ? 'Those two are identical on anyone’s lips.' : 'Those two are almost identical on the lips.'}` : '';
  drawLine(r.line?.text, r.reveal);
  if (r.say) { status(''); if (!(await player.play(r.say, 1)) || mine !== run) return; }
  if (r.line) await mouthLine(r, mine);
  if (mine !== run) return;
  if (r.over) return finish(r.summary);
  listen();
}
async function mouthLine(r, mine) {
  status(r.level === 0 ? 'Lips only. Watch.' : 'Watch her mouth.');
  face.blinkAt = performance.now() + r.line.ms + 900; // she never blinks through a line
  await new Promise((ok) => setTimeout(ok, 380));
  if (mine !== run) return;
  await player.play(r.line, r.level);
}
function listen() {
  face.mood = 'listening';
  if (micOn && ears.kind !== 'none') ears.start(player.context);
  else status('Type your answer.');
}

async function send(path, data) {
  if (!id || busy) return;
  run++; player.stop(); ears.stop(); setBusy(true);
  face.mood = 'thinking'; face.gaze = [0.7, -0.5]; status('');
  const mine = id;
  try { const r = await post(path, { id, ...data }); if (mine === id) await perform(r); }
  catch (e) { if (mine !== id) return; setBusy(false); face.mood = 'concerned'; face.gaze = [0, 0]; status(e.message); }
}
function answer(text) {
  $('you').textContent = `You: ${text}`;
  return send('turn', { text });
}
/** Cuts her off so the person can speak. */
function interrupt() {
  if (!id || busy) return;
  if (player.playing) { run++; player.stop(); if (last.over) return finish(last.summary); listen(); }
}

async function begin(scene) {
  document.querySelectorAll('.scenes button').forEach((b) => { b.disabled = true; });
  $('fine').textContent = 'She is getting into place.';
  try {
    await player.unlock();
    const r = await post('start', { scene });
    id = r.id; $('title').textContent = r.title; $('you').textContent = ''; show('talk');
    if (ears.kind === 'none') setMic(false); else setMic(micOn);
    await perform(r);
  } catch (e) { $('fine').textContent = e.message; id = null; }
  finally { document.querySelectorAll('.scenes button').forEach((b) => { b.disabled = false; }); }
}
function leave() { run++; player.stop(); ears.close(); id = null; last = null; setBusy(false); face.mood = 'warm'; face.gaze = [0, 0]; status(''); describe(); show('door'); }

function finish(s) {
  ears.close(); status(''); face.mood = 'proud';
  $('score').textContent = `You read ${s.first} of ${s.lines} straight off her lips.`;
  const bits = []; if (s.helped) bits.push(`${s.helped} with some help`); if (s.told) bits.push(`${s.told} once you knew the words`);
  $('how').textContent = bits.length ? `And ${bits.join(', and ')}.` : 'No help at all. She is impressed, and will deny it.';
  $('twins').replaceChildren();
  if (s.lookalikes.length) {
    const h = document.createElement('h3'); h.textContent = 'Lookalikes that caught you';
    const ul = document.createElement('ul');
    ul.append(...s.lookalikes.map((x) => { const li = document.createElement('li'); li.textContent = `${x.said} and ${x.read}`; return li; }));
    $('twins').append(h, ul);
  }
  $('saved').textContent = hosted ? 'Downloads a file to your device. Nothing is sent anywhere.' : 'Saved as a file on this computer only.'; $('tester').reset();
  show('end'); $('another').focus();
}

function describe() {
  $('fine').textContent = about.live
    ? 'Speak or type. Your voice is sent to Groq to be turned into text, and this app keeps nothing unless you choose to save at the end.'
    : 'She is running her rehearsed scenes, so stick to the scene. Speak or type. If you speak, your browser may send the sound to its own speech service.';
}

$('mic').addEventListener('click', () => { setMic(!micOn); if (micOn && id && !busy && !player.playing) listen(); });
$('answer').addEventListener('submit', (e) => { e.preventDefault(); const t = $('text').value.trim(); if (t && !busy) { $('text').value = ''; answer(t); } });
$('text').addEventListener('input', () => { if (ears.on) { ears.stop(); status('Type your answer.'); } });
$('helps').addEventListener('click', (e) => {
  const kind = e.target.closest('[data-help]')?.dataset.help; if (!kind) return;
  send('help', { kind });
});
document.querySelectorAll('[name=voice]').forEach((el) => el.addEventListener('change', async () => {
  const step = Number(el.value); if (last) { last.voice = step; last.level = [1, 0.4, 0.12, 0][step]; }
  try { await post('voice', { id, step }); } catch (e) { status(e.message); }
}));
$('closer').addEventListener('change', (e) => face.closer(e.target.checked));
$('face').addEventListener('click', interrupt);
document.addEventListener('keydown', (e) => { if (e.code === 'Space' && !e.target.closest('input, textarea, button, a')) { e.preventDefault(); interrupt(); } });
$('leave').addEventListener('click', leave); $('another').addEventListener('click', leave);
$('tester').addEventListener('submit', async (e) => {
  e.preventDefault();
  try { const { file } = await post('save', { id, name: $('who').value, note: $('thoughts').value }); $('saved').textContent = hosted ? `Thank you. ${file} is in your downloads. Send it to whoever shared this with you.` : `Thank you. Saved to ${file}`; }
  catch (err) { $('saved').textContent = err.message; }
});

(function frame(t) { face.tick(t, player.mouth()); requestAnimationFrame(frame); })(performance.now());

try { about = hosted ? hosted.about : await (await fetch('/api/about')).json(); } catch { /* shown when a scene is picked */ }
if (about.live) ears.transcribe = async (sound) => (await post('hear', sound)).text;
$('scenes').append(...about.scenes.map(({ id: scene, title, blurb }) => {
  const b = document.createElement('button'); b.type = 'button';
  const t = document.createElement('b'); t.textContent = title; const s = document.createElement('span'); s.textContent = blurb;
  b.append(t, s); b.addEventListener('click', () => begin(scene)); return b;
}));
describe();
window.nell = { face, player }; // handy in the console
