// Synthesizes every sound in the video (no samples, no licences): UI clicks, pops,
// a coin chime, typing, a whoosh, an end chime and a 38 s warm lo-fi loop.
// Writes 16-bit 44.1 kHz WAV files to public/.
import { writeFileSync, mkdirSync } from "node:fs";

const SR = 44100;
const out = new URL("../public/", import.meta.url);
mkdirSync(out, { recursive: true });

function wav(name, left, right = left) {
  const n = left.length, buf = Buffer.alloc(44 + n * 4);
  buf.write("RIFF", 0); buf.writeUInt32LE(36 + n * 4, 4); buf.write("WAVE", 8); buf.write("fmt ", 12);
  buf.writeUInt32LE(16, 16); buf.writeUInt16LE(1, 20); buf.writeUInt16LE(2, 22); buf.writeUInt32LE(SR, 24);
  buf.writeUInt32LE(SR * 4, 28); buf.writeUInt16LE(4, 32); buf.writeUInt16LE(16, 34); buf.write("data", 36); buf.writeUInt32LE(n * 4, 40);
  for (let i = 0; i < n; i++) {
    buf.writeInt16LE(Math.round(Math.max(-1, Math.min(1, left[i])) * 32767), 44 + i * 4);
    buf.writeInt16LE(Math.round(Math.max(-1, Math.min(1, right[i])) * 32767), 46 + i * 4);
  }
  writeFileSync(new URL(name, out), buf);
}
const len = (s) => new Float32Array(Math.round(s * SR));
let seed = 7;
const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647) * 2 - 1;
const normalize = (a, peak) => { let m = 0; for (const v of a) m = Math.max(m, Math.abs(v)); for (let i = 0; i < a.length; i++) a[i] *= peak / (m || 1); return a; };

// click: soft plastic press (tick + thump)
{ const a = len(0.12); let lp = 0;
  for (let i = 0; i < a.length; i++) { const t = i / SR; lp += 0.35 * (rnd() - lp);
    a[i] = lp * Math.exp(-t * 90) * 0.6 + Math.sin(2 * Math.PI * 140 * t) * Math.exp(-t * 35) * 0.8 + Math.sin(2 * Math.PI * 1800 * t) * Math.exp(-t * 220) * 0.25; }
  wav("click.wav", normalize(a, 0.7)); }
// pop: bubbly up-sweep
{ const a = len(0.18); let ph = 0;
  for (let i = 0; i < a.length; i++) { const t = i / SR; ph += 2 * Math.PI * (380 + 900 * Math.min(1, t / 0.06)) / SR; a[i] = Math.sin(ph) * Math.exp(-t * 26); }
  wav("pop.wav", normalize(a, 0.55)); }
// coin: two bell tones
{ const a = len(0.7);
  for (let i = 0; i < a.length; i++) { const t = i / SR;
    const bell = (f, t0, d) => t < t0 ? 0 : (Math.sin(2 * Math.PI * f * (t - t0)) + 0.35 * Math.sin(2 * Math.PI * f * 2.76 * (t - t0))) * Math.exp(-(t - t0) * d);
    a[i] = bell(987.8, 0, 22) * 0.7 + bell(1318.5, 0.075, 6); }
  wav("coin.wav", normalize(a, 0.5)); }
// key: tiny typing tick
{ const a = len(0.05);
  for (let i = 0; i < a.length; i++) { const t = i / SR; a[i] = rnd() * Math.exp(-t * 260) * 0.7 + Math.sin(2 * Math.PI * 2600 * t) * Math.exp(-t * 400) * 0.3; }
  wav("key.wav", normalize(a, 0.35)); }
// whoosh: airy swell
{ const a = len(0.55); let lp = 0;
  for (let i = 0; i < a.length; i++) { const t = i / SR, k = 0.02 + 0.25 * Math.sin(Math.PI * t / 0.55); lp += k * (rnd() - lp); a[i] = lp * Math.sin(Math.PI * t / 0.55) ** 2; }
  wav("whoosh.wav", normalize(a, 0.4)); }
// chime: end-card sparkle arpeggio
{ const a = len(1.6), notes = [1046.5, 1318.5, 1568, 2093];
  for (let i = 0; i < a.length; i++) { const t = i / SR; let v = 0;
    notes.forEach((f, k) => { const t0 = k * 0.09; if (t > t0) v += Math.sin(2 * Math.PI * f * (t - t0)) * Math.exp(-(t - t0) * 3.2) * (1 - k * 0.12); });
    a[i] = v; }
  wav("chime.wav", normalize(a, 0.45)); }

// music: 92 bpm lo-fi, Fmaj7 Em7 Dm7 Cmaj7, soft pad + plucks + kick + shaker
{
  const dur = 38, L = len(dur), R = len(dur), bpm = 92, beat = 60 / bpm, bar = beat * 4;
  const hz = (m) => 440 * 2 ** ((m - 69) / 12);
  const chords = [[53, 57, 60, 64], [52, 55, 59, 62], [50, 53, 57, 60], [48, 52, 55, 59]];
  for (let i = 0; i < L.length; i++) {
    const t = i / SR, b = Math.floor(t / bar), c = chords[b % 4], tb = t - b * bar;
    const env = Math.min(1, tb / 0.6) * Math.min(1, (bar - tb) / 0.4 + 0.2);
    let pad = 0; c.forEach((m, k) => { const f = hz(m); pad += Math.sin(2 * Math.PI * f * t + k) + 0.5 * Math.sin(2 * Math.PI * f * 1.003 * t) + 0.15 * Math.sin(4 * Math.PI * f * t); });
    const bass = Math.sin(2 * Math.PI * hz(c[0] - 12) * t) * Math.min(1, tb / 0.05) * Math.exp(-(tb % (beat * 2)) * 1.2);
    const v = pad * 0.045 * env + bass * 0.16;
    L[i] += v; R[i] += v;
  }
  // plucks (Karplus-Strong), pentatonic over each chord
  const pattern = [0, 2, 3, 1, 2, 3, 0, 2];
  for (let s = 0; s * beat / 2 < dur - 0.5; s++) {
    if (s % 8 === 7) continue;
    const t0 = s * beat / 2, c = chords[Math.floor(t0 / bar) % 4], m = c[pattern[s % 8]] + 12 + (s % 16 === 4 ? 12 : 0);
    const period = Math.round(SR / hz(m)), ring = new Float32Array(period).map(() => rnd() * 0.5);
    const start = Math.round(t0 * SR), n = Math.round(1.2 * SR), pan = 0.5 + 0.3 * Math.sin(s);
    for (let j = 0, p = 0; j < n && start + j < L.length; j++) {
      const nx = (p + 1) % period, v = ring[p]; ring[p] = 0.996 * 0.5 * (ring[p] + ring[nx]); p = nx;
      L[start + j] += v * 0.22 * (1 - pan); R[start + j] += v * 0.22 * pan;
    }
  }
  // kick on 1 and 3, shaker on off-beats
  for (let k = 0; k * beat < dur; k++) {
    const st = Math.round(k * beat * SR);
    if (k % 2 === 0) for (let j = 0; j < 0.3 * SR && st + j < L.length; j++) { const t = j / SR, v = Math.sin(2 * Math.PI * (50 + 70 * Math.exp(-t * 30)) * t) * Math.exp(-t * 9) * 0.32; L[st + j] += v; R[st + j] += v; }
    const sh = Math.round((k + 0.5) * beat * SR); let hp = 0, prev = 0;
    for (let j = 0; j < 0.06 * SR && sh + j < L.length; j++) { const x = rnd(); hp = 0.85 * (hp + x - prev); prev = x; const v = hp * Math.exp(-j / SR * 70) * 0.05; L[sh + j] += v * 0.7; R[sh + j] += v; }
  }
  for (let i = 0; i < L.length; i++) { const t = i / SR, f = Math.min(1, t / 1.2) * Math.min(1, (dur - t) / 2.5); L[i] *= f; R[i] *= f; }
  let m = 0; for (let i = 0; i < L.length; i++) m = Math.max(m, Math.abs(L[i]), Math.abs(R[i]));
  for (let i = 0; i < L.length; i++) { L[i] *= 0.6 / m; R[i] *= 0.6 / m; }
  wav("music.wav", L, R);
}
console.log("audio: click, pop, coin, key, whoosh, chime, music -> video/public/");
