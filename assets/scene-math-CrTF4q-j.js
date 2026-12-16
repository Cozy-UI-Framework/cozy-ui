var e=`// Renderer-independent scene samples. Time is in seconds, positions in stage units.
import {
  seeded,
  camMix,
  camera,
  WIDE,
  type Cam,
  type CamState,
} from "./camera";
import { ease, progress } from "./timeline";

export type SceneShot = "still" | "pan" | "dolly" | "orbit" | "follow";
export type ShotOptions = {
  shot?: SceneShot;
  duration?: number;
  focus?: Partial<Cam>;
  loop?: boolean;
};
const finite = (value: number | undefined, fallback: number) =>
  value !== undefined && Number.isFinite(value) ? value : fallback;
const clamp = (v: number, lo: number, hi: number) =>
  Math.max(lo, Math.min(hi, v));

/** A follow shot tracks the supplied focus directly. Orbit describes a 2.5D elliptical camera move. */
export function sceneCamera(
  seconds: number,
  { shot = "still", duration = 8, focus, loop = false }: ShotOptions = {},
): CamState {
  const t = Math.max(0, finite(seconds, 0)),
    span = Math.max(0.001, finite(duration, 8));
  const phase = loop ? (t % span) / span : progress(t, 0, span);
  const u = loop ? (1 - Math.cos(phase * 2 * Math.PI)) / 2 : ease.inOut(phase);
  const zoom = clamp(finite(focus?.z, shot === "still" ? 1 : 1.25), 1, 4);
  // Keep the unit-depth stage covered even when tracking a target at the edge.
  const edge = 500 / zoom;
  const target = camera({
    x: clamp(finite(focus?.x, 500), edge, 1000 - edge),
    y: clamp(finite(focus?.y, 500), edge, 1000 - edge),
    z: zoom,
  });
  if (shot === "dolly") {
    const c = camMix(WIDE, target, u),
      margin = 500 / c.z;
    return {
      ...c,
      x: clamp(c.x, margin, 1000 - margin),
      y: clamp(c.y, margin, 1000 - margin),
    };
  }
  if (shot === "pan")
    return camMix({ ...target, x: edge }, { ...target, x: 1000 - edge }, u);
  if (shot === "orbit") {
    const angle = phase * Math.PI * 2;
    return {
      ...target,
      x:
        target.x +
        Math.min(60, target.x - edge, 1000 - edge - target.x) * Math.cos(angle),
      y:
        target.y +
        Math.min(32, target.y - edge, 1000 - edge - target.y) * Math.sin(angle),
    };
  }
  return target;
}

export type SceneLight = "morning" | "golden-hour" | "moonlight";
export const sceneLights = {
  morning: {
    x: 0.27,
    y: 0.18,
    key: 1.55,
    fill: 1.65,
    tint: "var(--gz-surface-top)",
  },
  "golden-hour": {
    x: 0.15,
    y: 0.42,
    key: 2,
    fill: 1.1,
    tint: "var(--gz-reward)",
  },
  moonlight: {
    x: 0.79,
    y: 0.13,
    key: 0.9,
    fill: 0.72,
    tint: "var(--gz-accent)",
  },
} as const;

export type ParticleKind = "rain" | "snow" | "leaves" | "fireflies" | "burst";
export type ParticleOptions = {
  kind?: ParticleKind;
  count?: number;
  seed?: number;
  duration?: number;
  wind?: number;
  quality?: "low" | "high";
};
export type SceneParticle = {
  x: number;
  y: number;
  rotation: number;
  size: number;
  opacity: number;
};
const periods = { rain: 1.15, snow: 8, leaves: 6, fireflies: 5, burst: 0.85 };

/** Looping fields wrap seamlessly. A burst runs once and has no particles outside its lifetime. */
export function sceneParticles(
  seconds: number,
  {
    kind = "fireflies",
    count = 32,
    seed = 1,
    duration,
    wind = 0,
    quality = "high",
  }: ParticleOptions = {},
): SceneParticle[] {
  const cap = quality === "low" ? 24 : 120;
  const n = clamp(Math.floor(finite(count, 32)), 0, cap);
  const lifetime = Math.max(0.001, finite(duration, periods[kind]));
  const t = finite(seconds, -1);
  if (t < 0 || (kind === "burst" && t >= lifetime)) return [];
  const phase = (t % lifetime) / lifetime;
  const drift = clamp(finite(wind, 0), -1, 1);
  const salt = Math.trunc(finite(seed, 1));
  return Array.from({ length: n }, (_, i) => {
    const r = seeded(salt + Math.imul(i, 0x9e3779b1));
    const tau = Math.PI * 2;
    const u = (phase + r()) % 1;
    const angle = tau * r();
    const size = 0.52 + 0.83 * r();
    if (kind === "burst") {
      const reach = (100 + r() * 365) * ease.out(phase);
      return {
        x: 500 + Math.cos(angle) * reach + drift * phase * 150,
        y: 500 + Math.sin(angle) * reach + phase * phase * 230,
        rotation: phase * 720 + angle * 90,
        size,
        opacity: 1 - phase * phase,
      };
    }
    if (kind === "fireflies") {
      return {
        x: 70 + 860 * r() + Math.sin(angle + u * tau) * 48,
        y: 100 + 800 * r() + Math.cos(u * tau) * 54,
        rotation: 0,
        size,
        opacity: 0.18 + 0.82 * (0.5 + 0.5 * Math.sin(2 * tau * u)),
      };
    }
    const rain = kind === "rain";
    const x =
      1040 * r() -
      20 +
      drift * (u - 0.5) * 360 +
      Math.sin(angle + u * tau) * (rain ? 0 : 54);
    return {
      x,
      y: 1100 * u - 50,
      rotation: rain
        ? (-Math.atan((drift * 360) / 1100) * 180) / Math.PI
        : 360 * u + 180 * r(),
      size,
      opacity: Math.min(1, u * 12, (1 - u) * 12) * 0.86,
    };
  });
}

export function sceneLightVars(preset: SceneLight) {
  const { x, y, tint, key, fill } = sceneLights[preset];
  return {
    "--gz-scene-x": x * 100 + "%",
    "--gz-scene-y": y * 100 + "%",
    "--gz-scene-glow": \`color-mix(in srgb, \${tint} \${key * 29}%, transparent)\`,
    "--gz-scene-fill": 65 / fill + "%",
  };
}
`;export{e as default};