import { SCENES, LINES_PER_SCENE } from './scenes.js';

export const VOICE_STEPS = [1, 0.4, 0.12, 0]; // how loudly the practice line is spoken; the last step is lips only
const RATE = { say: 0, line: -2, slow: -6 };

const ASKS = [
  ['slower', /^(can you |could you |please )?(say (that|it) )?(go |speak )?(more )?slow(er|ly|er down| down)?( please)?$/],
  ['another', /^(can you |could you |please )?(say (that|it) |put (that|it) )?(another way|in other words|(in )?different(ly)?( words)?|rephrase( (that|it))?)( please)?$/],
  ['word', /^(can you |could you |please )?(give me )?(a|one) (word|hint|clue)( please)?$|^hint$/],
  ['tell', /^(just )?(tell me|i give up|give up|what did you say|i (have )?no idea|no idea|i don'?t know)( please)?$/],
  ['again', /^(sorry|pardon|what|huh|eh|pardon me|come again|repeat|repeat (that|it)|once more|one more time|(sorry |can you |could you |please )?(say (that|it) )?again)( please)?$/],
];
export function askedFor(text) {
  const t = text.toLowerCase().replace(/[’]/g, "'").replace(/[^a-z' ]/g, ' ').replace(/\s+/g, ' ').trim();
  return ASKS.find(([, re]) => re.test(t))?.[0] ?? null;
}

export class Session {
  id = crypto.randomUUID();
  startedAt = new Date();
  line = null; helps = []; told = false; missed = false;
  voice = 0; pinned = false;
  results = []; lookalikes = []; log = []; over = false; busy = false;

  constructor({ scene, brain, speak, lipCheck }) { Object.assign(this, { scene, brain, speak, lipCheck }); }

  get done() { return this.results.length; }

  async open() {
    const out = await this.brain.open();
    this.#newLine(out.line);
    return this.#pack({ ...out, face: out.face ?? 'warm' });
  }

  setVoice(step) {
    this.pinned = step !== null;
    if (this.pinned) this.voice = Math.max(0, Math.min(VOICE_STEPS.length - 1, step));
  }

  async turn(text) {
    this.log.push({ who: 'person', text });
    const ask = this.line && askedFor(text);
    if (ask) return this.help(ask);

    const lips = this.line ? await this.lipCheck(this.line.text, text) : { similarity: 0, lookalikes: [] };
    const out = await this.brain.reply({ text, line: this.line, lips, done: this.done, helps: this.helps, told: this.told });

    if (this.line && out.verdict === 'yes') {
      this.results.push({ line: this.line.text, how: this.told ? 'told' : this.missed || this.helps.some((h) => h !== 'again') ? 'helped' : 'first' });
      if (!this.pinned && !this.told) this.voice = Math.min(VOICE_STEPS.length - 1, this.voice + 1);
    } else if (this.line && out.verdict !== 'chat') this.missed = true;
    if (out.verdict !== 'yes') this.lookalikes.push(...lips.lookalikes);

    const note = out.verdict !== 'chat' && out.verdict !== 'yes' ? lips.lookalikes[0] ?? null : null;
    if (this.done >= LINES_PER_SCENE) out.line = null; // the scene always ends, whatever the model does
    if (out.verdict === 'yes' || !out.line || !this.line) this.#newLine(out.line);
    else {
      const tries = this.line.tries + (out.verdict === 'chat' ? 0 : 1);
      this.line = { ...out.line, tries };
    }
    this.over = !this.line;
    return this.#pack({ ...out, line: this.line, note });
  }

  /** Repairs need no thinking, so they never wait for the model. */
  async help(kind) {
    if (!this.line) return this.#pack({ say: 'Pick a scene and we can go again.', line: null, face: 'warm' });
    this.helps.push(kind);
    const { line } = this;
    if (kind === 'again') return this.#pack({ line, face: 'warm' });
    if (kind === 'slower') return this.#pack({ line, face: 'warm', slow: true });
    if (kind === 'word') return this.#pack({ say: line.text.toLowerCase().includes(line.keyword.toLowerCase()) ? `One word for you: ${line.keyword}.` : `It's about this: ${line.keyword}.`, line, face: 'curious' });
    if (kind === 'another') {
      this.line = { ...line, text: line.another, another: line.text };
      return this.#pack({ say: 'Same question, new words.', line: this.line, face: 'curious' });
    }
    this.told = true;
    return this.#pack({ say: `I said: ${line.text} Now watch it, knowing that.`, line, face: 'warm', reveal: true });
  }

  summary() {
    const count = (how) => this.results.filter((r) => r.how === how).length;
    const seen = new Map(this.lookalikes.map((x) => [`${x.said}|${x.read}`, x]));
    return { lines: this.done, first: count('first'), helped: count('helped'), told: count('told'), lookalikes: [...seen.values()].slice(0, 6) };
  }

  #newLine(line) { this.line = line ? { ...line, tries: 0 } : null; this.helps = []; this.told = false; this.missed = false; }

  async #pack({ say, line, face, note = null, slow = false, reveal = false }) {
    const level = VOICE_STEPS[this.voice];
    const aloud = say ? await this.speak(say, RATE.say) : null;
    const mouthed = line ? await this.speak(line.text, slow ? RATE.slow : RATE.line) : null;
    this.log.push({ who: 'nell', say: say || null, line: line?.text ?? null, voice: line ? level : null });
    return {
      say: aloud && { text: say, ...aloud },
      line: mouthed && { text: line.text, ...mouthed },
      face: face ?? 'warm', note, reveal: reveal || this.told, level, voice: this.voice, pinned: this.pinned,
      done: this.done, total: LINES_PER_SCENE, over: this.over, summary: this.over ? this.summary() : null,
    };
  }

  record(extra) {
    return { scene: SCENES[this.scene].title, brain: this.brain.name, startedAt: this.startedAt, savedAt: new Date(), ...extra, summary: this.summary(), results: this.results, transcript: this.log };
  }
}
