export function motor() {
  const ctx = new AudioContext(),
    master = ctx.createGain(),
    engine = ctx.createOscillator(),
    gain = ctx.createGain(),
    filter = ctx.createBiquadFilter();
  master.gain.value = 0.25;
  master.connect(ctx.destination);
  engine.type = "sawtooth";
  filter.frequency.value = 310;
  gain.gain.value = 0;
  engine.connect(filter).connect(gain).connect(master);
  engine.start();
  function pluck(freq: number, t: number, d: number) {
    const note = ctx.createOscillator(),
      amp = ctx.createGain();
    note.type = "triangle";
    note.frequency.value = freq;
    amp.gain.setValueAtTime(0.001, t);
    amp.gain.exponentialRampToValueAtTime(0.4, t + 0.008);
    amp.gain.exponentialRampToValueAtTime(0.001, t + d);
    note.connect(amp).connect(master);
    note.start(t);
    note.stop(t + d);
  }
  let beat = -1;
  return {
    cue(s: string) {
      const notes =
        s === "Finish!"
          ? [523, 659, 784, 1047, 1319]
          : s === "count"
            ? [392]
            : s === "Bump!" || s === "Bonk!"
              ? [110, 72]
              : s === "charge"
                ? [880]
                : [659, 988, 1318];
      notes.forEach((n, i) => pluck(n, ctx.currentTime + 0.09 * i, 0.32));
    },
    run(on: boolean) {
      if (on) void ctx.resume();
      else void ctx.suspend();
    },
    update(speed: number, drift: boolean, time: number) {
      const t = ctx.currentTime;
      engine.frequency.setTargetAtTime(45 + speed * 2.1, t, 0.06);
      filter.frequency.setTargetAtTime(drift ? 1750 : 310, t, 0.06);
      gain.gain.setTargetAtTime(speed ? 0.24 : 0, t, 0.08);
      const b = Math.floor(time * 5);
      if (b !== beat && b >= 0) {
        beat = b;
        const root = [261.63, 349.23, 220, 196][Math.floor(b / 8) % 4];
        if (b % 2 === 0) pluck(root / 2, t, 0.26);
        pluck(root * [2, 1.5, 1.25, 0, 1.5, 2, 0, 2.5][b % 8], t, 0.19);
      }
    },
    close() {
      void ctx.close();
    },
  };
}
