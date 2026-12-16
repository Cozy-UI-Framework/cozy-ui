export type Rate = 24 | 30 | 60;
export type Span = { from: number; until: number };
export function frameTime(frame: number, fps: Rate) {
  if (![24, 30, 60].includes(fps) || !Number.isInteger(frame) || frame < 0)
    throw RangeError("Invalid frame or fps");
  return frame / fps;
}
export function active(frame: number, span: Span) {
  return frame >= span.from && frame < span.until;
}
export function ramp(frame: number, from: number, until: number) {
  const t = Math.max(
    0,
    Math.min(1, (frame - from) / Math.max(1, until - from)),
  );
  return t * t * (3 - 2 * t);
}
export type AudioTrackSpec = Span & {
  samples: Float32Array;
  trim?: number;
  fadeIn?: number;
  fadeOut?: number;
  gain?: number;
};
/** Mono PCM at the output rate. Offsets and fades use frames. Clips end exclusively. */
export function mixAudio(
  tracks: readonly AudioTrackSpec[],
  frames: number,
  fps: Rate,
  rate = 48000,
) {
  frameTime(frames, fps);
  if (
    frames > fps * 120 ||
    !Number.isInteger(rate) ||
    rate < 8000 ||
    rate > 96000 ||
    tracks.length > 32
  )
    throw RangeError("Audio budget exceeded");
  const sample = (f: number) => Math.round((f * rate) / fps);
  const out = new Float32Array(sample(frames));
  for (const {
    samples,
    from,
    until,
    trim = 0,
    fadeIn = 0,
    fadeOut = 0,
    gain = 1,
  } of tracks) {
    for (const f of [from, until, trim, fadeIn, fadeOut]) frameTime(f, fps);
    if (until <= from || !Number.isFinite(gain) || gain < 0)
      throw RangeError("Invalid audio clip");
    const start = sample(from),
      offset = sample(trim),
      end = Math.min(
        out.length,
        sample(until),
        start + samples.length - offset,
      );
    for (let i = start; i < end; i++) {
      const env = Math.min(
        1,
        fadeIn ? (i - start) / sample(fadeIn) : 1,
        fadeOut ? (end - 1 - i) / sample(fadeOut) : 1,
      );
      out[i] += samples[offset + i - start] * env * gain;
    }
  }
  return out.map((v) =>
    Number.isFinite(v) ? Math.max(-1, Math.min(1, v)) : 0,
  );
}
