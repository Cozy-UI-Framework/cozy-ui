// Decision logic for the Paper painter: what the browser can play, which motion an element gets, how long a drawing takes.
// Pure (no DOM, no imports but ./types), so tests can call it. Ported from prototypes/paper/paper-pencil.js (lines 436-470, 446-452, 591).
// The painter (painter.ts) fills the environment from the browser; a missing field means "not available".
import type { FeatureEnv, PaperFeatures, PaperMotion } from "./types";

/** What the browser can play. Missing a piece only drops that piece; the component is always painted:
 *  - the drawing itself needs SMIL in SVG images and color-mix() (+ object URLs for the SVG),
 *  - the content sweep needs registered custom properties (@property),
 *  - the landing needs the individual `scale` property and additive Web Animations. */
export function detectFeatures(env: FeatureEnv = {}): PaperFeatures {
  const supports = env.supports ?? ((): boolean => false);
  const draw = !!env.smil && supports("color", "color-mix(in srgb, red 50%, transparent)") && !!env.objectUrl;
  const sweep = draw && !!env.registerProperty;
  const land = draw && supports("scale", "1") && !!env.additiveAnimation;
  return { draw, sweep, land };
}

/** The kit's own motion speed: --gz-motion-base (220ms by default). 0 switches the drawing off; 2 doubles its length. */
export function kitMotionScale(raw: string): number {
  const v = raw.trim();
  if (!v) return 1;
  const ms = v.endsWith("ms") ? parseFloat(v) : parseFloat(v) * 1000;
  return Number.isFinite(ms) ? ms / 220 : 1;
}

/** Which motion an element gets (none unless asked for). Off when the browser cannot draw, under reduced motion, or when the kit's motion is 0.
 *  Most specific wins: attr (data-pp-motion on the element or an ancestor) > CSS --pp-motion > the page default. */
export function resolveMotionMode(i: { canDraw: boolean; reduced: boolean; kitScale: number; attr?: string | null; cssVar?: string | null; pageDefault?: PaperMotion | boolean }): PaperMotion {
  if (!i.canDraw || i.reduced || i.kitScale === 0) return "none";
  const page: string = typeof i.pageDefault === "boolean" ? (i.pageDefault ? "cartoon" : "none") : (i.pageDefault ?? "none");
  const v = (i.attr || i.cssVar?.trim() || page).toLowerCase();
  return v === "none" || v === "off" || v === "false" ? "none" : v === "draw" ? "draw" : "cartoon";
}

/** Show the pencil while it draws? data-pp-pencil > --pp-pencil > the page default (shown unless turned off). */
export function resolvePencilShown(i: { attr?: string | null; cssVar?: string | null; pageDefault?: boolean }): boolean {
  const v = (i.attr || i.cssVar?.trim() || ((i.pageDefault ?? true) ? "show" : "none")).toLowerCase();
  return !(v === "none" || v === "off" || v === "false" || v === "hide");
}

/** How long a drawing takes, in ms: grows with the area, clamped to 480..1300; a redraw is 60% of an enter. */
export function durationFor(area: number, mode: "enter" | "redraw"): number {
  return Math.round(Math.min(1300, Math.max(480, 380 + Math.sqrt(area) * 2.6)) * (mode === "redraw" ? 0.6 : 1));
}

/** Any motion option (boolean from the API, a string from an attribute, or nothing) to one of the three modes. */
export function normalizeMotion(v: PaperMotion | boolean | string | undefined): PaperMotion {
  if (v === undefined || v === false) return "none";   // the library default: drawn at once, no draw-on
  if (v === true) return "cartoon";
  const s = v.toLowerCase();
  if (s === "draw" || s === "none") return s;
  return "cartoon";
}
