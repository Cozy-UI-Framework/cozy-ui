var e=`import type { GoozzSoundCue, SoundPreset } from "./sound-engine";

/** Time between the coin and item cards in a Lotus Drops celebration, in milliseconds. */
export const LOTUS_REWARD_STAGGER = 225;
type Channel = "buttons" | "combat" | "rewards";
type Voice = "drop" | "wood" | "bell" | "felt" | "plum";
const partials: Record<Voice, number[][]> = {
  drop: [
    [1, 1],
    [2, 0.16],
  ],
  wood: [
    [1, 1],
    [1.54, 0.37],
    [2.78, 0.18],
    [4.1, 0.06],
  ],
  bell: [
    [1, 1],
    [2.003, 0.24],
    [3.012, 0.12],
    [4.21, 0.05],
  ],
  felt: [
    [1, 1],
    [2, 0.26],
    [3, 0.08],
  ],
  plum: [
    [1, 1],
    [1.005, 0.38],
    [2, 0.18],
    [3, 0.1],
  ],
};
const jitter = () => 0.975 + Math.random() * 0.05;

/** One mixer per audio context. The caller owns the context and resumes it on a gesture.
 * Channel levels are percentages. Calling claimSound fades the pending victory phrase. */
export function createLotusDrops(ctx: AudioContext) {
  let next = 0,
    lastCombo = 0,
    phrase: GainNode | undefined;
  let mix = { buttons: 65, combat: 65, rewards: 80 };
  function configure(values: Partial<typeof mix>) {
    for (const key of ["buttons", "combat", "rewards"] as const) {
      const v = values[key];
      if (v !== undefined && Number.isFinite(v))
        mix[key] = Math.min(100, Math.max(0, v));
    }
  }
  const output = ctx.createGain();
  output.connect(ctx.destination);
  const master = ctx.createDynamicsCompressor();
  master.threshold.value = -12;
  master.ratio.value = 4;
  master.attack.value = 0.003;
  master.release.value = 0.18;
  master.connect(output);
  function note(
    ch: Channel,
    voice: Voice,
    pitch: number,
    after: number,
    dur: number,
    amp: number,
    slide = 1,
    bus?: GainNode,
  ) {
    if (!ctx || !mix[ch]) return;
    const t = ctx.currentTime + 0.006 + after;
    for (const [ratio, weight] of partials[voice]) {
      const osc = ctx.createOscillator(),
        env = ctx.createGain();
      const f = pitch * ratio,
        len = dur / Math.sqrt(ratio),
        attack = voice === "plum" ? 0.024 : 0.004;
      osc.frequency.setValueAtTime(f * slide, t);
      osc.frequency.exponentialRampToValueAtTime(
        f,
        t + Math.min(len * 0.58, 0.069),
      );
      env.gain.setValueAtTime(0, t);
      env.gain.linearRampToValueAtTime(
        (amp * weight * mix[ch]) / 100,
        t + attack,
      );
      env.gain.exponentialRampToValueAtTime(0.00004, t + len);
      osc.connect(env);
      env.connect(bus ?? master);
      osc.start(t);
      osc.stop(t + len + 0.008);
      osc.onended = () => {
        osc.disconnect();
        env.disconnect();
      };
    }
  }
  function hush() {
    if (!ctx || !phrase) return;
    const old = phrase;
    phrase = undefined;
    old.gain.setTargetAtTime(0, ctx.currentTime, 0.009);
    setTimeout(() => old.disconnect(), 80);
  }
  function finish(won: boolean, rarity: string, boss: boolean) {
    hush();
    if (!ctx || !mix.rewards) return;
    const bus = ctx.createGain();
    bus.connect(master);
    phrase = bus;
    const ring = (
      v: Voice,
      f: number,
      t: number,
      d: number,
      a: number,
      s = 1,
    ) => note("rewards", v, f, t, d, a, s, bus);
    if (!won) {
      [659, 587, 494, 392, 440].forEach((f, i) =>
        ring("plum", f, i * 0.205, 0.72, 0.13, 1.015),
      );
      ring("felt", 220, 0.82, 1.14, 0.16);
      return;
    }
    // The star enters immediately. The first card starts at 520 ms.
    ring("drop", 523, 0, 0.25, 0.17, 0.56);
    const melody = boss
      ? [523, 659, 784, 1047, 988, 880, 784, 988, 1175, 1319, 1568]
      : [523, 659, 784, 1047, 880, 784, 659, 784, 1047];
    const beats = [
      0, 0.13, 0.26, 0.39, 0.78, 0.98, 1.17, 1.31, 1.49, 1.73, 1.97,
    ];
    melody.forEach((f, i) => {
      ring("felt", f, beats[i], 0.53, 0.16);
      ring("bell", f * 2, beats[i] + 0.025, 0.38, 0.026);
      if (boss) ring("plum", f / 2, beats[i], 0.48, 0.07);
    });
    [262, 196, 220, 196, 262].forEach((f, i) =>
      ring("plum", f, [0, 0.39, 0.78, 1.17, 1.49][i], 0.79, 0.12),
    );
    (boss ? [196, 294, 392, 494] : [262, 330, 392]).forEach((f, i) =>
      ring("plum", f, (boss ? 1.97 : 1.49) + i * 0.032, 1.02, 0.083),
    );
    ring("bell", 1568, 0.52, 0.32, 0.077);
    ring("bell", 2093, 0.58, 0.35, 0.058);
    const card = 0.52 + LOTUS_REWARD_STAGGER / 1000;
    ring("drop", 880, card, 0.21, 0.088, 0.63);
    const spark: Record<string, number[]> = {
      common: [1047],
      uncommon: [1047, 1319],
      rare: [1047, 1319, 1568],
      epic: [1047, 1319, 1568, 2093, 2637],
    };
    (spark[rarity] ?? spark.common).forEach((f, i) =>
      ring("bell", f, card + 0.047 * i, 0.47, 0.066),
    );
  }
  function claimSound() {
    hush();
    [784, 1047, 1319].forEach((f, i) =>
      note("rewards", "bell", f, 0.053 * i, 0.29, 0.103),
    );
    note("rewards", "drop", 523, 0, 0.2, 0.11, 0.6);
  }
  function ui(action: "build" | "upgrade" | "buy" | "perk") {
    const f = jitter();
    if (action === "build") {
      note("buttons", "drop", 246 * f, 0, 0.19, 0.17, 1.75);
      note("buttons", "wood", 392 * f, 0.046, 0.19, 0.15);
      note("buttons", "wood", 587 * f, 0.095, 0.18, 0.096);
    } else {
      const tune =
        action === "upgrade"
          ? [392, 523, 659, 784]
          : action === "perk"
            ? [523, 784, 1047]
            : [988, 1319];
      tune.forEach((n, i) =>
        note("buttons", "bell", n, i * 0.065, 0.36, 0.105),
      );
    }
  }
  function sound(id: number) {
    if (!ctx || !mix.combat) return;
    const now = ctx.currentTime;
    if (id >= 10) {
      const i = Math.min(7, id - 11);
      if (now < lastCombo) return;
      lastCombo = now + 0.065;
      const f = [349, 392, 440, 523, 587, 659, 784, 880][i] * jitter();
      note("combat", "drop", f, 0, 0.24, 0.14, 0.44);
      note("combat", "bell", f * 1.5, 0.045, 0.28, 0.056);
      return;
    }
    if (id === 4) {
      note("combat", "bell", 1319, 0, 0.27, 0.06);
      note("combat", "bell", 1568, 0.055, 0.23, 0.048);
      return;
    }
    if (now < next && id !== 3) return;
    next = now + 0.105;
    if (id === 3) {
      note("combat", "wood", 129, 0, 0.28, 0.11, 1.8);
      return;
    }
    note("combat", "drop", 435 * jitter(), 0, 0.105, 0.065, 1.7);
  }
  function quack() {
    next = lastCombo = 0;
    for (const delay of [0, 0.158]) {
      note("combat", "wood", 330, delay, 0.18, 0.11, 1.44);
      note("combat", "drop", 495, delay, 0.125, 0.085, 0.73);
    }
  }

  function play(cue: GoozzSoundCue) {
    const f = jitter();
    switch (cue) {
      case "press":
        return note("buttons", "drop", 295 * f, 0, 0.104, 0.105, 1.48);
      case "release":
        return note("buttons", "drop", 590 * f, 0, 0.16, 0.12, 0.65);
      case "hover":
        return note("buttons", "drop", 693 * f, 0, 0.115, 0.055, 0.65);
      case "panelOpen":
        return note("buttons", "drop", 693 * f, 0, 0.16, 0.12, 0.65);
      case "panelClose":
        return note("buttons", "drop", 335 * f, 0, 0.16, 0.12, 1.28);
      case "drag":
        return note("buttons", "wood", 392 * f, 0, 0.095, 0.065);
      case "drop":
        return ui("build");
      case "tick":
        return note("buttons", "wood", 587 * f, 0, 0.12, 0.077);
      case "success":
        return ui("upgrade");
      case "error":
        note("buttons", "plum", 392, 0, 0.35, 0.11);
        return note("buttons", "plum", 330, 0.11, 0.4, 0.11);
    }
  }
  function mute(on: boolean) {
    output.gain.setTargetAtTime(on ? 0 : 1, ctx.currentTime, 0.006);
  }
  return { configure, play, ui, finish, claimSound, hush, quack, sound, mute };
}
const mixers = new WeakMap<AudioContext, ReturnType<typeof createLotusDrops>>();
function patch(cue: GoozzSoundCue) {
  return (ctx: AudioContext, volume: number) => {
    let mixer = mixers.get(ctx);
    if (!mixer) {
      mixer = createLotusDrops(ctx);
      mixers.set(ctx, mixer);
    }
    mixer.configure({ buttons: volume * 100 });
    mixer.play(cue);
  };
}
export const LOTUS_DROPS_SOUND_PRESET: SoundPreset = {
  press: patch("press"),
  release: patch("release"),
  hover: patch("hover"),
  panelOpen: patch("panelOpen"),
  panelClose: patch("panelClose"),
  drag: patch("drag"),
  drop: patch("drop"),
  tick: patch("tick"),
  success: patch("success"),
  error: patch("error"),
};
`;export{e as default};