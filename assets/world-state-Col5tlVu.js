var e=`import { seeded } from "./cam";
export type WorldQuality = "low" | "balanced" | "high";
export type WorldCamera =
  "orbit" | "slow-orbit" | "cinematic" | "isometric" | "follow";
export type WorldMood = "morning" | "golden-hour" | "moonlight";
export type WorldWeather =
  "leaves" | "snow" | "rain" | "fireflies" | "burst" | "none";
export type WorldPoint = [number, number, number];
export const worldMaterials = {
  paper: [0.98, 0, 1],
  wood: [0.76, 0, 1],
  clay: [0.88, 0, 1],
  plastic: [0.34, 0.04, 1],
  glass: [0.13, 0.05, 0.38],
  fabric: [1, 0, 1],
  metal: [0.31, 0.74, 1],
} as const;
export type WorldMaterial = keyof typeof worldMaterials;
export function worldBudget(quality: WorldQuality, small = false, xr = false) {
  const low = small || xr || quality === "low";
  return low
    ? { count: 24, shadow: 512, dpr: 1, segments: 12 }
    : quality === "high"
      ? { count: 144, shadow: 2048, dpr: 2, segments: 32 }
      : { count: 64, shadow: 1024, dpr: 1.5, segments: 20 };
}
export function worldView(
  preset: WorldCamera,
  t: number,
  aspect: number,
  target: WorldPoint = [0, 0.52, 0],
): WorldPoint {
  const u = Number.isFinite(t) ? t : 0;
  const angle =
    preset === "slow-orbit"
      ? (u * Math.PI) / 15 + 0.45
      : preset === "cinematic"
        ? 0.42 + 0.52 * Math.sin((u * Math.PI) / 8)
        : preset === "isometric"
          ? Math.PI / 4
          : 0.38;
  const radius =
    (preset === "cinematic" ? 4.55 + 0.6 * Math.cos((u * Math.PI) / 8) : 5.25) *
    Math.max(1, 1 / Math.max(0.1, aspect));
  return [
    target[0] + radius * Math.sin(angle),
    target[1] + radius * (preset === "isometric" ? Math.SQRT1_2 : 0.49),
    target[2] + radius * Math.cos(angle),
  ];
}
export function worldParticle(
  index: number,
  time: number,
  kind: WorldWeather,
  seed = 1,
) {
  const r = seeded(seed + Math.imul(index, 0x9e3779b1));
  const phase = r(),
    angle = r() * Math.PI * 2,
    x = r() * 3.4 - 1.7,
    z = r() * 3.4 - 1.7;
  const t = Math.max(0, time);
  if (kind === "burst") {
    const u = Math.min(1, t / 0.95),
      distance = (0.35 + r()) * u;
    return {
      x: distance * Math.cos(angle),
      z: distance * Math.sin(angle),
      y: 0.6 + u * 3.6 - 3.2 * u * u,
      size: time < 0 ? 0 : 1 - u,
      angle,
    };
  }
  const u =
    (phase + t / (kind === "rain" ? 1.1 : kind === "fireflies" ? 5 : 7)) % 1;
  const wave = Math.sin(u * Math.PI * 2 + angle);
  return {
    x: x + wave * (kind === "rain" ? 0 : 0.17),
    z,
    y: kind === "fireflies" ? 0.75 + 0.42 * wave : 2.8 * (1 - u),
    size:
      kind === "none"
        ? 0
        : kind === "fireflies"
          ? 0.7 + 0.3 * wave
          : Math.min(1, u * 12, (1 - u) * 12),
    angle: angle + u * 2 * Math.PI,
  };
}
export function snapWorld(value: number, step: number) {
  return step > 0 && Number.isFinite(step)
    ? Math.round(value / step) * step
    : value;
}

/** World-space placement remains fixed when the viewer ray moves off a plane. */
export type PlacementPhase = "searching" | "preview" | "placed";
export function worldPlacement(
  phase: PlacementPhase,
  event: "hit" | "miss" | "select" | "reset",
): PlacementPhase {
  if (event === "reset") return "searching";
  if (event === "select")
    return phase === "placed"
      ? "searching"
      : phase === "preview"
        ? "placed"
        : phase;
  if (phase === "placed") return phase;
  return event === "hit" ? "preview" : "searching";
}
`;export{e as default};