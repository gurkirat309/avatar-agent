// Listening. With a key, speech is recorded here, cut at the pause, and sent for transcription.
// Without one, the browser's own recogniser is used if it has it. Typing always works.
const LOUD_FOR = 180, QUIET_FOR = 750, LONGEST = 15000;

export class Ears {
  constructor({ onText, onState, onLevel, transcribe }) { Object.assign(this, { onText, onState, onLevel, transcribe }); this.on = false; this.turn = 0; }
  get kind() {
    if (this.transcribe && navigator.mediaDevices?.getUserMedia && window.MediaRecorder) return 'recorder';
    return window.SpeechRecognition || window.webkitSpeechRecognition ? 'browser' : 'none';
  }
  async start(ctx) {
    if (this.on || this.kind === 'none') return;
    this.on = true; const turn = ++this.turn;
    try { await (this.kind === 'recorder' ? this.#record(ctx, turn) : this.#browser(turn)); }
    catch (e) {
      if (turn !== this.turn) return;
      this.stop();
      this.onState(e.name === 'NotAllowedError' || e.message === 'not-allowed' ? 'blocked' : e.name === 'NotFoundError' || e.message === 'audio-capture' ? 'missing' : e.message === 'network' ? 'noservice' : 'failed');
    }
  }
  stop() {
    this.on = false; this.turn++;
    this.cancel?.(); this.cancel = null; this.onLevel(0);
  }
  close() { this.stop(); this.stream?.getTracks().forEach((t) => t.stop()); this.stream = null; }

  async #record(ctx, turn) {
    if (!this.stream?.active) {
      this.stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } });
      this.source = ctx.createMediaStreamSource(this.stream); this.meter = ctx.createAnalyser(); this.meter.fftSize = 1024; this.source.connect(this.meter);
    }
    if (turn !== this.turn) return;
    this.onState('listening');
    const type = ['audio/webm;codecs=opus', 'audio/mp4', 'audio/ogg;codecs=opus'].find((t) => MediaRecorder.isTypeSupported(t));
    const rec = new MediaRecorder(this.stream, type ? { mimeType: type } : {});
    const chunks = []; rec.ondataavailable = (e) => e.data.size && chunks.push(e.data);
    const samples = new Float32Array(this.meter.fftSize);
    let floor = 0.006, loud = 0, quiet = 0, talked = false, last = performance.now(); const began = last;
    let keep = false;
    const done = new Promise((ok) => { rec.onstop = ok; });
    rec.start();
    const timer = setInterval(() => {
      const now = performance.now(), dt = now - last; last = now;
      this.meter.getFloatTimeDomainData(samples);
      const level = Math.sqrt(samples.reduce((a, x) => a + x * x, 0) / samples.length);
      if (!talked) floor = Math.min(0.03, floor * 0.95 + Math.min(level, floor * 2) * 0.05);
      const speaking = level > Math.max(0.012, floor * 2.6);
      this.onLevel(Math.min(1, level * 9));
      if (speaking) { loud += dt; quiet = 0; if (loud > LOUD_FOR && !talked) { talked = true; this.onState('hearing'); } }
      else { quiet += dt; if (!talked) loud = Math.max(0, loud - dt); }
      if ((talked && quiet > QUIET_FOR) || now - began > LONGEST) { keep = talked; end(); }
    }, 40);
    const end = () => { clearInterval(timer); if (rec.state !== 'inactive') rec.stop(); };
    this.cancel = end;
    await done; clearInterval(timer);
    if (turn !== this.turn) return;
    this.on = false; this.cancel = null; this.onLevel(0);
    if (!keep) return this.start(ctx); // silence: keep waiting, she is in no hurry
    this.onState('working');
    const text = await this.transcribe(new Blob(chunks, { type: rec.mimeType }));
    if (turn !== this.turn) return;
    text ? this.onText(text) : this.start(ctx);
  }

  #browser(turn) {
    const Rec = window.SpeechRecognition || window.webkitSpeechRecognition;
    return new Promise((ok, fail) => {
      const rec = new Rec(); rec.lang = 'en-US'; rec.interimResults = true; let text = '';
      rec.onstart = () => this.onState('listening');
      rec.onresult = (e) => { text = [...e.results].map((r) => r[0].transcript).join(' ').trim(); this.onState('hearing', text); };
      rec.onerror = (e) => { if (e.error !== 'no-speech' && e.error !== 'aborted') { fail(new Error(e.error === 'service-not-allowed' ? 'not-allowed' : e.error)); } };
      rec.onend = () => {
        if (turn !== this.turn) return ok();
        this.on = false; this.cancel = null;
        text ? this.onText(text) : setTimeout(() => turn === this.turn && this.start(), 200);
        ok();
      };
      this.cancel = () => rec.abort();
      rec.start();
    });
  }
}
