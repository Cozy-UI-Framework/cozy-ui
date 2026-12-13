var e=`// Reading design tokens and turning design px into scene metres for Goozz Spatial.
// Dependency-free (only ./tokens): the PR workflow runs the tests without node_modules.
import {
  SPATIAL_TOKEN_DEFAULTS,
  SPATIAL_TOKEN_ENTRIES,
  type SpatialTokenKind,
  type SpatialTokens,
} from "./tokens";

/** One design px in metres at SpatialProvider scale 1: the 48px control-md block is 0.18 m tall. */
export const SPATIAL_METERS_PER_PX = 0.00375;

/**
 * Canvas px per metre at scale 1, i.e. 4.8 canvas px per design px: text stays sharp through a VR lens without
 * exceeding SPATIAL_TEXTURE_MAX_PX on a 1.6 m face.
 */
export const SPATIAL_TEXTURE_PX_PER_METER = 1280;

/** Longest canvas side Goozz Spatial allocates for one face. */
/** Canvas px per metre for glyph edges and fine strokes: twice a face, which only needs resolution for its border. */
export const SPATIAL_FINE_PX_PER_METER = SPATIAL_TEXTURE_PX_PER_METER * 2;

export const SPATIAL_TEXTURE_MAX_PX = 2048;

export type Bezier = readonly [number, number, number, number];

const numberOr = (raw: string | null | undefined, pattern: RegExp, fallback: number) => {
  const m = raw?.trim().match(pattern);
  const n = m ? Number(m[1]) : NaN;
  return Number.isFinite(n) ? n : fallback;
};

/** "7px" -> 7. Anything else is the fallback. */
export function parsePx(raw: string | null | undefined, fallback: number): number {
  return numberOr(raw, /^(-?\\d*\\.?\\d+)px$/, fallback);
}

/** "140ms" -> 140. */
export function parseMs(raw: string | null | undefined, fallback: number): number {
  return numberOr(raw, /^(-?\\d*\\.?\\d+)ms$/, fallback);
}

/** "82%" -> 0.82, "1.45" -> 1.45. */
export function parseRatio(raw: string | null | undefined, fallback: number): number {
  const percent = numberOr(raw, /^(\\d*\\.?\\d+)%$/, NaN);
  return Number.isFinite(percent) ? percent / 100 : numberOr(raw, /^(-?\\d*\\.?\\d+)$/, fallback);
}

/** "cubic-bezier(0.2, 0.8, 0.2, 1)" -> [0.2, 0.8, 0.2, 1]. */
export function parseCubicBezier(raw: string | null | undefined, fallback: Bezier): Bezier {
  const m = raw?.trim().match(/^cubic-bezier\\(\\s*([^)]+)\\)$/i);
  if (!m) return fallback;
  const parts = m[1].split(/[,\\s]+/).filter(Boolean).map(Number);
  return parts.length === 4 && parts.every(Number.isFinite) ? [parts[0], parts[1], parts[2], parts[3]] : fallback;
}

export type GradientStop = { at: number; color: string };
export type Gradient = { angle: number; stops: GradientStop[] };

const splitTopLevel = (text: string) => {
  const parts: string[] = [];
  let depth = 0;
  let start = 0;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (ch === "(") depth++;
    else if (ch === ")") depth--;
    else if (ch === "," && depth === 0) {
      parts.push(text.slice(start, i));
      start = i + 1;
    }
  }
  parts.push(text.slice(start));
  return parts.map((p) => p.trim()).filter(Boolean);
};

/**
 * Parses the linear gradients the kit's --gz-shadow-* tokens hold:
 * "linear-gradient(180deg, rgb(255 255 255 / 0.4) 0%, rgb(255 255 255 / 0.12) 32%)" -> stops at 0 and 0.32.
 * Positions a stop leaves out are spread between its neighbours, as CSS does. Returns null for anything else.
 */
export function parseLinearGradient(raw: string | null | undefined): Gradient | null {
  const m = raw?.trim().match(/^linear-gradient\\(\\s*(?:(-?\\d*\\.?\\d+)deg\\s*,\\s*)?(.+)\\)$/i);
  if (!m) return null;
  const stops: GradientStop[] = [];
  for (const part of splitTopLevel(m[2])) {
    const sm = part.match(/^(.*?)\\s+(-?\\d*\\.?\\d+)(%)?\\s*$/);
    const color = (sm ? sm[1] : part).trim();
    if (!color) return null;
    stops.push({ at: sm ? Number(sm[2]) / (sm[3] ? 100 : 1) : NaN, color });
  }
  if (stops.length < 2) return null;

  // CSS gives an unpositioned first and last stop 0% and 100%, then spreads the others between their neighbours.
  if (!Number.isFinite(stops[0].at)) stops[0].at = 0;
  if (!Number.isFinite(stops[stops.length - 1].at)) stops[stops.length - 1].at = 1;
  for (let i = 1; i < stops.length; ) {
    if (Number.isFinite(stops[i].at)) {
      i++;
      continue;
    }
    let j = i;
    while (!Number.isFinite(stops[j].at)) j++;
    const from = stops[i - 1].at;
    const to = stops[j].at;
    for (let k = i; k < j; k++) stops[k].at = from + ((to - from) * (k - i + 1)) / (j - i + 1);
    i = j + 1;
  }
  return { angle: m[1] ? Number(m[1]) : 180, stops };
}

/** Design px -> metres at the given SpatialProvider scale. */
export function pxToMeters(px: number, scale = 1): number {
  return px * SPATIAL_METERS_PER_PX * scale;
}

/** Canvas size for a face of the given metre size: sharp at any scale, never above SPATIAL_TEXTURE_MAX_PX. */
export function canvasSizeFor(width: number, height: number, scale = 1): [number, number] {
  const pxPerMeter = SPATIAL_TEXTURE_PX_PER_METER / Math.max(scale, 1e-6);
  const density = pxPerMeter * Math.min(1, SPATIAL_TEXTURE_MAX_PX / (Math.max(width, height) * pxPerMeter));
  return [Math.max(1, Math.round(width * density)), Math.max(1, Math.round(height * density))];
}

type TokenValue = number | string | Bezier;
type TokenTree = Record<string, Record<string, TokenValue>>;

function parseToken(kind: SpatialTokenKind, raw: string, fallback: TokenValue): TokenValue {
  switch (kind) {
    case "px":
      return parsePx(raw, fallback as number);
    case "ms":
      return parseMs(raw, fallback as number);
    case "percent":
      return parseRatio(raw, fallback as number);
    case "bezier":
      return parseCubicBezier(raw, fallback as Bezier);
    case "number": {
      const n = Number(raw);
      return Number.isFinite(n) ? n : fallback;
    }
    default:
      return raw;
  }
}

const camelCase = (name: string) => name.replace(/-([a-z0-9])/g, (_, c: string) => c.toUpperCase());

/**
 * Reads every base token through \`read("--gz-<name>")\`, falling back to the tokens.json defaults property by
 * property. Pass a getter backed by getComputedStyle(...).getPropertyValue for the live theme.
 */
export function readSpatialTokens(read: (property: string) => string): SpatialTokens {
  const defaults = SPATIAL_TOKEN_DEFAULTS as unknown as TokenTree;
  const out: TokenTree = {};
  for (const [name, kind] of SPATIAL_TOKEN_ENTRIES) {
    const dash = name.indexOf("-");
    const group = name.slice(0, dash);
    const key = camelCase(name.slice(dash + 1));
    const raw = read(\`--gz-\${name}\`).trim();
    ((out[group] ??= {})[key] = raw ? parseToken(kind, raw, defaults[group][key]) : defaults[group][key]);
  }
  return out as unknown as SpatialTokens;
}
`;export{e as default};