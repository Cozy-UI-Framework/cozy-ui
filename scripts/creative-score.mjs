// An original, offline chime score. Every clip starts on the same timeline as the picture.
import { mixAudio } from "../src/creative/time.ts";
import { writeFileSync } from "node:fs";
const rate = 48000;
function bell(f) {
  return Float32Array.from({ length: rate * 2 }, (_, i) => {
    const t = i / rate,
      p = 2 * Math.PI * f * t;
    return (
      0.19 *
      Math.min(1, t * 80) *
      Math.exp(-3 * t) *
      (Math.sin(p) + 0.32 * Math.sin(2.01 * p) + 0.08 * Math.sin(4.03 * p))
    );
  });
}
const notes = [
  392, 493.88, 587.33, 739.99, 659.25, 587.33, 493.88, 440, 329.63, 392, 493.88,
  587.33, 659.25, 587.33, 440, 493.88, 392, 587.33, 783.99,
];
const clips = notes.map((n, i) => ({
  samples: bell(n),
  from: i * 15,
  until: Math.min(300, i * 15 + 60),
  fadeOut: 6,
}));
const pcm = mixAudio(clips, 300, 30, rate);
writeFileSync(process.argv[2], new Uint8Array(pcm.buffer));
