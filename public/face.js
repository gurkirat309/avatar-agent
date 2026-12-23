import { SHAPES } from './mouth.js';

const NS = 'http://www.w3.org/2000/svg';
const lerp = (a, b, t) => a + (b - a) * t;
const n = (x) => x.toFixed(1);
let uid = 0;

const MARKUP = (id) => `
<defs>
  <radialGradient id="${id}skin" cx=".5" cy=".42" r=".68">
    <stop offset="0" stop-color="#F3CFB4"/><stop offset=".62" stop-color="#E5B596"/><stop offset="1" stop-color="#C48D70"/></radialGradient>
  <linearGradient id="${id}neck" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#A8735A"/><stop offset=".7" stop-color="#D3A084"/></linearGradient>
  <linearGradient id="${id}hair" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#EEF1F6"/><stop offset="1" stop-color="#AEB8CB"/></linearGradient>
  <linearGradient id="${id}top" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3C5BA4"/><stop offset="1" stop-color="#2C437C"/></linearGradient>
  <linearGradient id="${id}up" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#C41F7B"/><stop offset="1" stop-color="#A81465"/></linearGradient>
  <linearGradient id="${id}low" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#D62A8A"/><stop offset=".45" stop-color="#E858A8"/><stop offset="1" stop-color="#B81A70"/></linearGradient>
  <radialGradient id="${id}iris"><stop offset=".3" stop-color="#5F7FC4"/><stop offset="1" stop-color="#28407A"/></radialGradient>
  <radialGradient id="${id}blush"><stop offset="0" stop-color="#E0776F" stop-opacity=".34"/><stop offset="1" stop-color="#E0776F" stop-opacity="0"/></radialGradient>
  <clipPath id="${id}in"><path data-p="clip"/></clipPath>
  <clipPath id="${id}eL"><path data-p="eyeClipL"/></clipPath><clipPath id="${id}eR"><path data-p="eyeClipR"/></clipPath>
</defs>
<g data-p="body">
  <path d="M60 760 C70 650 160 618 236 596 L364 596 C440 618 530 650 540 760 V800 H60Z" fill="url(#${id}top)"/>
  <path d="M236 470 L236 600 C262 640 338 640 364 600 L364 470Z" fill="url(#${id}neck)"/>
  <path d="M226 578 C256 616 344 616 374 578 L384 622 C346 664 254 664 216 622Z" fill="#4567B8"/>
  <path d="M226 578 C256 616 344 616 374 578" fill="none" stroke="#6C8BD3" stroke-width="3" stroke-linecap="round"/>
</g>
<g data-p="head">
  <path d="M300 62 C172 58 122 160 126 282 C128 372 132 440 164 478 C192 500 216 470 214 430 L386 430 C384 470 408 500 436 478 C468 440 472 372 474 282 C478 160 428 58 300 62Z" fill="#96A2B9"/>
  <path d="M158 292 C140 280 132 306 142 332 C150 354 162 362 170 356Z" fill="#D9A486"/><path d="M442 292 C460 280 468 306 458 332 C450 354 438 362 430 356Z" fill="#D9A486"/>
  <path data-p="jaw" fill="url(#${id}skin)"/>
  <ellipse data-p="blushL" cx="206" cy="352" rx="46" ry="34" fill="url(#${id}blush)"/><ellipse data-p="blushR" cx="394" cy="352" rx="46" ry="34" fill="url(#${id}blush)"/>
  <g fill="none" stroke="#B97F64" stroke-linecap="round">
    <path data-p="foldL" stroke-width="3" opacity=".55"/><path data-p="foldR" stroke-width="3" opacity=".55"/>
    <path d="M246 184 C280 178 320 178 354 184" stroke-width="2" opacity=".35"/><path d="M256 168 C284 163 316 163 344 168" stroke-width="2" opacity=".25"/>
    <path d="M192 306 C204 316 226 319 244 313" stroke-width="2" opacity=".5"/><path d="M408 306 C396 316 374 319 356 313" stroke-width="2" opacity=".5"/>
    <path data-p="chinLine" stroke-width="3" opacity=".4"/>
  </g>
  <path d="M291 268 C288 300 278 322 276 336 C274 350 288 354 300 356 C312 354 326 350 324 336 C322 322 312 300 309 268Z" fill="#D99C7D" opacity=".38"/>
  <path d="M276 338 C272 350 284 354 290 351 M324 338 C328 350 316 354 310 351 M290 354 C296 359 304 359 310 354" fill="none" stroke="#A96C52" stroke-width="3" stroke-linecap="round"/>
  <path d="M297 276 C296 298 294 316 296 330" fill="none" stroke="#FBE3D2" stroke-width="6" stroke-linecap="round" opacity=".6"/>
  <g data-p="eyes">
    <g clip-path="url(#${id}eL)"><rect x="180" y="240" width="80" height="70" fill="#FBFAF8"/><g data-p="irisL"><circle r="16" fill="url(#${id}iris)"/><circle r="7.5" fill="#101B36"/><circle cx="-5" cy="-6" r="4" fill="#fff"/></g><rect x="180" y="240" width="80" height="28" fill="#5B3A33" opacity=".13"/></g>
    <g clip-path="url(#${id}eR)"><rect x="340" y="240" width="80" height="70" fill="#FBFAF8"/><g data-p="irisR"><circle r="16" fill="url(#${id}iris)"/><circle r="7.5" fill="#101B36"/><circle cx="-5" cy="-6" r="4" fill="#fff"/></g><rect x="340" y="240" width="80" height="28" fill="#5B3A33" opacity=".13"/></g>
    <g fill="none" stroke-linecap="round"><path data-p="lidL" stroke="#4A2F2C" stroke-width="5"/><path data-p="lidR" stroke="#4A2F2C" stroke-width="5"/>
      <path data-p="creaseL" stroke="#B97F64" stroke-width="2.5" opacity=".7"/><path data-p="creaseR" stroke="#B97F64" stroke-width="2.5" opacity=".7"/>
      <path data-p="browL" stroke="#8791A6" stroke-width="9"/><path data-p="browR" stroke="#8791A6" stroke-width="9"/></g>
  </g>
  <g fill="none" stroke="#1C2B4D" stroke-width="4.5"><circle cx="220" cy="277" r="46" fill="#fff" fill-opacity=".05"/><circle cx="380" cy="277" r="46" fill="#fff" fill-opacity=".05"/><path d="M266 270 C284 260 316 260 334 270 M174 270 L148 262 M426 270 L452 262"/></g>
  <path d="M300 84 C214 82 160 146 156 250 C154 300 152 380 168 440 C140 424 124 360 126 272 C130 140 190 52 304 54 C416 54 470 140 474 272 C476 360 460 424 432 440 C448 380 446 300 444 250 C440 196 420 158 386 138 C338 156 262 150 214 128 C250 118 280 106 300 84Z" fill="url(#${id}hair)"/>
  <path d="M214 128 C262 150 338 156 386 138 M150 200 C140 250 138 330 150 400 M450 200 C460 250 462 330 450 400 M236 96 C200 116 172 150 162 200" fill="none" stroke="#93A0B8" stroke-width="3" stroke-linecap="round" opacity=".7"/>
  <g data-p="mouth" transform="translate(300 404) scale(1.13) translate(-300 -404)">
    <path data-p="shadow" fill="#8E523E" opacity=".28"/>
    <path data-p="hole" fill="#3A0B1E"/>
    <g clip-path="url(#${id}in)">
      <path data-p="bed" fill="#B4476A"/>
      <path data-p="lowTeeth" fill="#E9E4DC"/>
      <path data-p="upTeeth" fill="#FBF9F4"/><path data-p="gaps" stroke="#C9C2B8" stroke-width="1.4" fill="none"/>
      <path data-p="tip" fill="#D8688A"/>
    </g>
    <path data-p="lower" fill="url(#${id}low)"/>
    <g data-p="bite"><path data-p="biteTeeth" fill="#FBF9F4" stroke="#8E1558" stroke-width="1.6"/><path data-p="biteGaps" stroke="#C9C2B8" stroke-width="1.4" fill="none"/></g>
    <path data-p="upper" fill="url(#${id}up)"/>
    <path data-p="tongue" fill="#E27C9B" stroke="#B4476A" stroke-width="1.5"/>
    <path data-p="seam" fill="none" stroke="#6E0C42" stroke-width="3" stroke-linecap="round"/>
    <path data-p="shine" fill="none" stroke="#FFD3EA" stroke-width="3.5" stroke-linecap="round" opacity=".65"/>
  </g>
</g>`;

const MOODS = {
  warm: { smile: 0.8, brow: 0.1, knit: 0, lid: 0, tilt: 0 },
  curious: { smile: 0.4, brow: 0.7, knit: 0.1, lid: -0.1, tilt: 4 },
  amused: { smile: 0.95, brow: 0.45, knit: 0, lid: 0.28, tilt: -3.5 },
  concerned: { smile: -0.15, brow: 0.35, knit: 0.9, lid: 0, tilt: 2.5 },
  proud: { smile: 1.15, brow: 0.6, knit: 0, lid: 0.18, tilt: 0 },
  listening: { smile: 0.6, brow: 0.4, knit: 0.05, lid: -0.08, tilt: 3 },
  thinking: { smile: 0.1, brow: 0.2, knit: 0.45, lid: 0.12, tilt: -2.5 },
};

export class Face {
  constructor(host, { still = false } = {}) {
    const id = `f${++uid}`;
    this.svg = document.createElementNS(NS, 'svg');
    this.svg.setAttribute('viewBox', '0 0 600 700');
    this.svg.setAttribute('aria-hidden', 'true');
    this.svg.innerHTML = MARKUP(id);
    host.append(this.svg);
    this.p = Object.fromEntries([...this.svg.querySelectorAll('[data-p]')].map((el) => [el.dataset.p, el]));
    this.mood = 'warm'; this.now = { ...MOODS.warm, gx: 0, gy: 0, nod: 0, speak: 0 };
    this.mouth = { ...SHAPES.rest }; this.speaking = 0; this.gaze = [0, 0]; this.nodAt = -1e9; this.blinkAt = 1500;
    this.still = still; this.calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.view = [0, 0, 600, 700]; this.viewTo = this.view;
    this.draw(0, 0);
  }
  /** Lean in: fill the frame with the lower face. */
  closer(on) { this.viewTo = on ? [130, 250, 340, 340] : [0, 0, 600, 700]; if (this.calm) this.view = this.viewTo; }
  nod() { this.nodAt = performance.now(); }

  /** Advance to time `t` (ms). `mouth` is the current mouth shape, or null when she is not speaking. */
  tick(t, mouth) {
    const dt = Math.min(60, t - (this.last ?? t)); this.last = t;
    const ease = (ms) => 1 - Math.exp(-dt / ms);
    const m = MOODS[this.mood] ?? MOODS.warm, s = this.now;
    for (const k of ['smile', 'brow', 'knit', 'lid', 'tilt']) s[k] = lerp(s[k], m[k], ease(170));
    s.gx = lerp(s.gx, this.gaze[0], ease(60)); s.gy = lerp(s.gy, this.gaze[1], ease(60));
    s.speak = lerp(s.speak, mouth ? 1 : 0, ease(90));
    if (mouth) this.mouth = mouth;
    else for (const k in this.mouth) this.mouth[k] = lerp(this.mouth[k], SHAPES.rest[k], ease(70));
    if (t > this.blinkAt + 190) this.blinkAt = t + 1800 + Math.random() * 3600;
    const b = t - this.blinkAt, blink = b > 0 && b < 190 ? Math.sin((b / 190) * Math.PI) : 0;
    if (this.viewTo !== this.view) {
      this.view = this.view.map((v, i) => lerp(v, this.viewTo[i], ease(180)));
      if (this.view.every((v, i) => Math.abs(v - this.viewTo[i]) < 0.3)) this.view = this.viewTo;
    }
    this.draw(t, blink);
  }

  draw(t, blink) {
    const { p, now: s, mouth: q } = this;
    const set = (k, d) => p[k].setAttribute('d', d);
    this.svg.setAttribute('viewBox', this.view.map(n).join(' '));

    // Head: a slow sway, quieter while she speaks so the lips stay easy to follow.
    const life = this.still || this.calm ? 0 : lerp(1, 0.35, s.speak);
    const since = t - this.nodAt, nod = since < 520 ? Math.sin((since / 520) * Math.PI) * 7 : 0;
    const dx = Math.sin(t / 2300) * 3 * life, dy = Math.sin(t / 1700) * 2 * life + nod, rot = (s.tilt * (1 - s.speak * 0.6)) + Math.sin(t / 3100) * 0.8 * life;
    p.head.setAttribute('transform', `translate(${n(dx)} ${n(dy)}) rotate(${rot.toFixed(2)} 300 520)`);
    p.body.setAttribute('transform', `translate(0 ${n(Math.sin(t / 1900) * 1.6 * life - 24)})`);

    // Smile mostly leaves the mouth while she speaks: it would blur the shapes. The eyes keep it.
    const smile = s.smile * (1 - s.speak * 0.82);
    const drop = q.open * 30;

    const chin = 506 + drop;
    set('jaw', `M300 92 C206 92 160 168 158 268 C156 346 168 ${n(404 + drop * 0.3)} 206 ${n(450 + drop * 0.7)} C236 ${n(488 + drop)} 268 ${n(chin)} 300 ${n(chin)} C332 ${n(chin)} 364 ${n(488 + drop)} 394 ${n(450 + drop * 0.7)} C432 ${n(404 + drop * 0.3)} 444 346 442 268 C440 168 394 92 300 92Z`);

    // Mouth. The upper lip hangs from the skull and barely moves; the lower lip rides the jaw.
    const cx = 300, top = 404;
    const half = 55 + q.wide * 15 - q.round * 25 + smile * 9 - q.open * 4;
    const gap = Math.max(0, q.open * 60 * (1 - q.round * 0.22) * (1 - q.press) - q.tuck * 6);
    const full = 1 + q.round * 0.35 - q.press * 0.42 - q.wide * 0.1;
    const upH = 13 * full, loH = 17 * full * (1 - q.tuck * 0.5);
    const cornerY = top + gap * 0.36 - smile * 13 + 1;
    const inHalf = half * lerp(0.8, 0.66, q.round) ;
    const uy = top - gap * 0.12 - q.round * 2 - q.tuck * 6, ly = top + gap * 0.88;
    const L = cx - half, R = cx + half, il = cx - inHalf, ir = cx + inHalf;
    const peak = half * lerp(0.3, 0.42, q.round);
    const bow = lerp(4, 1.5, q.round);

    // A round mouth bulges near its corners; a spread one tapers.
    const k = lerp(0.52, 0.86, Math.min(1, q.round + q.open * 0.3));
    const upperIn = `C${n(cx - inHalf * k)} ${n(uy)} ${n(cx - inHalf * 0.35)} ${n(uy)} ${cx} ${n(uy + 1)} C${n(cx + inHalf * 0.35)} ${n(uy)} ${n(cx + inHalf * k)} ${n(uy)} ${n(ir)} ${n(cornerY)}`;
    const lowerIn = `C${n(cx + inHalf * k)} ${n(ly)} ${n(cx + inHalf * 0.4)} ${n(ly)} ${cx} ${n(ly)} C${n(cx - inHalf * 0.4)} ${n(ly)} ${n(cx - inHalf * k)} ${n(ly)} ${n(il)} ${n(cornerY)}`;
    const inner = `M${n(il)} ${n(cornerY)} ${upperIn} ${lowerIn}Z`;
    set('hole', inner); set('clip', inner);

    set('upper', `M${n(L)} ${n(cornerY)} C${n(cx - half * 0.72)} ${n(uy - upH * 0.55)} ${n(cx - peak * 1.5)} ${n(uy - upH - bow)} ${n(cx - peak * 0.62)} ${n(uy - upH - bow)} Q${n(cx - peak * 0.2)} ${n(uy - upH - bow)} ${cx} ${n(uy - upH + bow * 0.6)} Q${n(cx + peak * 0.2)} ${n(uy - upH - bow)} ${n(cx + peak * 0.62)} ${n(uy - upH - bow)} C${n(cx + peak * 1.5)} ${n(uy - upH - bow)} ${n(cx + half * 0.72)} ${n(uy - upH * 0.55)} ${n(R)} ${n(cornerY)} L${n(ir)} ${n(cornerY)} C${n(cx + inHalf * k)} ${n(uy)} ${n(cx + inHalf * 0.35)} ${n(uy)} ${cx} ${n(uy + 1)} C${n(cx - inHalf * 0.35)} ${n(uy)} ${n(cx - inHalf * k)} ${n(uy)} ${n(il)} ${n(cornerY)}Z`);
    const lb = ly + loH, lk = lerp(0.66, 0.9, q.round);
    set('lower', `M${n(L)} ${n(cornerY)} L${n(il)} ${n(cornerY)} C${n(cx - inHalf * k)} ${n(ly)} ${n(cx - inHalf * 0.4)} ${n(ly)} ${cx} ${n(ly)} C${n(cx + inHalf * 0.4)} ${n(ly)} ${n(cx + inHalf * k)} ${n(ly)} ${n(ir)} ${n(cornerY)} L${n(R)} ${n(cornerY)} C${n(cx + half * lk)} ${n(lerp(cornerY, lb, 0.86))} ${n(cx + half * 0.42)} ${n(lb)} ${cx} ${n(lb)} C${n(cx - half * 0.42)} ${n(lb)} ${n(cx - half * lk)} ${n(lerp(cornerY, lb, 0.86))} ${n(L)} ${n(cornerY)}Z`);

    // Teeth: the upper row is fixed to the skull, the lower row comes up to meet it on s, t and sh.
    const biteY = uy + Math.min(13, 5 + gap * 0.3 + q.wide * 3) * (1 - q.round * 0.45);
    set('upTeeth', `M${n(il)} ${n(uy - 14)} H${n(ir)} V${n(biteY - 4)} Q${cx} ${n(biteY + 3)} ${n(il)} ${n(biteY - 4)}Z`);
    set('gaps', [-2.5, -1.5, -0.5, 0.5, 1.5, 2.5].map((i) => `M${n(cx + i * 11)} ${n(uy - 4)} V${n(biteY - Math.abs(i) * 0.8)}`).join(' '));
    const lowTop = lerp(ly - 5 + (1 - q.open) * 3, biteY + 1.5, q.teeth);
    set('lowTeeth', `M${n(il)} ${n(lowTop + 3)} Q${cx} ${n(lowTop - 2)} ${n(ir)} ${n(lowTop + 3)} V${n(ly + 14)} H${n(il)}Z`);
    const bedY = lerp(ly + 6, ly - gap * 0.34, Math.min(1, q.open * 1.3) * (1 - q.teeth));
    set('bed', `M${n(cx - inHalf * 0.8)} ${n(ly + 16)} Q${n(cx - inHalf * 0.5)} ${n(bedY)} ${cx} ${n(bedY + 3)} Q${n(cx + inHalf * 0.5)} ${n(bedY)} ${n(cx + inHalf * 0.8)} ${n(ly + 16)}Z`);
    const lift = q.tip * (1 - q.teeth * 0.7);
    const tipY = lerp(ly + 14, biteY - 2, lift), tw = inHalf * 0.5;
    set('tip', `M${n(cx - tw)} ${n(ly + 14)} C${n(cx - tw)} ${n(lerp(ly + 14, tipY, 0.8))} ${n(cx - tw * 0.6)} ${n(tipY)} ${cx} ${n(tipY)} C${n(cx + tw * 0.6)} ${n(tipY)} ${n(cx + tw)} ${n(lerp(ly + 14, tipY, 0.8))} ${n(cx + tw)} ${n(ly + 14)}Z`);

    // "th": the tongue comes out between the teeth, over the lower lip.
    const out = q.tongue, tg = 25, ty = biteY - 1, tb = lerp(ty, ly + 8, out);
    p.tongue.style.opacity = out > 0.15 ? Math.min(1, (out - 0.15) * 3) : 0;
    set('tongue', `M${cx - tg} ${n(ty)} H${cx + tg} C${cx + tg + 1} ${n(lerp(ty, tb, 0.8))} ${cx + 14} ${n(tb)} ${cx} ${n(tb)} C${cx - 14} ${n(tb)} ${cx - tg - 1} ${n(lerp(ty, tb, 0.8))} ${cx - tg} ${n(ty)}Z`);

    // f and v: the upper teeth rest on the lower lip, which is what separates them from p, b and m.
    p.bite.style.opacity = Math.max(0, q.tuck * 1.6 - 0.6);
    const bw = half * 0.56, bb = uy + 13;
    set('biteTeeth', `M${n(cx - bw)} ${n(uy - 3)} H${n(cx + bw)} Q${n(cx + bw * 0.9)} ${n(bb - 2)} ${n(cx + bw * 0.6)} ${n(bb - 1)} Q${cx} ${n(bb + 3)} ${n(cx - bw * 0.6)} ${n(bb - 1)} Q${n(cx - bw * 0.9)} ${n(bb - 2)} ${n(cx - bw)} ${n(uy - 3)}Z`);
    set('biteGaps', [-2, -1, 0, 1, 2].map((i) => `M${n(cx + i * 10)} ${n(uy - 2)} V${n(bb - 0.5)}`).join(' '));

    // Closed lips show a single dark line, pressed firmer for p, b, m.
    p.seam.style.opacity = (gap < 5 ? 1 - gap / 5 : 0) * (1 - q.tuck);
    p.seam.setAttribute('stroke-width', n(2.4 + q.press * 1.8));
    set('seam', `M${n(L + 4)} ${n(cornerY)} Q${n(cx - half * 0.4)} ${n(uy + 1)} ${cx} ${n(uy + 2)} Q${n(cx + half * 0.4)} ${n(uy + 1)} ${n(R - 4)} ${n(cornerY)}`);
    p.shine.style.opacity = 0.6 * (1 - q.tuck) * (1 - q.press * 0.7);
    set('shine', `M${n(cx - half * 0.26)} ${n(ly + loH * 0.42)} Q${cx} ${n(ly + loH * 0.52)} ${n(cx + half * 0.26)} ${n(ly + loH * 0.42)}`);
    set('shadow', `M${n(cx - half * 0.6)} ${n(lb + 1)} Q${cx} ${n(lb + 13)} ${n(cx + half * 0.6)} ${n(lb + 1)} Q${cx} ${n(lb + 5)} ${n(cx - half * 0.6)} ${n(lb + 1)}Z`);
    set('chinLine', `M276 ${n(lb + 22)} Q300 ${n(lb + 17)} 324 ${n(lb + 22)}`);

    // Folds beside the nose deepen with a smile and with spread lips.
    const f = Math.max(0, smile) * 9 + q.wide * 6 - q.round * 7;
    set('foldL', `M262 340 C${n(242 - f)} 356 ${n(234 - f)} 374 ${n(232 - f)} ${n(394 - smile * 5)}`);
    set('foldR', `M338 340 C${n(358 + f)} 356 ${n(366 + f)} 374 ${n(368 + f)} ${n(394 - smile * 5)}`);
    const cheek = n(352 - s.smile * 9); p.blushL.setAttribute('cy', cheek); p.blushR.setAttribute('cy', cheek);

    // Eyes and brows.
    const shut = Math.min(1, Math.max(0, blink + s.lid * (1 - blink)));
    const upY = lerp(250, 290, shut), loY = 298 - s.smile * 4;
    for (const [side, x, o] of [['L', 220, -1], ['R', 380, 1]]) {
      const lid = `M${x - 29} 283 C${x - 18} ${n(upY)} ${x + 18} ${n(upY)} ${x + 29} 283`;
      set(`eyeClip${side}`, `${lid} C${x + 16} ${n(loY)} ${x - 16} ${n(loY)} ${x - 29} 283Z`);
      set(`lid${side}`, lid);
      set(`crease${side}`, `M${x - 26} ${n(270 - (1 - shut) * 5)} C${x - 14} ${n(upY - 9)} ${x + 14} ${n(upY - 9)} ${x + 26} ${n(270 - (1 - shut) * 5)}`);
      p[`iris${side}`].setAttribute('transform', `translate(${n(x + s.gx * 9)} ${n(276 + s.gy * 6)})`);
      const by = 226 - s.brow * 11, inner = x - o * 30, outer = x + o * 36;
      set(`brow${side}`, `M${inner} ${n(by + 4 - s.knit * 9)} Q${x} ${n(by - 11 + s.knit * 5)} ${outer} ${n(by + 7)}`);
    }
  }
}
export { MOODS };
