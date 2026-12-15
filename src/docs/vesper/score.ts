import type { Cue } from "./duel";
// A small synthesized ensemble. Bell partials deliberately stray from the harmonic series.
export function score() {
  const ctx = new AudioContext(),
    out = ctx.createGain(),
    limiter = ctx.createDynamicsCompressor();
  out.gain.value = 0.26;
  out.connect(limiter);
  limiter.connect(ctx.destination);
  function tone(
    hz: number,
    len: number,
    volume: number,
    attack = 0.01,
    delay = 0,
    end = hz,
  ) {
    const o = ctx.createOscillator(),
      gain = ctx.createGain(),
      t = ctx.currentTime + delay;
    o.frequency.setValueAtTime(hz, t);
    o.frequency.exponentialRampToValueAtTime(end, t + len);
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(volume, t + attack);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + len);
    o.connect(gain);
    gain.connect(out);
    o.start(t);
    o.stop(t + len);
  }
  function bell(f: number) {
    [1, 2.01, 2.72, 4.15, 5.43].forEach((k, i) =>
      tone(f * k, 3.8 - i * 0.48, 0.38 / (1 + i)),
    );
  }
  let step = 0;
  function bar() {
    if (ctx.state === "suspended") return;
    const root = [146.83, 130.81, 110, 116.54, 98, 110, 138.59, 146.83][
      step % 8
    ];
    if (step % 8 === 0) bell(root);
    tone(root / 2, 4, 0.48, 0.32);
    for (const k of [1, 1.5, 2, 3, 4, 6])
      for (const d of [-0.65, 0.65])
        tone(k * root + d, 4, 0.095 / Math.sqrt(k), 0.85);
    [1, 1.5, 2, step % 2 ? 2.4 : 3].forEach((k, i) => {
      tone(root * k, 1.8, 0.27, 0.007, i * 0.45);
      tone(root * k * 2.003, 0.8, 0.07, 0.006, i * 0.45);
    });
    step++;
  }
  const paper = ctx.createBuffer(
    1,
    Math.ceil(ctx.sampleRate * 0.32),
    ctx.sampleRate,
  );
  const samples = paper.getChannelData(0);
  for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
  function rustle(length: number, pitch: number) {
    const src = ctx.createBufferSource(),
      filter = ctx.createBiquadFilter(),
      gain = ctx.createGain(),
      t = ctx.currentTime;
    src.buffer = paper;
    filter.type = "bandpass";
    filter.frequency.setValueAtTime(pitch, t);
    filter.frequency.exponentialRampToValueAtTime(pitch * 0.28, t + length);
    gain.gain.setValueCurveAtTime(
      [0, 0.35, 0.13, 0.47, 0.21, 0.12, 0],
      t,
      length,
    );
    src.connect(filter).connect(gain).connect(out);
    src.start(t, 0, length);
  }
  const timer = setInterval(bar, 1800);
  return {
    enable(on: boolean) {
      if (on) {
        void ctx
          .resume()
          .then(() => {
            if (!step) bar();
          })
          .catch(() => {});
      } else void ctx.suspend();
    },
    play(k: Cue | "page" | "pencil") {
      if (k === "page") return rustle(0.31, 2600);
      if (k === "pencil") return rustle(0.11, 5100);
      if (k === "hit" || k === "rite") rustle(0.19, 3700);
      if (k === "rite" || k === "win" || k === "loss") {
        bell(k === "win" ? 293.66 : 110);
        if (k === "win") tone(440, 2, 0.6, 0.08, 0.27);
      } else if (k === "parry" || k === "block")
        tone(k === "parry" ? 1244 : 622, 0.48, 0.6);
      else if (k === "spell" || k === "dash" || k === "miss")
        tone(120, 0.22, 0.45, 0.06, 0, k === "spell" ? 820 : 380);
      else {
        tone(205, 0.28, 1.6, 0.003, 0, 36);
        tone(900, 0.08, 0.45, 0.003, 0, 92);
      }
    },
    close() {
      clearInterval(timer);
      void ctx.close();
    },
  };
}
