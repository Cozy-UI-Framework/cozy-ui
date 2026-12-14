// Art of the store: capsule and hero images, when they exist (made by scripts/play-art.mjs, listed in art/manifest.json),
// else nothing, and the styled fallback of Cover.tsx draws the capsule. Dependency-free apart from the JSON.
import manifest from "./art/manifest.json";
import { PLAY_BASE } from "./config";

export const ART_BASE = `${PLAY_BASE}/art`;
type Entry = { file: string; file2x?: string; alt: string };
const caps = manifest.capsules as Record<string, Entry>;
const heroes = manifest.heroes as Record<string, Entry>;

export const capsuleArt = (id: string): { src: string; srcSet?: string; alt: string } | null => {
  const e = caps[id];
  return e ? { src: `${ART_BASE}/${e.file}`, srcSet: e.file2x ? `${ART_BASE}/${e.file} 1x, ${ART_BASE}/${e.file2x} 2x` : undefined, alt: e.alt } : null;
};
export const heroArt = (id: string): { src: string; srcSet?: string; alt: string } | null => {
  const e = heroes[id];
  return e ? { src: `${ART_BASE}/${e.file}`, alt: e.alt } : null;
};
