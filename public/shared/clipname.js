/** A stable file name for one spoken clip (FNV-1a over the rate and the words, twice). */
export function clipName(text, rate) {
  const hash = (seed) => { let h = seed; for (const ch of `${rate}|${text}`) h = Math.imul(h ^ ch.codePointAt(0), 16777619) >>> 0; return h.toString(16).padStart(8, '0'); };
  return hash(2166136261) + hash(3735928559);
}
