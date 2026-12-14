var e=`import { LOTUS_DROPS_SOUND_PRESET } from "./lotus-drops";
// Procedural Web Audio sound engine for Goozz UI tactile feedback.
// Every cue is synthesised in code from small physical models (no audio files, no MIDI, no oscillator beeps);
// runs offline and silently no-ops under SSR or when muted.

export type GoozzSoundCue =
  | "press"
  | "release"
  | "hover"
  | "panelOpen"
  | "panelClose"
  | "drag"
  | "drop"
  | "tick"
  | "success"
  | "error";

/** A cue as code. \`target\` is the element that made the sound, when known (used to pick its material). */
export type SoundSynthFn = (ctx: AudioContext, volume: number, target?: Element | null) => void;
export type SoundCueSource = SoundSynthFn | string; // synth patch or URL to an audio file
export type SoundPreset = Record<GoozzSoundCue, SoundCueSource>;

export type GoozzThemePack = {
  id: string;
  label: string;
  soundPreset: string;
};

export const GOOZZ_THEME_PACK: GoozzThemePack = {
  id: "goozz",
  label: "Goozz",
  soundPreset: "goozz",
};

// ---------------------------------------------------------------------------------------------
// Sound design language. No oscillator beeps and no notes from a synth patch: every cue is a small
// physical model, rendered sample by sample into a buffer (resonant modes that ring and die away,
// filtered noise for contact, friction and air). Each material sounds like what it looks like:
//   Plastic: toys you can press. A short, round "thock" of a face sinking into its wall, a springy
//            pop when a board lifts, a little bounce when something lands. Light and round, never sharp.
//   Glass:   clear glass and water. The press is a drop (a bubble's pitch rises, like the swell on
//            screen), edges are light: thin, high, slightly inharmonic glass partials, a breath of air.
//   Paper:   pencil on paper, matte. Taps, pencil grazes, page turns and an eraser; no ringing tone
//            except the soft wooden knock of the pencil itself.
// Each cue is rendered in a few takes with small differences, so repeated presses never sound
// identical (a hand is never twice the same). Everything goes through the same small lofi "tape" (see Take.done):
// bright and cheerful, nothing low or boomy, outcomes in a major key.
// ---------------------------------------------------------------------------------------------

export type GoozzSoundMaterial = "plastic" | "glass" | "paper";
export const GOOZZ_SOUND_MATERIALS: readonly GoozzSoundMaterial[] = ["plastic", "glass", "paper"];

type Rng = () => number;
function seeded(seed: number): Rng {
  let s = (seed * 2654435761) >>> 0 || 1;
  const next = () => {
    s ^= s << 13; s >>>= 0;
    s ^= s >>> 17;
    s ^= s << 5; s >>>= 0;
    return s / 4294967296;
  };
  for (let i = 0; i < 12; i++) next(); // xorshift's first values follow the seed closely
  return next;
}

type Env = (x: number) => number; // x: 0..1 through the event
const ENV = {
  click: (x: number) => Math.exp(-x * 6),
  swell: (x: number) => Math.sin(Math.PI * Math.min(1, x)) ** 1.5,
  rise: (x: number) => (x < 0.8 ? x / 0.8 : (1 - x) / 0.2) ** 1.4,
  stroke: (x: number) => Math.min(1, x / 0.12) * Math.min(1, (1 - x) / 0.25),
} satisfies Record<string, Env>;

type FilterKind = "lp" | "hp" | "bp";
/** RBJ biquad, with its centre allowed to glide (coefficients refreshed every 16 samples). */
function biquad(kind: FilterKind, sr: number) {
  let b0 = 0, b1 = 0, b2 = 0, a1 = 0, a2 = 0, x1 = 0, x2 = 0, y1 = 0, y2 = 0;
  return {
    set(f: number, q: number) {
      const w = (2 * Math.PI * Math.min(f, sr * 0.45)) / sr, c = Math.cos(w), al = Math.sin(w) / (2 * q), n = 1 + al;
      if (kind === "lp") { b0 = (1 - c) / 2 / n; b1 = (1 - c) / n; b2 = b0; }
      else if (kind === "hp") { b0 = (1 + c) / 2 / n; b1 = -(1 + c) / n; b2 = b0; }
      else { b0 = al / n; b1 = 0; b2 = -al / n; }
      a1 = (-2 * c) / n; a2 = (1 - al) / n;
    },
    run(x: number) {
      const y = b0 * x + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2;
      x2 = x1; x1 = x; y2 = y1; y1 = y;
      return y;
    },
  };
}

class Take {
  readonly out: Float32Array;
  readonly sr: number;
  readonly r: Rng;
  constructor(sr: number, seconds: number, r: Rng) {
    this.sr = sr;
    this.r = r;
    this.out = new Float32Array(Math.max(1, Math.ceil(sr * seconds)));
  }
  /** Small variation: 1 ± amount. */
  vary(amount: number) { return 1 + (this.r() * 2 - 1) * amount; }

  /** One resonant mode: a damped sine, with an optional exponential pitch glide (squash, bubble, spring). */
  mode(at: number, f: number, decay: number, amp: number, glide?: { to: number; time: number }, attack = 0.0015) {
    const { sr, out } = this, start = Math.floor(at * sr), len = Math.min(out.length - start, Math.ceil(decay * 7 * sr));
    let ph = this.r() * 0.2;
    for (let i = 0; i < len; i++) {
      const t = i / sr;
      const freq = glide ? f * (glide.to / f) ** Math.min(1, t / glide.time) : f;
      ph += (2 * Math.PI * freq) / sr;
      out[start + i] += Math.sin(ph) * amp * Math.exp(-t / decay) * Math.min(1, t / attack);
    }
  }

  /** A struck body: several modes at the given ratios, decays and levels. */
  body(at: number, f: number, ratios: number[], decays: number[], amps: number[], amp: number, glide?: number, glideTime = 0.05) {
    ratios.forEach((ratio, i) => this.mode(at, f * ratio, decays[i], amps[i] * amp, glide ? { to: f * ratio * glide, time: glideTime } : undefined));
  }

  /** Filtered noise: contact, air, graphite, paper. \`grain\` breaks it into rough little bursts (pencil, crinkle). */
  noise(at: number, dur: number, amp: number, kind: FilterKind, f: number, q: number, env: Env, fTo = f, grain = 0) {
    const { sr, out, r } = this, start = Math.floor(at * sr), len = Math.min(out.length - start, Math.ceil(dur * sr));
    const flt = biquad(kind, sr);
    let g = 1, gNext = 1;
    const grainLen = Math.max(1, Math.floor(sr * 0.0035));
    for (let i = 0; i < len; i++) {
      const x = i / len;
      if (i % 16 === 0) flt.set(f * (fTo / f) ** x, q);
      if (grain && i % grainLen === 0) { g = gNext; gNext = 1 - grain + grain * r() ** 2 * 1.6; }
      const gg = grain ? g + (gNext - g) * ((i % grainLen) / grainLen) : 1;
      out[start + i] += flt.run(r() * 2 - 1) * amp * env(x) * gg;
    }
  }

  /** Finish: gentle saturation, a short fade-out, then scale the peak to \`level\`. */
  /**
   * Finish, through a small lofi "tape": lows below ~220 Hz are cut (nothing boomy), the top is rolled off from
   * ~5.5 kHz so nothing is harsh, a gentle flutter wobbles the pitch like a cassette, and warm saturation rounds the
   * transients. Then a short fade-out and the peak is scaled to \`level\`.
   */
  done(level: number): Float32Array {
    const { sr } = this;
    const src = this.out, out = new Float32Array(src.length);
    const hp1 = biquad("hp", sr), hp2 = biquad("hp", sr), lp = biquad("lp", sr);
    hp1.set(220, 0.7); hp2.set(220, 0.7); lp.set(5500, 0.6);
    const depth = sr * 0.00025, rate = 5.5 + this.r() * 1.5, phase = this.r() * Math.PI * 2;
    for (let i = 0; i < src.length; i++) {
      const d = depth * (1 + Math.sin(phase + (2 * Math.PI * rate * i) / sr)), at = i - d, j = Math.floor(at), f = at - j;
      const x = j < 0 ? 0 : src[j] * (1 - f) + (j + 1 < src.length ? src[j + 1] : 0) * f; // fractional delay: flutter
      out[i] = lp.run(hp2.run(hp1.run(x)));
    }
    this.out.set(out);
    return this.master(level);
  }

  private master(level: number): Float32Array {
    const { out, sr } = this;
    let peak = 0;
    for (let i = 0; i < out.length; i++) { out[i] = Math.tanh(out[i] * 1.6) / 1.1; peak = Math.max(peak, Math.abs(out[i])); }
    const fade = Math.min(out.length, Math.floor(sr * 0.004));
    for (let i = 0; i < fade; i++) out[out.length - 1 - i] *= i / fade;
    const k = peak > 0 ? level / peak : 0;
    for (let i = 0; i < out.length; i++) out[i] *= k;
    return out;
  }
}

type Recipe = { seconds: number; level: number; draw: (t: Take, p: number) => void };

// Plastic: a soft toy body. The ratios of a short, thick plastic shell; the first mode carries the weight.
const SHELL = [1, 2.71, 5.2];
const plasticThock = (t: Take, at: number, f: number, amp: number, squash: number) => {
  t.noise(at, 0.008, 0.5 * amp, "bp", 2600 * t.vary(0.1), 1.2, ENV.click);
  t.body(at, f, SHELL, [0.045, 0.018, 0.008], [1, 0.35, 0.14], amp, squash);
  t.noise(at + 0.01, 0.02, 0.22 * amp, "lp", 900, 0.7, ENV.click);
};
// Toy marimba bar: the ratios of a tuned bar, with a soft mallet.
const bar = (t: Take, at: number, f: number, amp: number, ring: number) => {
  t.noise(at, 0.006, 0.25 * amp, "bp", 3000, 1, ENV.click);
  t.body(at, f, [1, 3.93, 9.2], [ring, 0.07, 0.02], [1, 0.22, 0.06], amp);
};
// Glass: a bubble (the pitch of a drop rises as it closes) and thin, slightly inharmonic glass partials.
const bloop = (t: Take, at: number, f: number, amp: number, decay = 0.05) => t.mode(at, f, decay, amp, { to: f * 2.15, time: decay * 0.9 }, 0.003);
const GLASS = [1, 2.32, 4.25, 6.63];
const ting = (t: Take, at: number, f: number, amp: number, ring: number) => {
  t.body(at, f, GLASS, [ring, ring * 0.5, ring * 0.25, ring * 0.12], [1, 0.45, 0.25, 0.12], amp);
  t.mode(at, f * 1.004, ring * 0.9, amp * 0.35); // a second, slightly detuned partial: the shimmer of glass
};
// Paper: graphite and fibre. Rough noise, a dull thump, and the pencil's own small wooden knock.
const thump = (t: Take, at: number, f: number, amp: number, decay = 0.035) => {
  t.mode(at, f, decay, amp, { to: f * 0.88, time: decay });
  t.noise(at, decay * 1.5, 0.4 * amp, "bp", 1100, 0.7, ENV.click); // the paper, not the desk
};
const scratch = (t: Take, at: number, dur: number, f: number, fTo: number, amp: number) => t.noise(at, dur, amp, "bp", f, 1.4, ENV.stroke, fTo, 0.75);
const rustle = (t: Take, at: number, dur: number, f: number, fTo: number, amp: number) => {
  t.noise(at, dur, amp, "bp", f, 0.6, ENV.swell, fTo, 0.55);
  t.noise(at, dur, amp * 0.18, "hp", 4500, 0.7, ENV.swell, 4500, 0.95); // the crinkle on top
};

const G5 = 784, C6 = 1046.5, E6 = 1318.5, G6 = 1568, C7 = 2093, E7 = 2637, G7 = 3136;

// Bright and light on purpose: nothing sits low. Bodies start around 300 Hz (a toy, not a door), outcomes are
// major and go up, and an error is a soft two-note "oops", never a low buzz.
const RECIPES: Record<GoozzSoundMaterial, Record<GoozzSoundCue, Recipe>> = {
  plastic: {
    press: { seconds: 0.16, level: 0.85, draw: (t, p) => plasticThock(t, 0, 420 * p, 1, 0.88) },
    release: { seconds: 0.12, level: 0.48, draw: (t, p) => {
      t.noise(0, 0.005, 0.3, "bp", 3200, 1.2, ENV.click);
      t.body(0, 560 * p, SHELL, [0.026, 0.01, 0.005], [0.7, 0.25, 0.1], 1, 1.15, 0.03);
    } },
    hover: { seconds: 0.05, level: 0.15, draw: (t, p) => {
      t.noise(0, 0.003, 0.2, "bp", 4000, 1, ENV.click);
      t.mode(0, 1400 * p, 0.012, 0.5);
    } },
    tick: { seconds: 0.05, level: 0.36, draw: (t, p) => {
      t.noise(0, 0.004, 0.6, "bp", 2600 * p, 1.4, ENV.click);
      t.body(0, 1200 * p, [1, 2.55], [0.01, 0.005], [0.5, 0.2], 1);
    } },
    panelOpen: { seconds: 0.4, level: 0.58, draw: (t, p) => {
      t.noise(0, 0.13, 0.3, "bp", 800, 0.8, ENV.rise, 2200);
      t.noise(0.12, 0.006, 0.4, "bp", 2800, 1.2, ENV.click);
      t.body(0.12, 520 * p, SHELL, [0.05, 0.018, 0.007], [0.8, 0.25, 0.1], 1, 1.25, 0.025); // the springy pop
      bar(t, 0.15, E6 * p, 0.35, 0.12); // and a little ping on top
    } },
    panelClose: { seconds: 0.26, level: 0.56, draw: (t, p) => {
      t.noise(0, 0.11, 0.28, "bp", 2000, 0.8, ENV.rise, 800);
      plasticThock(t, 0.09, 400 * p, 1, 0.9);
    } },
    drag: { seconds: 0.12, level: 0.44, draw: (t, p) => {
      t.noise(0, 0.005, 0.3, "bp", 3000, 1.2, ENV.click);
      t.body(0, 600 * p, SHELL, [0.035, 0.013, 0.006], [0.8, 0.25, 0.1], 1, 1.35, 0.04);
    } },
    drop: { seconds: 0.26, level: 0.75, draw: (t, p) => {
      plasticThock(t, 0, 340 * p, 1, 0.88);
      plasticThock(t, 0.075 * t.vary(0.1), 380 * p, 0.35, 0.92); // a little bounce
    } },
    success: { seconds: 0.8, level: 0.68, draw: (t, p) => {
      [C6, E6, G6, C7].forEach((f, i) => bar(t, i * 0.065, f * p, 0.75 + i * 0.08, i === 3 ? 0.32 : 0.16));
    } },
    error: { seconds: 0.4, level: 0.5, draw: (t, p) => {
      bar(t, 0, G5 * p, 0.9, 0.12);
      bar(t, 0.13, 659.3 * p, 0.8, 0.16); // E5, down a minor third, soft: "oops"
    } },
  },
  glass: {
    press: { seconds: 0.35, level: 0.68, draw: (t, p) => {
      bloop(t, 0, 700 * p, 1, 0.05);
      ting(t, 0.012, 2600 * p, 0.18, 0.22);
      t.noise(0, 0.02, 0.08, "hp", 6000, 0.7, ENV.click);
    } },
    release: { seconds: 0.16, level: 0.42, draw: (t, p) => bloop(t, 0, 950 * p, 1, 0.035) },
    hover: { seconds: 0.22, level: 0.13, draw: (t, p) => ting(t, 0, 3600 * p, 0.5, 0.07) },
    tick: { seconds: 0.18, level: 0.32, draw: (t, p) => {
      t.noise(0, 0.003, 0.4, "hp", 5000, 0.7, ENV.click);
      ting(t, 0, 2900 * p, 0.6, 0.045);
    } },
    panelOpen: { seconds: 0.85, level: 0.55, draw: (t, p) => {
      t.noise(0, 0.16, 0.26, "bp", 2500, 0.7, ENV.swell, 5500);
      ting(t, 0.05, C7 * p, 0.35, 0.32);
      ting(t, 0.1, E7 * p, 0.28, 0.32);
    } },
    panelClose: { seconds: 0.65, level: 0.5, draw: (t, p) => {
      t.noise(0, 0.14, 0.26, "bp", 5000, 0.7, ENV.swell, 2200);
      ting(t, 0.06, G6 * p, 0.3, 0.28);
    } },
    drag: { seconds: 0.16, level: 0.42, draw: (t, p) => bloop(t, 0, 800 * p, 1, 0.04) },
    drop: { seconds: 0.55, level: 0.58, draw: (t, p) => {
      t.noise(0, 0.004, 0.5, "bp", 3500, 1.2, ENV.click);
      t.mode(0, 700 * p, 0.018, 0.5);
      ting(t, 0.002, 2350 * p, 0.45, 0.28);
    } },
    success: { seconds: 1.4, level: 0.55, draw: (t, p) => {
      [G6, C7, E7, G7].forEach((f, i) => ting(t, i * 0.075, f * p, 0.75 + i * 0.08, 0.6 + i * 0.1));
    } },
    error: { seconds: 0.45, level: 0.46, draw: (t, p) => {
      ting(t, 0, E6 * p, 0.9, 0.14);
      ting(t, 0.13, C6 * p * 1.06, 0.8, 0.18); // down a little: "oops", still glass
    } },
  },
  paper: {
    press: { seconds: 0.12, level: 0.72, draw: (t, p) => {
      t.noise(0, 0.018, 0.6, "lp", 2600 * p, 0.7, ENV.click);
      t.noise(0, 0.025, 0.45, "bp", 1500 * p, 0.9, ENV.click);
      thump(t, 0, 360 * p, 0.45, 0.022);
    } },
    release: { seconds: 0.07, level: 0.38, draw: (t, p) => {
      t.noise(0, 0.014, 0.5, "bp", 3800 * p, 0.9, ENV.click, 3800, 0.5);
      thump(t, 0, 420 * p, 0.25, 0.012);
    } },
    hover: { seconds: 0.05, level: 0.12, draw: (t, p) => scratch(t, 0, 0.025, 4500 * p, 4200 * p, 0.4) },
    tick: { seconds: 0.05, level: 0.34, draw: (t, p) => {
      scratch(t, 0, 0.008, 3200 * p, 3200 * p, 0.8);
      t.noise(0, 0.006, 0.4, "bp", 2200, 0.9, ENV.click);
    } },
    panelOpen: { seconds: 0.3, level: 0.5, draw: (t, p) => rustle(t, 0, 0.24 * t.vary(0.1), 1200 * p, 3800 * p, 1) },
    panelClose: { seconds: 0.28, level: 0.52, draw: (t, p) => {
      rustle(t, 0, 0.16, 3400 * p, 1100 * p, 1);
      thump(t, 0.14, 330 * p, 0.6, 0.028);
    } },
    drag: { seconds: 0.12, level: 0.4, draw: (t, p) => rustle(t, 0, 0.08, 1800 * p, 3200 * p, 1) },
    drop: { seconds: 0.14, level: 0.66, draw: (t, p) => {
      thump(t, 0, 310 * p, 0.8, 0.035);
      rustle(t, 0.008, 0.07, 1600 * p, 1300 * p, 0.6);
    } },
    success: { seconds: 0.45, level: 0.6, draw: (t, p) => {
      // a pencil tick mark, a short stroke down and a long stroke up, then two happy taps of the pencil, going up
      scratch(t, 0, 0.05, 2600 * p, 2200 * p, 0.9);
      scratch(t, 0.07, 0.13, 2400 * p, 4200 * p, 1);
      t.body(0.23, 1600 * p, [1, 2.9], [0.03, 0.01], [0.5, 0.18], 1);
      t.body(0.3, 2130 * p, [1, 2.9], [0.04, 0.012], [0.55, 0.18], 1);
    } },
    error: { seconds: 0.3, level: 0.48, draw: (t, p) => {
      // an eraser rubbing back and forth, a light one
      [0, 0.085, 0.17].forEach((at, i) => t.noise(at, 0.065, 1, "bp", (i % 2 ? 1500 : 1100) * p, 0.8, ENV.stroke, (i % 2 ? 1100 : 1500) * p, 0.4));
    } },
  },
};

/**
 * Render one take of a cue in a material, as mono samples at \`sampleRate\`. Pure and deterministic for a given seed;
 * the engine renders a few takes per cue and plays them in turn, so repeats are never identical.
 */
export function renderGoozzSound(material: GoozzSoundMaterial, cue: GoozzSoundCue, sampleRate: number, seed = 1): Float32Array {
  const recipe = RECIPES[material][cue];
  const t = new Take(sampleRate, recipe.seconds, seeded(seed + cue.length * 101 + material.length * 7));
  recipe.draw(t, t.vary(0.05));
  return t.done(recipe.level);
}

const TAKES = 4;
type Bank = { takes: AudioBuffer[]; last: number };
const banks = new WeakMap<object, Map<string, Bank>>();

function playMaterial(ctx: AudioContext, material: GoozzSoundMaterial, cue: GoozzSoundCue, volume: number) {
  let byCtx = banks.get(ctx);
  if (!byCtx) banks.set(ctx, (byCtx = new Map()));
  const key = \`\${material}:\${cue}\`;
  let bank = byCtx.get(key);
  if (!bank) {
    const takes = Array.from({ length: TAKES }, (_, i) => {
      const data = renderGoozzSound(material, cue, ctx.sampleRate, i + 1);
      const buf = ctx.createBuffer(1, data.length, ctx.sampleRate);
      buf.getChannelData(0).set(data);
      return buf;
    });
    byCtx.set(key, (bank = { takes, last: -1 }));
  }
  let i = Math.floor(Math.random() * TAKES);
  if (i === bank.last) i = (i + 1) % TAKES;
  bank.last = i;
  const src = ctx.createBufferSource();
  src.buffer = bank.takes[i];
  if (src.playbackRate) src.playbackRate.value = 0.98 + Math.random() * 0.04;
  const amp = ctx.createGain();
  amp.gain.value = Math.max(0.0001, volume);
  src.connect(amp);
  amp.connect(ctx.destination);
  src.start();
}

/** The material a cue belongs to: the nearest \`data-material\` around the element that made it, else the page's. */
export function soundMaterialFor(target?: Element | null): GoozzSoundMaterial {
  const doc = typeof document === "undefined" ? null : document;
  const from = target ?? (doc?.activeElement && doc.activeElement !== doc.body ? doc.activeElement : null);
  const value = from?.closest?.("[data-material]")?.getAttribute("data-material") ?? doc?.documentElement.getAttribute("data-material");
  return value === "glass" || value === "paper" ? value : "plastic";
}

const CUES: GoozzSoundCue[] = ["press", "release", "hover", "panelOpen", "panelClose", "drag", "drop", "tick", "success", "error"];
function presetFor(material: GoozzSoundMaterial | "auto"): SoundPreset {
  return Object.fromEntries(
    CUES.map((cue) => [cue, ((ctx, vol, target) => playMaterial(ctx, material === "auto" ? soundMaterialFor(target) : material, cue, vol)) as SoundSynthFn]),
  ) as SoundPreset;
}

/** Plastic: toys you can press. */
export const PLASTIC_SOUND_PRESET: SoundPreset = presetFor("plastic");
/** Liquid Glass: drops and glass. */
export const GLASS_SOUND_PRESET: SoundPreset = presetFor("glass");
/** Paper: pencil on paper. */
export const PAPER_SOUND_PRESET: SoundPreset = presetFor("paper");
/** Lotus Drops is the default. Use the material preset to follow data-material. */
export const GOOZZ_SOUND_PRESET: SoundPreset = LOTUS_DROPS_SOUND_PRESET;

const presetRegistry = new Map<string, SoundPreset>([
  ["goozz", GOOZZ_SOUND_PRESET],
  ["lotus-drops", LOTUS_DROPS_SOUND_PRESET],
  ["material", presetFor("auto")],
  ["plastic", PLASTIC_SOUND_PRESET],
  ["glass", GLASS_SOUND_PRESET],
  ["paper", PAPER_SOUND_PRESET],
]);

export function registerSoundPreset(name: string, preset: Partial<SoundPreset>): void {
  presetRegistry.set(name, { ...GOOZZ_SOUND_PRESET, ...preset });
}

export function getSoundPreset(name: string): SoundPreset {
  return presetRegistry.get(name) ?? GOOZZ_SOUND_PRESET;
}

export type SoundEngineOptions = {
  muted?: boolean;
  volume?: number;
  preset?: string;
  overrides?: Partial<Record<GoozzSoundCue, SoundCueSource>>;
  /** Optional AudioContext factory for testing. */
  createContext?: () => AudioContext | null;
  /** Optional observer invoked whenever a cue fires (after mute/volume filtering). */
  onCuePlayed?: (cue: GoozzSoundCue, volume: number) => void;
};

export type SoundEngine = {
  /** Play a cue. Pass the element that made it so the material preset can match its material. */
  play: (cue: GoozzSoundCue, target?: Element | null) => boolean;
  isMuted: () => boolean;
  setMuted: (muted: boolean) => void;
  getVolume: () => number;
  setVolume: (volume: number) => void;
  getPreset: () => string;
  setPreset: (preset: string) => void;
  setOverrides: (overrides?: Partial<Record<GoozzSoundCue, SoundCueSource>>) => void;
};

function clampVolume(v: number): number {
  if (!Number.isFinite(v)) return 0.7;
  return Math.min(1, Math.max(0, v));
}

function defaultCreateContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  return Ctor ? new Ctor() : null;
}

export function createSoundEngine(options: SoundEngineOptions = {}): SoundEngine {
  let muted = Boolean(options.muted ?? false);
  let volume = clampVolume(options.volume ?? 0.7);
  let preset = options.preset ?? "goozz";
  let overrides = options.overrides;
  let audioCtx: AudioContext | null = null;
  const decodedCache = new Map<string, AudioBuffer>();
  const makeCtx = options.createContext ?? defaultCreateContext;

  const ensureContext = (): AudioContext | null => {
    if (!audioCtx) audioCtx = makeCtx();
    if (audioCtx && audioCtx.state === "suspended") {
      audioCtx.resume?.().catch(() => {});
    }
    return audioCtx;
  };

  const playUrl = async (ctx: AudioContext, url: string, vol: number) => {
    try {
      let buf = decodedCache.get(url);
      if (!buf) {
        const res = await fetch(url);
        const arr = await res.arrayBuffer();
        buf = await ctx.decodeAudioData(arr);
        decodedCache.set(url, buf);
      }
      const src = ctx.createBufferSource();
      src.buffer = buf;
      const gain = ctx.createGain();
      gain.gain.value = vol;
      src.connect(gain);
      gain.connect(ctx.destination);
      src.start();
    } catch {
      // ignore offline/broken custom audio URLs so UI never crashes
    }
  };

  return {
    play(cue: GoozzSoundCue, target?: Element | null): boolean {
      if (muted || volume <= 0) return false;
      const source = overrides?.[cue] ?? getSoundPreset(preset)[cue];
      if (!source) return false;
      const ctx = ensureContext();
      if (!ctx) return false;
      try {
        if (typeof source === "function") source(ctx, volume, target);
        else void playUrl(ctx, source, volume);
        options.onCuePlayed?.(cue, volume);
        return true;
      } catch {
        return false;
      }
    },
    isMuted: () => muted,
    setMuted: (m) => { muted = Boolean(m); },
    getVolume: () => volume,
    setVolume: (v) => { volume = clampVolume(v); },
    getPreset: () => preset,
    setPreset: (p) => { preset = p; },
    setOverrides: (o) => { overrides = o; },
  };
}
`;export{e as default};