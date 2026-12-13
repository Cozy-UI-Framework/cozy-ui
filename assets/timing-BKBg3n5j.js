var e=`// The time arithmetic the props and camera of Goozz Spatial are drawn with: easing, progress, pop, pulse and
// keyframes over a time in seconds. It is the same arithmetic as src/lib/timeline.ts, kept inside the foundation
// because the registry installs spatial-core on its own and a foundation file cannot import @/lib or ../lib;
// tests/spatial-timing.test.mjs holds the two together. Dependency-free: pnpm test runs without node_modules.

export type Vec3 = readonly [number, number, number];
export type Ease = (x: number) => number;

export const clamp01 = (x: number) => (x < 0 ? 0 : x > 1 ? 1 : x);
export const lerp = (a: number, b: number, u: number) => a + (b - a) * u;

export function lerp3(a: Vec3, b: Vec3, u: number): [number, number, number] {
  return [lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u)];
}

/** The kit's easing curves. \`back\` overshoots a little and settles, like --gz-motion-ease-bounce. */
export const ease = {
  linear: ((x) => x) as Ease,
  in: ((x) => x * x) as Ease,
  out: ((x) => 1 - (1 - x) ** 3) as Ease,
  inOut: ((x) => (x < 0.5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2)) as Ease,
  back: ((x) => {
    const c1 = 2;
    const c3 = c1 + 1;
    return 1 + c3 * (x - 1) ** 3 + c1 * (x - 1) ** 2;
  }) as Ease,
};

/** 0 before \`from\`, 1 after \`to\`, eased in between. */
export function progress(t: number, from: number, to: number, curve: Ease = ease.linear): number {
  if (to <= from) return t >= to ? 1 : 0;
  return curve(clamp01((t - from) / (to - from)));
}

/** A springy pop from 0 to 1 that starts at \`at\`, overshoots and settles within \`duration\` seconds. */
export function pop(t: number, at: number, duration = 0.35): number {
  if (t < at) return 0;
  const x = Math.min(1, (t - at) / duration);
  if (x >= 1) return 1;
  return 1 - Math.exp(-6 * x) * Math.cos(9 * x);
}

/** 1 at \`at\`, falling to 0 over \`width\` seconds either side: a flash, a shake, a pulse. */
export function pulse(t: number, at: number, width = 0.15): number {
  return Math.max(0, 1 - Math.abs(t - at) / width);
}

export type Keyframe<V> = { at: number; value: V };

/**
 * The value at \`t\` along keyframes sorted by time, eased between each pair. Numbers and number tuples blend; a
 * time before the first key holds the first value, after the last holds the last.
 */
export function keyframes<V extends number | readonly number[]>(t: number, keys: readonly Keyframe<V>[], curve: Ease = ease.inOut): V {
  if (!keys.length) throw new Error("keyframes needs at least one key");
  if (t <= keys[0].at) return keys[0].value;
  const last = keys[keys.length - 1];
  if (t >= last.at) return last.value;
  let i = 0;
  while (t >= keys[i + 1].at) i++;
  const a = keys[i];
  const b = keys[i + 1];
  const u = progress(t, a.at, b.at, curve);
  if (typeof a.value === "number") return lerp(a.value, b.value as number, u) as V;
  return (a.value as readonly number[]).map((v, k) => lerp(v, (b.value as readonly number[])[k], u)) as unknown as V;
}
`;export{e as default};