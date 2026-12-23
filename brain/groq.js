import { persona, TURN_SCHEMA } from './persona.js';
import { LINES_PER_SCENE } from '../public/shared/scenes.js';

const API = process.env.GROQ_BASE_URL || 'https://api.groq.com/openai/v1';
const MODEL = process.env.NELL_MODEL || 'openai/gpt-oss-120b';
const EARS = process.env.NELL_EARS || 'whisper-large-v3-turbo';

export const hasKey = () => Boolean(process.env.GROQ_API_KEY?.trim());

async function call(path, init, ms) {
  const go = () => fetch(API + path, {
    ...init, signal: AbortSignal.timeout(ms),
    headers: { ...init.headers, authorization: `Bearer ${process.env.GROQ_API_KEY.trim()}` },
  });
  let res = await go();
  if (res.status === 429 || res.status >= 500) {
    const wait = Math.min(Number(res.headers.get('retry-after')) || 0.5, 3);
    await new Promise((r) => setTimeout(r, wait * 1000));
    res = await go();
  }
  if (!res.ok) {
    const why = (await res.json().catch(() => null))?.error?.message ?? res.statusText;
    throw Object.assign(new Error(`Groq ${res.status}: ${why}`), { status: res.status });
  }
  return res.json();
}

const clean = (s) => String(s ?? '').replace(/[*_`#"“”]/g, '').replace(/\s*[—–]\s*/g, ', ').replace(/\s+/g, ' ').trim();

export class GroqBrain {
  name = 'live';
  constructor(sceneId) { this.messages = [{ role: 'system', content: persona(sceneId) }]; }

  async #ask(content) {
    const messages = [...this.messages, { role: 'user', content }];
    const data = await call('/chat/completions', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        model: MODEL, messages, reasoning_effort: 'low', max_completion_tokens: 1500, temperature: 0.7,
        response_format: { type: 'json_schema', json_schema: { name: 'nell_turn', strict: true, schema: TURN_SCHEMA } },
      }),
    }, 12000);
    const raw = data.choices?.[0]?.message?.content;
    const out = JSON.parse(raw); // throws on a cut-off reply; the caller tells the person and keeps the scene
    this.messages = [...messages, { role: 'assistant', content: raw }]; // only remembered once it worked
    const text = clean(out.line);
    return {
      verdict: out.verdict, face: out.face, say: clean(out.say),
      line: text ? { text, another: clean(out.another) || text, keyword: clean(out.keyword) } : null,
    };
  }

  open() { return this.#ask('The person has just sat down. Set the scene in one or two sentences in character, then give your first line. Use verdict "chat".'); }

  reply({ text, line, lips, done, helps, told }) {
    const look = lips.lookalikes.map((x) => `they read "${x.read}" where you said "${x.said}" (${x.kind === 'same' ? 'identical' : 'almost identical'} on the lips)`);
    return this.#ask([
      `They said: ${JSON.stringify(text)}`,
      line ? `Your line was: ${JSON.stringify(line.text)}. Earlier misses on it: ${line.tries}. Help they asked for: ${helps.join(', ') || 'none'}.${told ? ' They were told the line outright.' : ''}` : 'There was no line waiting.',
      `Lip check: ${Math.round(lips.similarity * 100)}% of the line matched word for word${look.length ? '; ' + look.join('; ') : ''}. A low number is normal when they answer instead of reading back.`,
      `Lines understood before this message: ${done} of ${LINES_PER_SCENE}.`,
    ].join('\n'));
  }
}

/** Speech to text. The model is never told what Nell just said, so it cannot help the person cheat. */
export async function hear(audio, type) {
  const form = new FormData();
  const ext = /ogg/.test(type) ? 'ogg' : /mp4|m4a|aac/.test(type) ? 'mp4' : /wav/.test(type) ? 'wav' : 'webm';
  form.append('file', new Blob([audio], { type }), `speech.${ext}`);
  form.append('model', EARS);
  form.append('language', 'en');
  form.append('response_format', 'verbose_json');
  form.append('temperature', '0');
  const data = await call('/audio/transcriptions', { method: 'POST', body: form }, 12000);
  const segments = data.segments ?? [];
  // Whisper invents phrases such as "Thank you." from room noise; drop what it doubts itself.
  if (segments.length && segments.every((s) => s.no_speech_prob > 0.6)) return '';
  return String(data.text ?? '').trim();
}

export async function check() { await call('/models', { method: 'GET' }, 6000); }
