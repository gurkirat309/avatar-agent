import { buildTrack, sample } from './mouth.js';

// Plays a clip and reports where the mouth should be. Sound and mouth share one clock.
export class Player {
  #ctx; #gain; #node; #clip; #finish;
  async unlock() {
    if (!this.#ctx) { this.#ctx = new AudioContext(); this.#gain = this.#ctx.createGain(); this.#gain.connect(this.#ctx.destination); }
    if (this.#ctx.state !== 'running') await this.#ctx.resume();
  }
  get context() { return this.#ctx; }
  get playing() { return Boolean(this.#clip); }
  /** Resolves true when it played to the end, false when it was cut off. */
  async play(clip, level) {
    this.stop();
    const buffer = await this.#decode(clip);
    this.#gain.gain.value = level;
    const node = this.#node = this.#ctx.createBufferSource();
    node.buffer = buffer; node.connect(this.#gain);
    const at = this.#ctx.currentTime + 0.06;
    this.#clip = { track: buildTrack(clip.phones, clip.ms), at };
    node.start(at);
    return new Promise((done) => {
      this.#finish = done;
      node.onended = () => { if (this.#node === node) { this.#clip = null; this.#finish = null; done(true); } };
    });
  }
  async #decode(clip) {
    const bytes = Uint8Array.from(atob(clip.wav ?? clip.ulaw), (ch) => ch.charCodeAt(0));
    if (clip.wav) return this.#ctx.decodeAudioData(bytes.buffer);
    // Pre-recorded clips are 16 kHz mu-law, unpacked here so every browser can play them.
    const buffer = this.#ctx.createBuffer(1, bytes.length, 16000), out = buffer.getChannelData(0);
    for (let i = 0; i < bytes.length; i++) {
      const u = ~bytes[i] & 255, size = (((u & 15) << 3) + 132 << (u >> 4 & 7)) - 132;
      out[i] = (u & 128 ? -size : size) / 32768;
    }
    return buffer;
  }
  stop() {
    const done = this.#finish; this.#finish = null; this.#clip = null;
    if (this.#node) { this.#node.onended = null; try { this.#node.stop(); } catch { /* not started */ } this.#node = null; }
    done?.(false);
  }
  mouth() {
    if (!this.#clip) return null;
    const heard = this.#ctx.currentTime - (this.#ctx.outputLatency || 0);
    return sample(this.#clip.track, Math.max(0, (heard - this.#clip.at) * 1000));
  }
}
