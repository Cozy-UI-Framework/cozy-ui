// Synthesizes every sound of the Paper video from nothing but arithmetic (no samples, no MIDI, no licences):
// pencil sketching and hatching, a paper press, a page turn, a woody pop, a kalimba coin, a glass shimmer, an end chime
// and a 40 s cozy acoustic loop (nylon guitar, kalimba, upright bass, brushes, a warm pad, a small room).
// Writes 16-bit 44.1 kHz stereo WAV files to public/paper/.
import { mkdirSync, writeFileSync } from "node:fs";

const SR = 44100;
const out = new URL("../public/paper/", import.meta.url);
mkdirSync(out, { recursive: true });

function wav(name, L, R = L) {
  const n = L.length, buf = Buffer.alloc(44 + n * 4);
  buf.write("RIFF", 0); buf.writeUInt32LE(36 + n * 4, 4); buf.write("WAVE", 8); buf.write("fmt ", 12);
  buf.writeUInt32LE(16, 16); buf.writeUInt16LE(1, 20); buf.writeUInt16LE(2, 22); buf.writeUInt32LE(SR, 24);
  buf.writeUInt32LE(SR * 4, 28); buf.writeUInt16LE(4, 32); buf.writeUInt16LE(16, 34); buf.write("data", 36); buf.writeUInt32LE(n * 4, 40);
  for (let i = 0; i < n; i++) {
    buf.writeInt16LE(Math.round(Math.max(-1, Math.min(1, L[i])) * 32767), 44 + i * 4);
    buf.writeInt16LE(Math.round(Math.max(-1, Math.min(1, R[i])) * 32767), 46 + i * 4);
  }
  writeFileSync(new URL(name, out), buf);
}
const len = (s) => new Float32Array(Math.round(s * SR));
let seed = 11;
const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647) * 2 - 1;
const peak = (...chs) => chs.reduce((m, a) => a.reduce((mm, v) => Math.max(mm, Math.abs(v)), m), 0);
const normalize = (target, ...chs) => { const m = peak(...chs) || 1; for (const a of chs) for (let i = 0; i < a.length; i++) a[i] *= target / m; };
const hz = (m) => 440 * 2 ** ((m - 69) / 12);
const TAU = Math.PI * 2;

/** RBJ biquad, run in place. type: lp | hp | bp. f may be a function of the sample index (a sweep). */
function biquad(a, type, f, q = 0.707) {
  let x1 = 0, x2 = 0, y1 = 0, y2 = 0, last = -1, b0, b1, b2, a1, a2;
  const set = (fc) => {
    const w = (TAU * Math.min(fc, SR * 0.45)) / SR, cs = Math.cos(w), al = Math.sin(w) / (2 * q);
    let n0, n1, n2;
    if (type === "lp") { n0 = (1 - cs) / 2; n1 = 1 - cs; n2 = n0; } else if (type === "hp") { n0 = (1 + cs) / 2; n1 = -(1 + cs); n2 = n0; } else { n0 = al; n1 = 0; n2 = -al; }
    const d0 = 1 + al; b0 = n0 / d0; b1 = n1 / d0; b2 = n2 / d0; a1 = (-2 * cs) / d0; a2 = (1 - al) / d0;
  };
  for (let i = 0; i < a.length; i++) {
    if (typeof f === "function") { if ((i & 31) === 0) { const fc = f(i); if (fc !== last) { set(fc); last = fc; } } } else if (last < 0) { set(f); last = f; }
    const x = a[i], y = b0 * x + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2;
    x2 = x1; x1 = x; y2 = y1; y1 = y; a[i] = y;
  }
  return a;
}
const noise = (s) => len(s).map(() => rnd());

// ---------------------------------------------------------------- pencil
/** Graphite on paper: bright filtered noise shaped by the strokes, with the tooth of the paper as tiny crackles. */
function pencil(seconds, { rate, smooth, bright, crackle }) {
  const a = noise(seconds);
  biquad(a, "bp", bright, 0.9); biquad(a, "hp", 1400);
  const env = len(seconds);
  let t = 0;
  while (t < seconds) {   // strokes: each a bump, the return stroke lighter, never perfectly even
    const d = (1 / rate) * (0.75 + 0.5 * Math.abs(rnd())), amp = 0.65 + 0.35 * Math.abs(rnd());
    for (let k = 0; k < 2; k++) {
      const s0 = Math.round((t + (k * d) / 2) * SR), n = Math.round((d / 2) * SR), w = k ? 0.55 : 1;
      for (let j = 0; j < n && s0 + j < env.length; j++) { const u = j / n; env[s0 + j] = Math.max(env[s0 + j], amp * w * Math.sin(Math.PI * u) ** smooth); }
    }
    t += d;
  }
  for (let i = 0; i < a.length; i++) a[i] *= env[i];
  for (let i = 0; i < a.length; i++) if (Math.abs(rnd()) > 1 - crackle) { const v = rnd() * env[i]; for (let j = 0; j < 40 && i + j < a.length; j++) a[i + j] += v * Math.exp(-j / 6) * 0.9; }
  const fade = Math.round(0.03 * SR); for (let i = 0; i < fade; i++) { a[i] *= i / fade; a[a.length - 1 - i] *= i / fade; }
  return a;
}
// Long takes (8 s and 10 s): every drawing in the video starts somewhere else in them, so no two sound alike. The two channels
// are the same strokes on a slightly different patch of paper (no delayed copy: that read as an echo).
const stereoPencil = (seconds, o) => { const s0 = seed; const L = pencil(seconds, o); seed = s0; const env = pencil(seconds, { ...o, crackle: 0 }); const R = Float32Array.from(L); for (let i = 0; i < R.length; i++) R[i] = 0.7 * L[i] + 0.3 * env[i]; return [L, R]; };
{ const [L, R] = stereoPencil(8, { rate: 3.2, smooth: 1.5, bright: 3600, crackle: 0.0012 }); normalize(0.6, L, R); wav("sketch.wav", L, R); }
{ const [L, R] = stereoPencil(10, { rate: 10, smooth: 0.8, bright: 4600, crackle: 0.002 }); normalize(0.6, L, R); wav("hatch.wav", L, R); }

// ---------------------------------------------------------------- one-shots
// tap: a press on a paper sheet over card: a soft low thump and a light crinkle
{ const a = len(0.22), c = noise(0.22); biquad(c, "bp", 2600, 1.2);
  for (let i = 0; i < a.length; i++) { const t = i / SR; a[i] = Math.sin(TAU * (120 + 60 * Math.exp(-t * 40)) * t) * Math.exp(-t * 28) * 0.9 + c[i] * Math.exp(-t * 55) * 0.45; }
  const lp = biquad(noise(0.22), "lp", 500); for (let i = 0; i < a.length; i++) a[i] += lp[i] * Math.exp(-i / SR * 60) * 0.5;
  normalize(0.75, a); wav("tap.wav", a); }
// page: a sheet turned over: an airy swell that flutters, sweeping up
{ const s = 0.7, L = noise(s), R = noise(s);
  const sweep = (i) => 700 + 2600 * Math.sin((Math.PI * i) / (s * SR)) ** 2;
  biquad(L, "bp", sweep, 0.8); biquad(R, "bp", sweep, 0.8);
  for (let i = 0; i < L.length; i++) { const t = i / s / SR, env = Math.sin(Math.PI * t) ** 2, flutter = 0.65 + 0.35 * Math.sin(TAU * (34 - 20 * t) * (i / SR)); L[i] *= env * flutter; R[i] *= env * (0.65 + 0.35 * Math.sin(TAU * (31 - 18 * t) * (i / SR) + 1)); }
  normalize(0.45, L, R); wav("page.wav", L, R); }
// pop: a woody bubble with a marimba note under it
{ const a = len(0.4); let ph = 0;
  for (let i = 0; i < a.length; i++) { const t = i / SR; ph += (TAU * (300 + 520 * Math.min(1, t / 0.05))) / SR;
    a[i] = Math.sin(ph) * Math.exp(-t * 30) * 0.7 + (Math.sin(TAU * 784 * t) + 0.25 * Math.sin(TAU * 784 * 3.93 * t) * Math.exp(-t * 40)) * Math.exp(-t * 9) * 0.5; }
  normalize(0.5, a); wav("pop.wav", a); }
// kalimba: a struck tine: the fundamental, a quick inharmonic overtone and a little click
const tine = (f, t) => t < 0 ? 0 : (Math.sin(TAU * f * t) + 0.32 * Math.sin(TAU * f * 5.4 * t) * Math.exp(-t * 26) + 0.12 * Math.sin(TAU * f * 2 * t) * Math.exp(-t * 6)) * Math.exp(-t * 3.2) * Math.min(1, t * 900);
// coin: two kalimba notes up a fourth
{ const L = len(1.1), R = len(1.1);
  for (let i = 0; i < L.length; i++) { const t = i / SR; const v = tine(hz(84), t) * 0.7 + tine(hz(89), t - 0.08); L[i] = v; R[i] = v * 0.9; }
  normalize(0.5, L, R); wav("coin.wav", L, R); }
// glass: a soft shimmer of high partials, swelling in
{ const L = len(1.2), R = len(1.2), parts = [1568, 2093, 2637, 3136, 3951];
  for (let i = 0; i < L.length; i++) { const t = i / SR, env = Math.min(1, t / 0.12) * Math.exp(-t * 2.6);
    let l = 0, r = 0; parts.forEach((f, k) => { const tr = 1 + 0.5 * Math.sin(TAU * (5 + k) * t + k); l += Math.sin(TAU * f * t) * tr / (k + 1); r += Math.sin(TAU * f * 1.002 * t + k) * tr / (k + 1); });
    L[i] = l * env; R[i] = r * env; }
  normalize(0.35, L, R); wav("glass.wav", L, R); }
// draw: a piece drawn in without the pencil: a soft airy rise, like a sheet slid into the light
{ const s = 1.6, L = noise(s), R = noise(s);
  const sweep = (i) => 500 + 1800 * (i / (s * SR));
  biquad(L, "bp", sweep, 0.7); biquad(R, "bp", sweep, 0.7);
  for (let i = 0; i < L.length; i++) { const t = i / (s * SR), env = Math.sin(Math.PI * t) ** 1.5; const tone = Math.sin(TAU * hz(76) * (i / SR)) * 0.05 + Math.sin(TAU * hz(83) * (i / SR)) * 0.03; L[i] = (L[i] + tone) * env; R[i] = (R[i] + tone) * env; }
  normalize(0.35, L, R); wav("draw.wav", L, R); }
// chime: the end card: a kalimba arpeggio up a C major ninth
{ const L = len(2.6), R = len(2.6), notes = [72, 76, 79, 83, 86];
  for (let i = 0; i < L.length; i++) { const t = i / SR; let l = 0, r = 0;
    notes.forEach((m, k) => { const v = tine(hz(m), t - k * 0.11) * (1 - k * 0.1); const pan = 0.5 + (k - 2) * 0.15; l += v * (1 - pan); r += v * pan; });
    L[i] = l; R[i] = r; }
  normalize(0.5, L, R); wav("chime.wav", L, R); }

// ---------------------------------------------------------------- music: 88 bpm, Cmaj9 · Am9 · Fmaj9 · G6, 14 bars
{
  const bpm = 88, beat = 60 / bpm, bar = beat * 4, bars = 15, dur = bars * bar + 3;
  const L = len(dur), R = len(dur), sendL = len(dur), sendR = len(dur);
  const chords = [[48, 55, 59, 62, 64], [45, 52, 55, 59, 60], [41, 48, 52, 55, 57], [43, 50, 55, 57, 59]];
  const roots = [36, 33, 29, 31];
  const add = (buf, i0, v) => { if (i0 >= 0 && i0 < buf.length) buf[i0] += v; };
  // nylon guitar: Karplus-Strong, fingerpicked eighths (thumb on the root, fingers on the upper notes)
  const pick = (t0, m, vel, pan) => {
    const f = hz(m), period = SR / f, N = Math.floor(period), frac = period - N;
    const ring = new Float32Array(N + 2); for (let k = 0; k < ring.length; k++) ring[k] = rnd() * vel;
    biquad(ring, "lp", 2400 + vel * 1500);
    const st = Math.round(t0 * SR), n = Math.round(2.4 * SR); let p = 0, prev = 0;
    for (let j = 0; j < n; j++) {
      const a = ring[p], b = ring[(p + 1) % ring.length], v = a + (b - a) * frac;
      ring[p] = 0.4985 * (v + prev) * 0.999; prev = v; p = (p + 1) % ring.length;
      const o = v * 0.5; add(L, st + j, o * (1 - pan)); add(R, st + j, o * pan); add(sendL, st + j, o * 0.25); add(sendR, st + j, o * 0.25);
    }
  };
  const pattern = [0, 3, 2, 4, 1, 3, 2, 4];
  for (let b = 0; b < bars; b++) {
    const c = chords[b % 4], t0 = b * bar;
    pattern.forEach((idx, s) => {
      const swing = s % 2 ? beat * 0.08 : 0, human = rnd() * 0.008;
      pick(t0 + (s * beat) / 2 + swing + human, c[idx] + 12 * (idx === 0 ? 0 : 0), s % 4 === 0 ? 0.9 : 0.6, 0.35 + 0.3 * (idx / 4));
    });
  }
  // kalimba melody: a small tune over every four bars
  const tune = [[0, 76, 1], [1, 79, 0.5], [1.5, 81, 0.5], [2, 79, 1], [3, 76, 1], [4, 72, 1], [5, 74, 0.5], [5.5, 76, 1.5], [7, 79, 1],
    [8, 81, 1], [9, 79, 0.5], [9.5, 76, 0.5], [10, 74, 1.5], [12, 72, 1], [13, 74, 1], [14, 76, 2]];
  for (let b = 2; b < bars - 1; b += 4) for (const [at, m, ] of tune) {
    const t0 = b * bar + at * beat, st = Math.round(t0 * SR), n = Math.round(1.8 * SR);
    for (let j = 0; j < n; j++) { const t = j / SR, v = tine(hz(m), t) * 0.16;
      add(L, st + j, v * 0.65); add(R, st + j, v * 0.5); add(sendL, st + j, v * 0.5); add(sendR, st + j, v * 0.5); }
  }
  // upright bass: a round pluck on 1 and 3, a passing note into the next bar
  for (let b = 0; b < bars; b++) {
    const r = roots[b % 4], next = roots[(b + 1) % 4];
    [[0, r, 1], [2, r + 7, 0.75], [3.5, next + (next > r ? -1 : 1), 0.55]].forEach(([at, m, vel]) => {
      const st = Math.round((b * bar + at * beat) * SR), n = Math.round(beat * 1.6 * SR), f = hz(m);
      for (let j = 0; j < n; j++) { const t = j / SR, env = Math.min(1, t * 300) * Math.exp(-t * 2.4) * vel;
        const v = (Math.sin(TAU * f * t) + 0.3 * Math.sin(TAU * 2 * f * t) * Math.exp(-t * 6) + 0.1 * Math.sin(TAU * 3 * f * t) * Math.exp(-t * 12)) * env * 0.22;
        add(L, st + j, v); add(R, st + j, v); }
    });
  }
  // brushes: a swish on 2 and 4, a soft felt kick on 1, a light tap on the off-beats
  for (let k = 0; k < bars * 4; k++) {
    const t0 = k * beat, st = Math.round(t0 * SR);
    if (k % 2 === 1) { const s = noise(0.28); biquad(s, "bp", 3200, 0.6); for (let j = 0; j < s.length; j++) { const t = j / SR, v = s[j] * Math.min(1, t / 0.03) * Math.exp(-t * 11) * 0.12; add(L, st + j, v * 0.8); add(R, st + j, v); add(sendL, st + j, v * 0.3); add(sendR, st + j, v * 0.3); } }
    if (k % 4 === 0) for (let j = 0; j < 0.3 * SR; j++) { const t = j / SR, v = Math.sin(TAU * (48 + 40 * Math.exp(-t * 25)) * t) * Math.exp(-t * 10) * 0.17; add(L, st + j, v); add(R, st + j, v); }
    const off = Math.round((t0 + beat * 0.5 + beat * 0.08) * SR), tp = noise(0.05); biquad(tp, "hp", 6000);
    for (let j = 0; j < tp.length; j++) { const v = tp[j] * Math.exp(-j / SR * 80) * 0.045; add(L, off + j, v); add(R, off + j, v * 0.7); }
  }
  // warm pad: a few soft harmonics per note, slow in and out, a little detuned
  for (let i = 0; i < L.length; i++) {
    const t = i / SR, b = Math.min(bars - 1, Math.floor(t / bar)), c = chords[b % 4], tb = t - b * bar;
    const env = Math.min(1, tb / 0.9) * Math.min(1, (bar - tb) / 0.5 + 0.25) * (t < bars * bar ? 1 : Math.max(0, 1 - (t - bars * bar) / 2));
    let l = 0, r = 0;
    for (let k = 1; k < c.length; k++) { const f = hz(c[k]); l += Math.sin(TAU * f * t) + 0.25 * Math.sin(TAU * 2 * f * t); r += Math.sin(TAU * f * 1.004 * t + k) + 0.25 * Math.sin(TAU * 2 * f * 1.004 * t); }
    L[i] += l * env * 0.012; R[i] += r * env * 0.012; sendL[i] += l * env * 0.01; sendR[i] += r * env * 0.01;
  }
  // a small wooden room: Schroeder reverb on the send (four combs and two allpasses per side)
  const reverb = (inp, offs) => {
    const outp = len(dur);
    for (const d of [1557, 1617, 1491, 1422].map((x) => x + offs)) { const buf = new Float32Array(d); let p = 0, lp = 0;
      for (let i = 0; i < inp.length; i++) { const y = buf[p]; lp = y * 0.6 + lp * 0.4; buf[p] = inp[i] + lp * 0.8; p = (p + 1) % d; outp[i] += y * 0.25; } }
    for (const d of [225, 556].map((x) => x + offs)) { const buf = new Float32Array(d); let p = 0;
      for (let i = 0; i < outp.length; i++) { const bv = buf[p], y = -outp[i] + bv; buf[p] = outp[i] + bv * 0.5; p = (p + 1) % d; outp[i] = y; } }
    return outp;
  };
  const wl = reverb(sendL, 0), wr = reverb(sendR, 23);
  for (let i = 0; i < L.length; i++) { L[i] += wl[i] * 0.55; R[i] += wr[i] * 0.55; }
  // the room's own air and the odd crackle of an old record, very low
  const air = noise(dur); biquad(air, "lp", 1800);
  for (let i = 0; i < L.length; i++) { const c = Math.abs(rnd()) > 0.99993 ? rnd() * 0.08 : 0; L[i] += air[i] * 0.004 + c; R[i] += air[i] * 0.004 + c * 0.6; }
  // a gentle glue: soft saturation, then fades
  for (let i = 0; i < L.length; i++) { L[i] = Math.tanh(L[i] * 1.6) / 1.6; R[i] = Math.tanh(R[i] * 1.6) / 1.6; }
  for (let i = 0; i < L.length; i++) { const t = i / SR, f = Math.min(1, t / 1.5) * Math.min(1, (dur - t) / 3); L[i] *= f; R[i] *= f; }
  normalize(0.62, L, R);
  wav("music.wav", L, R);
}
console.log("audio: sketch, hatch, tap, page, pop, coin, glass, draw, chime, music -> video/public/paper/");
