// Art of the store: capsule and hero images, when they exist (composed from real screenshots and real film frames by
// scripts/launch-shots.mjs --store, listed in art/manifest.json), else nothing, and the styled fallback of Cover.tsx draws the
// capsule. Dependency-free apart from the JSON.
import manifest from "./art/manifest.json";
import { PLAY_BASE } from "./config";

export const ART_BASE = `${PLAY_BASE}/art`;
type Entry = { file: string; file2x?: string; file3x?: string; alt: string };
const caps = manifest.capsules as Record<string, Entry>;
const heroes = manifest.heroes as Record<string, Entry>;
export type Art = { src: string; srcSet?: string; alt: string };

/** Widths of the files of an entry: capsules are 616 CSS px wide at 1x, 2x and 3x, heroes 1920 at 1x and 2x. The srcSet uses
 *  width descriptors, so with each use's `sizes` the browser picks a file sharp enough for the size it is shown at. */
const srcSet = (e: Entry, w: number) =>
  [[e.file, w], [e.file2x, w * 2], [e.file3x, w * 3]].filter(([f]) => f).map(([f, n]) => `${ART_BASE}/${f} ${n}w`).join(", ");

export const capsuleArt = (id: string): Art | null => {
  const e = caps[id];
  return e ? { src: `${ART_BASE}/${e.file}`, srcSet: srcSet(e, 616), alt: e.alt } : null;
};
export const heroArt = (id: string): Art | null => {
  const e = heroes[id];
  return e ? { src: `${ART_BASE}/${e.file}`, srcSet: srcSet(e, 1920), alt: e.alt } : null;
};

/** The `sizes` of each place a capsule is shown (CSS px the image takes), for the srcSet above. */
export const SIZES = {
  tile: "(max-width: 700px) 92vw, 420px",
  page: "(max-width: 900px) 92vw, 940px",
  slide: "(max-width: 900px) 92vw, 700px",
  thumb: "320px",
  mini: "160px",
  hero: "(max-width: 1440px) 100vw, 1440px",
} as const;
