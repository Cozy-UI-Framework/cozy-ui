var e=`// The kit's own words, read. A Spatial component is the 2D one drawn in depth, and the 2D one is drawn by rules
// whose values are written in CSS: a colour (#hex, rgb(), a palette role or a token by its custom property,
// transparent, and color-mix() of any of them), a length (px, cqw, and calc() over both and over custom
// properties), a box-shadow and a background of gradients over colours. This reads those words into what the
// painters take (gradient.ts, shadows.ts), so a component hands its rule's own text on and retypes no colour
// of the kit. Dependency-free: pnpm test.
import type { BoxShadow } from "./shadows";
import { SPATIAL_TOKEN_ENTRIES, type SpatialPalette, type SpatialTokenKind, type SpatialTokens } from "./tokens";

/**
 * Reads a custom property by its name, as its value is written: "--gz-outline" is a colour, "--gz-space-2" is
 * "8px", "--gz-shadow-well" is a box-shadow. Nothing (undefined) when no rule defines it. \`cqw\` is the width, in
 * design px, that one cqw is a hundredth of; without it a cqw cannot be read. \`scheme\` is the colour scheme in
 * effect, which decides what a light-dark() stands for; without it its light colour is read.
 */
export type CssRead = { (name: string): string | undefined; cqw?: number; scheme?: "light" | "dark" };

/** A colour as [red, green, blue, alpha]: channels 0..255, alpha 0..1. Transparent is black at no alpha, as CSS reads it. */
export type CssColor = [number, number, number, number];

/**
 * An amount as CSS adds them up: so many px, a share written in %, a bare number and so many degrees, each of
 * which may be nothing. "8px" is px alone, "50%" percent alone, "calc(100% - 24px)" both, and 0 comes bare.
 */
export type CssAmount = { px: number; percent: number; scalar: number; deg: number };

/** How many custom properties a value may run through before it is given up as a circle. */
const MAX_DEPTH = 8;

const NOTHING: CssAmount = { px: 0, percent: 0, scalar: 0, deg: 0 };

const KEYWORDS: Record<string, CssColor> = { transparent: [0, 0, 0, 0], black: [0, 0, 0, 1], white: [255, 255, 255, 1] };

const owns = (object: object, key: string) => Object.prototype.hasOwnProperty.call(object, key);

/** \`text\` split on a character at its top level: not on one inside (). */
function splitTop(text: string, separator = ","): string[] {
  const out: string[] = [];
  let depth = 0;
  let start = 0;
  for (let i = 0; i <= text.length; i++) {
    const ch = text[i];
    if (ch === "(") depth++;
    else if (ch === ")") depth--;
    if ((ch === separator && depth === 0) || i === text.length) {
      const part = text.slice(start, i).trim();
      if (part) out.push(part);
      start = i + 1;
    }
  }
  return out;
}

/**
 * \`text\` split into its words: a run with no space in it, and a call whole with its parentheses, the spaces and
 * commas inside included ("color-mix(in srgb, var(--glow) 28%, transparent)", "calc(var(--lift) + 4px)").
 */
function words(text: string): string[] {
  const out: string[] = [];
  let depth = 0;
  let start = -1;
  for (let i = 0; i <= text.length; i++) {
    const ch = text[i];
    if (ch === "(") depth++;
    else if (ch === ")") depth--;
    if (i === text.length || (depth === 0 && /[\\s,]/.test(ch))) {
      const word = text.slice(start, i).trim();
      if (start >= 0 && word) out.push(word);
      start = -1;
    } else if (start < 0) start = i;
  }
  return out;
}

/** Where the parenthesis opening at \`open\` is closed: the index of its ")". */
function closeOf(text: string, open: number): number {
  let depth = 0;
  for (let i = open; i < text.length; i++) {
    if (text[i] === "(") depth++;
    else if (text[i] === ")" && --depth === 0) return i;
  }
  return text.length - 1;
}

/** A whole value that is one var(): what it names, and what it falls back on when nothing defines it. */
function variable(text: string): { name: string; fallback: string } | null {
  const m = text.match(/^var\\(\\s*(--[\\w-]+)\\s*(?:,([^]*))?\\)$/i);
  return m ? { name: m[1], fallback: (m[2] ?? "").trim() } : null;
}

/**
 * \`text\` as a list with every part of it that is one var() standing for what the property says: a custom
 * property may hold several entries of a box-shadow, or several layers of a background, so what it says is
 * split again. Null when one of them cannot be read.
 */
function expanded(text: string, read: CssRead, depth: number): string[] | null {
  if (depth > MAX_DEPTH) return null;
  const out: string[] = [];
  for (const part of splitTop(text)) {
    if (!variable(part)) {
      out.push(part);
      continue;
    }
    const value = namedValue(part, read);
    const inside = value === null ? null : expanded(value, read, depth + 1);
    if (!inside) return null;
    out.push(...inside);
  }
  return out;
}

/** What a var() stands for: its value where something defines it, and its fallback where nothing does. */
function namedValue(text: string, read: CssRead): string | null {
  const named = variable(text);
  if (!named) return null;
  const value = read(named.name);
  return value !== undefined && value.trim() !== "" ? value : named.fallback || null;
}

/* ------------------------------------------------------------------ colour */

/** A colour as the painters and the materials take it: #rrggbb, or rgba() when it is not fully opaque. */
export function cssColorString([r, g, b, a]: CssColor): string {
  const whole = (c: number) => Math.round(Math.max(0, Math.min(255, c)));
  const hex = \`#\${[r, g, b].map((c) => whole(c).toString(16).padStart(2, "0")).join("")}\`;
  return a >= 1 ? hex : \`rgba(\${whole(r)}, \${whole(g)}, \${whole(b)}, \${Number(Math.max(0, a).toFixed(3))})\`;
}

/**
 * The mix of two or more colours as \`color-mix(in srgb, A [p%], B [q%])\` makes it. Each colour weighs what its
 * percentage says, one without a percentage weighs what is left of the whole, and with none written they weigh
 * alike. Where the percentages do not come to a whole, what they come to is how solid the mix is: CSS mixes
 * premultiplied, so a colour at no weight is not there at all.
 */
function mixColours(parts: string[], read: CssRead, depth: number): CssColor | null {
  const weighed: { color: CssColor; weight: number | null }[] = [];
  for (const part of parts) {
    // A weight is a percentage, written so or through a custom property (var(--gz-glass-board)).
    const listed = words(part);
    const last = listed.length > 1 ? cssAmount(listed[listed.length - 1], read, depth + 1) : null;
    const weight = last && last.px === 0 && last.deg === 0 && last.scalar === 0 ? last.percent : null;
    const color = cssColor(weight !== null ? listed.slice(0, -1).join(" ") : part, read, depth + 1);
    if (!color) return null;
    weighed.push({ color, weight });
  }
  if (weighed.length < 2) return null;
  const said = weighed.filter((one) => one.weight !== null);
  if (said.length === 0) for (const one of weighed) one.weight = 100 / weighed.length;
  else if (said.length < weighed.length) {
    const spare = Math.max(0, 100 - said.reduce((sum, one) => sum + (one.weight ?? 0), 0));
    for (const one of weighed) if (one.weight === null) one.weight = spare / (weighed.length - said.length);
  }
  const total = weighed.reduce((sum, one) => sum + (one.weight ?? 0), 0);
  if (!(total > 0)) return [0, 0, 0, 0];
  // Less than a whole: the mix keeps that share of how solid its colours are. More: they are scaled back to one.
  const whole = Math.min(1, total / 100);
  let alpha = 0;
  const carried = [0, 0, 0];
  for (const { color, weight } of weighed) {
    const share = ((weight ?? 0) / total) * whole * color[3];
    alpha += share;
    for (let i = 0; i < 3; i++) carried[i] += share * color[i];
  }
  return alpha === 0 ? [0, 0, 0, 0] : [carried[0] / alpha, carried[1] / alpha, carried[2] / alpha, alpha];
}

/**
 * A colour of the kit, read: "#fff", "#fff8", "rgb(255 255 255 / 0.55)", "rgba(0, 0, 0, 0.12)", "transparent",
 * "var(--gz-surface-top)" (with its fallback: "var(--rarity, transparent)"), "color-mix(in srgb, …)" of any of
 * these, and "light-dark(a, b)" as the scheme in effect picks it (glass.css's --gz-glass-fill). Null for what the
 * kit's painters do not read: currentColor, a colour space but srgb.
 */
export function cssColor(text: string, read: CssRead, depth = 0): CssColor | null {
  const said = text.trim();
  if (!said || depth > MAX_DEPTH) return null;
  const call = said.match(/^([a-z-]+)\\(([^]*)\\)$/i);
  if (call) {
    switch (call[1].toLowerCase()) {
      case "var": {
        const value = namedValue(said, read);
        return value ? cssColor(value, read, depth + 1) : null;
      }
      case "color-mix": {
        const args = splitTop(call[2]);
        return /^in\\s+srgb$/i.test(args[0] ?? "") ? mixColours(args.slice(1), read, depth) : null;
      }
      case "light-dark": {
        // The first colour in a light scheme, the second in a dark one.
        const args = splitTop(call[2]);
        return args.length === 2 ? cssColor(args[read.scheme === "dark" ? 1 : 0], read, depth + 1) : null;
      }
      case "rgb":
      case "rgba": {
        // Each channel, and the alpha, may be written as a custom property (rgb(255 255 255 / var(--gz-glass-sheen-alpha))).
        const numbers = call[2]
          .split(/[\\s,/]+/)
          .filter(Boolean)
          .map((token) => cssAmount(token, read, depth + 1))
          .map((amount) => (amount && amount.px === 0 && amount.deg === 0 ? amount.scalar + amount.percent / 100 : Number.NaN));
        if (numbers.length < 3 || numbers.length > 4 || numbers.some((n) => !Number.isFinite(n))) return null;
        return [numbers[0], numbers[1], numbers[2], Math.max(0, Math.min(1, numbers[3] ?? 1))];
      }
      default:
        return null;
    }
  }
  const hex = said.match(/^#([0-9a-f]{3,8})$/i);
  if (hex) {
    const raw = hex[1];
    const full = raw.length <= 4 ? [...raw].map((c) => c + c).join("") : raw;
    if (full.length !== 6 && full.length !== 8) return null;
    return [parseInt(full.slice(0, 2), 16), parseInt(full.slice(2, 4), 16), parseInt(full.slice(4, 6), 16), full.length === 8 ? parseInt(full.slice(6, 8), 16) / 255 : 1];
  }
  return KEYWORDS[said.toLowerCase()] ?? null;
}

/** A colour of the kit as a string the painters take, or null when it cannot be read. */
export function cssColorText(text: string, read: CssRead): string | null {
  const color = cssColor(text, read);
  return color ? cssColorString(color) : null;
}

/* ------------------------------------------------------------------ amounts */

const add = (a: CssAmount, b: CssAmount, sign: 1 | -1): CssAmount => ({
  px: a.px + sign * b.px,
  percent: a.percent + sign * b.percent,
  scalar: a.scalar + sign * b.scalar,
  deg: a.deg + sign * b.deg,
});
const times = (a: CssAmount, n: number): CssAmount => ({ px: a.px * n, percent: a.percent * n, scalar: a.scalar * n, deg: a.deg * n });
const bare = (a: CssAmount): number | null => (a.px === 0 && a.percent === 0 && a.deg === 0 ? a.scalar : null);

/** The tokens of an expression: a number with its unit, a call whole, and each of ( ) + - * / apart. */
function tokenise(text: string): string[] {
  const out: string[] = [];
  let i = 0;
  while (i < text.length) {
    const ch = text[i];
    if (/\\s/.test(ch)) {
      i++;
      continue;
    }
    if ("()+*/".includes(ch)) {
      out.push(ch);
      i++;
      continue;
    }
    // A minus is the sign of what follows it, or the operator between two amounts: the token before it says
    // which, for CSS writes its operators with a space on each side and a sign with none.
    const before = out[out.length - 1];
    if (ch === "-" && before !== undefined && before !== "(" && !"+-*/".includes(before)) {
      out.push("-");
      i++;
      continue;
    }
    const number = text.slice(i).match(/^-?\\d*\\.?\\d+(?:e-?\\d+)?(?:px|cqw|%|deg)?/i);
    if (number) {
      out.push(number[0]);
      i += number[0].length;
      continue;
    }
    const call = text.slice(i).match(/^-?[a-z-]+\\(/i);
    if (call) {
      const end = closeOf(text, i + call[0].length - 1);
      out.push(text.slice(i, end + 1));
      i = end + 1;
      continue;
    }
    out.push(ch);
    i++;
  }
  return out;
}

/** An amount a single token makes: "8px", "50%", "1.2cqw", "0", "12deg". Null for another unit (em, vw, ms). */
function ofToken(token: string, read: CssRead): CssAmount | null {
  const m = token.match(/^(-?\\d*\\.?\\d+(?:e-?\\d+)?)(px|cqw|%|deg)?$/i);
  if (!m) return null;
  const value = Number(m[1]);
  switch (m[2]?.toLowerCase()) {
    case undefined:
      return { ...NOTHING, scalar: value };
    case "px":
      return { ...NOTHING, px: value };
    case "%":
      return { ...NOTHING, percent: value };
    case "deg":
      return { ...NOTHING, deg: value };
    case "cqw":
      return read.cqw === undefined ? null : { ...NOTHING, px: (value * read.cqw) / 100 };
    default:
      return null;
  }
}

/** An expression read left to right: a sum of terms, each a product or a quotient of factors. */
function readExpression(tokens: string[], at: { i: number }, read: CssRead, depth: number): CssAmount | null {
  const factor = (): CssAmount | null => {
    const token = tokens[at.i++];
    if (token === undefined) return null;
    if (token === "(") {
      const inner = readExpression(tokens, at, read, depth);
      return tokens[at.i++] === ")" ? inner : null;
    }
    const call = token.match(/^(-?)([a-z-]+)\\(([^]*)\\)$/i);
    if (!call) return ofToken(token, read);
    if (depth > MAX_DEPTH) return null;
    // calc() is an expression of its own; var() stands for whatever its value is.
    if (call[2].toLowerCase() === "calc") return readWhole(call[3], read, depth + 1);
    if (call[2].toLowerCase() === "var") {
      const value = namedValue(token.slice(call[1].length), read);
      return value === null ? null : readWhole(call[1] + value, read, depth + 1);
    }
    return null;
  };
  const term = (): CssAmount | null => {
    let value = factor();
    while (value && (tokens[at.i] === "*" || tokens[at.i] === "/")) {
      const operator = tokens[at.i++];
      const by = factor();
      if (by === null) return null;
      // A product is a number times an amount, whichever way round they are written; a quotient is an amount over a number.
      const left = bare(value);
      const right = bare(by);
      if (operator === "/") {
        if (right === null || right === 0) return null;
        value = times(value, 1 / right);
      } else if (right !== null) value = times(value, right);
      else if (left !== null) value = times(by, left);
      else return null;
    }
    return value;
  };
  let value = term();
  while (value && (tokens[at.i] === "+" || tokens[at.i] === "-")) {
    const sign = tokens[at.i++] === "+" ? 1 : -1;
    const next = term();
    if (!next) return null;
    value = add(value, next, sign);
  }
  return value;
}

/** An expression that is a whole value: nothing of it may be left over. */
function readWhole(text: string, read: CssRead, depth: number): CssAmount | null {
  const at = { i: 0 };
  const amount = readExpression(tokenise(text), at, read, depth);
  return amount && at.i === tokenise(text).length ? amount : null;
}

/**
 * An amount as CSS writes it: "8px", "1.2cqw" (with read.cqw), "calc(var(--lift) + 4px)", "calc(100% - 24px)",
 * a bare 0. Null for what cannot be read: another unit, a custom property nothing defines, a circle.
 */
export function cssAmount(text: string, read: CssRead, depth = 0): CssAmount | null {
  const said = text.trim();
  if (!said || depth > MAX_DEPTH) return null;
  const value = variable(said) ? namedValue(said, read) : said;
  if (value === null) return null;
  const amount = readWhole(value, read, depth);
  return amount && Number.isFinite(amount.px + amount.percent + amount.scalar + amount.deg) ? amount : null;
}

/** An amount as so many design px, or null when it is not a plain length: a percentage or an angle in it, a number but 0 without its unit. */
export function cssPx(text: string, read: CssRead): number | null {
  const amount = cssAmount(text, read);
  if (!amount || amount.percent !== 0 || amount.deg !== 0 || amount.scalar !== 0) return null;
  return amount.px;
}

/* ------------------------------------------------------------------ box shadows */

/** One entry of a box-shadow, with the side it falls on. */
type ShadowEntry = { inset: boolean; shadow: BoxShadow };

/**
 * The entries of a box-shadow as its rule writes it ("0 4px 10px -4px color-mix(in srgb, var(--gz-contact) 55%,
 * transparent)", "inset 0 3px 0 color-mix(in srgb, var(--gz-surface-top) 88%, #fff)", or a token that holds them),
 * each with its colour read whole, in the order the rule lists them. Null when an entry cannot be read (a colour
 * the kit's painters do not take, a length that is not px): a shadow is never cut where a colour has a comma in
 * it, and none is dropped in silence.
 */
function shadowEntries(text: string, read: CssRead, depth = 0): ShadowEntry[] | null {
  const parts = expanded(text, read, depth);
  if (!parts) return null;
  const out: ShadowEntry[] = [];
  for (const entry of parts) {
    if (/^none$/i.test(entry)) continue;
    const inset = /^inset\\b/i.test(entry);
    const listed = words(entry.replace(/^inset\\s+/i, ""));
    // Up to four lengths come first (x, y, blur, spread) and the colour is what is left; a colour written first is read too.
    const first = cssColor(listed[0] ?? "", read);
    const lengths: CssAmount[] = [];
    let at = first ? 1 : 0;
    while (lengths.length < 4 && at < listed.length) {
      const amount = cssAmount(listed[at], read, depth);
      if (!amount) break;
      lengths.push(amount);
      at++;
    }
    const color = first ?? cssColor(listed.slice(at).join(" "), read, depth);
    const px = lengths.map((amount) => (amount.percent === 0 && amount.deg === 0 && amount.scalar === 0 ? amount.px : Number.NaN));
    if (!color || lengths.length < 2 || px.some((n) => !Number.isFinite(n))) return null;
    out.push({ inset, shadow: { x: px[0], y: px[1], blur: px[2] ?? 0, spread: px[3] ?? 0, color: cssColorString([color[0], color[1], color[2], 1]), alpha: color[3] } });
  }
  return out;
}

/** Every entry of a box-shadow of the kit, read whole; null when one of them cannot be. */
export function cssShadows(text: string, read: CssRead): BoxShadow[] | null {
  const entries = shadowEntries(text, read);
  return entries?.map((entry) => entry.shadow) ?? null;
}

/** The entries of a box-shadow that fall inside the piece, the first on top; null when one cannot be read. */
export function cssInsetShadows(text: string, read: CssRead): BoxShadow[] | null {
  const entries = shadowEntries(text, read);
  return entries?.filter((entry) => entry.inset).map((entry) => entry.shadow) ?? null;
}

/** The entries of a box-shadow that fall outside the piece, the first on top; null when one cannot be read. */
export function cssOuterShadows(text: string, read: CssRead): BoxShadow[] | null {
  const entries = shadowEntries(text, read);
  return entries?.filter((entry) => !entry.inset).map((entry) => entry.shadow) ?? null;
}

/* ------------------------------------------------------------------ letters */

/** The stroke a rule draws round its letters: how wide in design px, and in what colour (none, where the rule takes it away). */
export type CssTextStroke = { width: number; color: string | null };

/**
 * Reads -webkit-text-stroke as its rule writes it: "4px var(--gz-map-halo)" (a width and a colour, in either
 * order), or "0" where a rule takes the stroke away (then the width is 0 and there is no colour). Null when it
 * cannot be read.
 */
export function cssTextStroke(text: string, read: CssRead): CssTextStroke | null {
  const said = text.trim();
  if (!said) return null;
  const value = variable(said) ? namedValue(said, read) : said;
  if (value === null) return null;
  if (/^none$/i.test(value)) return { width: 0, color: null };
  const away = cssAmount(value, read);
  if (away && away.px === 0 && away.percent === 0 && away.scalar === 0 && away.deg === 0) return { width: 0, color: null };
  const listed = words(value);
  // A width and a colour, whichever way round the rule writes them.
  const first = cssColorText(listed[0] ?? "", read);
  const width = cssPx(listed[first ? 1 : 0] ?? "", read);
  const color = first ?? cssColorText(listed.slice(1).join(" "), read);
  return width !== null && width > 0 && color ? { width, color } : null;
}

/**
 * The shadows a rule lays under its letters (text-shadow: "0 1px 0 var(--gz-primary-wall)"), read as a
 * box-shadow's are: never inset, and with no spread. Null when one cannot be read; "none" is an empty list.
 */
export function cssTextShadows(text: string, read: CssRead): BoxShadow[] | null {
  const entries = shadowEntries(text, read);
  if (!entries) return null;
  const out: BoxShadow[] = [];
  for (const { inset, shadow } of entries) {
    if (inset || shadow.spread !== 0) return null;
    out.push({ ...shadow, spread: 0 });
  }
  return out;
}

/* ------------------------------------------------------------------ gradients and backgrounds */

/**
 * Where a stop, an end or the centre of a gradient stands: a share of the way (percent, 50 is half), so many px,
 * or in degrees for one that turns round; each of them may be nothing, and at null the rule says nothing.
 */
export type CssPlace = CssAmount;

/** One stop of a gradient: a colour read whole, and where it stands from its start, when the rule says. */
export type CssStop = { color: string; at: CssPlace | null };

/**
 * A gradient as its rule writes it. A linear one runs at \`angle\` degrees clockwise from straight up (180 is top
 * to bottom; "to top right" is read as it points in a square box); a radial one is a circle, or an ellipse of
 * \`radii\`, about \`at\`, and without either it runs to the farthest corner; a conic one turns from \`from\` degrees,
 * clockwise from straight up, about \`at\`. A repeating one tiles its round.
 */
export type CssGradient = {
  shape: "linear" | "radial" | "conic";
  repeating: boolean;
  angle: number;
  circle: boolean;
  radii: [CssPlace, CssPlace] | null;
  at: [CssPlace, CssPlace];
  from: number;
  stops: CssStop[];
};

type Geometry = Omit<CssGradient, "stops">;

const CENTRE: CssPlace = { ...NOTHING, percent: 50 };

/** A position written in a word (left, center, top, right, bottom) or as an amount. */
function placeOf(word: string, read: CssRead): CssPlace | null {
  const named = ({ left: 0, top: 0, center: 50, centre: 50, right: 100, bottom: 100 } as Record<string, number>)[word.toLowerCase()];
  return named !== undefined ? { ...NOTHING, percent: named } : cssAmount(word, read);
}

/** The stops written in one comma-separated part: a colour, and where it stands once or twice (a colour that holds from one place to another). */
function stopsOf(part: string, read: CssRead): CssStop[] | null {
  const listed = words(part);
  const color = cssColorText(listed[0] ?? "", read);
  if (!color) return null;
  const places = listed.slice(1).map((word) => cssAmount(word, read));
  if (places.length > 2 || places.some((place) => !place)) return null;
  return places.length === 0 ? [{ color, at: null }] : places.map((at) => ({ color, at }));
}

/** The geometry that may come before the stops of a gradient, when the rule writes one: an empty text is the geometry by default. */
function geometryOf(shape: CssGradient["shape"], head: string, read: CssRead): Geometry | null {
  const out: Geometry = { shape, repeating: false, angle: 180, circle: false, radii: null, at: [CENTRE, CENTRE], from: 0 };
  const listed = words(head);
  if (listed.length === 0) return out;
  let i = 0;
  if (shape === "linear") {
    if (/deg$/i.test(listed[0])) {
      out.angle = Number(listed[0].slice(0, -3));
      i = 1;
    } else if (listed[0]?.toLowerCase() === "to") {
      const side = (word: string | undefined) => ({ top: [0, -1], bottom: [0, 1], left: [-1, 0], right: [1, 0] } as Record<string, number[]>)[word?.toLowerCase() ?? ""];
      const first = side(listed[1]);
      const second = listed.length > 2 ? side(listed[2]) : null;
      if (!first || (listed.length > 2 && !second)) return null;
      const [dx, dy] = second ? [first[0] + second[0], first[1] + second[1]] : first;
      out.angle = ((Math.atan2(dx, -dy) * 180) / Math.PI + 360) % 360;
      i = second ? 3 : 2;
    } else return null;
  } else if (shape === "radial") {
    const keyword = listed[0]?.toLowerCase();
    if (keyword === "circle") {
      out.circle = true;
      i = 1;
    } else if (keyword === "ellipse" || (keyword && /^(closest|farthest)-/.test(keyword))) i = 1;
    else if (listed.length > 1) {
      // Two sizes: an ellipse so wide and so tall.
      const x = cssAmount(listed[0], read);
      const y = cssAmount(listed[1], read);
      if (!x || !y) return null;
      out.radii = [x, y];
      i = 2;
    }
  } else if (/^from$/i.test(listed[0])) {
    if (!/deg$/i.test(listed[1] ?? "")) return null;
    out.from = Number(listed[1].slice(0, -3));
    i = 2;
  }
  if (shape !== "linear" && listed[i]?.toLowerCase() === "at") {
    const x = placeOf(listed[i + 1] ?? "", read);
    const y = placeOf(listed[i + 2] ?? "", read);
    if (!x || !y) return null;
    out.at = [x, y];
    i += 3;
  }
  return i === listed.length && Number.isFinite(out.angle) && Number.isFinite(out.from) ? out : null;
}

/**
 * A gradient as its rule writes it, or null: "linear-gradient(180deg, var(--gz-surface-top) 0%, …)",
 * "radial-gradient(circle at 35% 28%, …)", "repeating-linear-gradient(-45deg, …)", "repeating-conic-gradient(from 0deg, …)".
 */
export function cssGradient(text: string, read: CssRead, depth = 0): CssGradient | null {
  const said = text.trim();
  if (variable(said)) {
    if (depth > MAX_DEPTH) return null;
    const value = namedValue(said, read);
    return value === null ? null : cssGradient(value, read, depth + 1);
  }
  const m = said.match(/^(repeating-)?(linear|radial|conic)-gradient\\(([^]*)\\)$/i);
  if (!m) return null;
  const shape = m[2].toLowerCase() as CssGradient["shape"];
  const parts = splitTop(m[3]);
  const withGeometry = parts.length > 1 ? geometryOf(shape, parts[0], read) : null;
  const geometry = withGeometry ?? geometryOf(shape, "", read);
  if (!geometry) return null;
  const stops: CssStop[] = [];
  for (const part of parts.slice(withGeometry ? 1 : 0)) {
    const readStops = stopsOf(part, read);
    if (!readStops) return null;
    stops.push(...readStops);
  }
  return stops.length >= 2 ? { ...geometry, repeating: Boolean(m[1]), stops } : null;
}

/** One layer of a background, the first on top: an image (a gradient) or a colour, with where the image stands, how large it is, and whether it tiles. */
export type CssLayer = {
  gradient: CssGradient | null;
  color: string | null;
  /** Where the image stands in the box (x, y): a share of the room the image leaves, or so many px. Null: the rule says nothing, which is the top left corner. */
  at: [CssPlace, CssPlace] | null;
  /** How large the image is (width, height): a share of the box, or so many px. Null: the rule says nothing, which is the box itself. */
  size: [CssPlace, CssPlace] | null;
  /** Whether the image tiles where it is smaller than the box. */
  repeat: boolean;
};

const REPEATS: Record<string, boolean> = { "no-repeat": false, repeat: true, "repeat-x": true, "repeat-y": true, round: true, space: true };

/**
 * The background of a rule as it is written: its layers in the order the rule lists them, the first on top
 * ("radial-gradient(circle at 50% 38%, …), var(--gz-surface-sunken)", "linear-gradient(100deg, …) 0 0 / 300% 100%,
 * var(--gz-surface-sunken)", or a token that holds them). Null when a layer cannot be read.
 */
export function cssBackground(text: string, read: CssRead, depth = 0): CssLayer[] | null {
  const parts = expanded(text, read, depth);
  if (!parts) return null;
  const out: CssLayer[] = [];
  for (const part of parts) {
    if (/^(none|inherit)$/i.test(part)) continue;
    const listed = words(part);
    const gradient = /^(?:repeating-)?(?:linear|radial|conic)-gradient\\(/i.test(listed[0] ?? "") ? cssGradient(listed[0], read, depth) : null;
    if (!gradient) {
      const color = cssColorText(part, read);
      if (!color) return null;
      out.push({ gradient: null, color, at: null, size: null, repeat: true });
      continue;
    }
    // What follows an image: where it stands, how large it is after a slash, and whether it tiles.
    const layer: CssLayer = { gradient, color: null, at: null, size: null, repeat: true };
    const rest = listed.slice(1);
    let i = 0;
    const places: CssPlace[] = [];
    while (i < rest.length && rest[i] !== "/") {
      const place = placeOf(rest[i], read);
      if (!place) break;
      places.push(place);
      i++;
    }
    if (places.length) layer.at = [places[0], places[1] ?? places[0]];
    if (rest[i] === "/") {
      const x = cssAmount(rest[i + 1] ?? "", read);
      const y = rest[i + 2] === undefined ? x : cssAmount(rest[i + 2], read);
      if (!x || !y) return null;
      layer.size = [x, y];
      i += 3;
    }
    for (; i < rest.length; i++) {
      const repeat = REPEATS[rest[i].toLowerCase()];
      if (repeat === undefined) return null;
      layer.repeat = repeat;
    }
    out.push(layer);
  }
  return out;
}

/* ------------------------------------------------------------------ reading the theme */

const camelCase = (name: string) => name.replace(/-([a-z0-9])/g, (_, c: string) => c.toUpperCase());

/** A token as its custom property says it: --gz-space-2 is "8px", --gz-motion-fast "140ms", --gz-shadow-well what it holds. */
function tokenText(kind: SpatialTokenKind, value: unknown): string | undefined {
  if (value === undefined || value === null) return undefined;
  if (kind === "bezier") return Array.isArray(value) ? \`cubic-bezier(\${value.join(", ")})\` : undefined;
  if (kind === "raw") return typeof value === "string" ? value : undefined;
  // A percentage is kept in the tokens as a share (55% is 0.55): it is written back as the rule wrote it.
  return typeof value === "number" ? \`\${kind === "percent" ? value * 100 : value}\${kind === "px" ? "px" : kind === "ms" ? "ms" : kind === "percent" ? "%" : ""}\` : undefined;
}

const TOKEN_KINDS = new Map<string, SpatialTokenKind>(SPATIAL_TOKEN_ENTRIES);

/**
 * Reads the kit's custom properties from a palette and its tokens, by the names the rules give them
 * (--gz-surface-top, --gz-space-2, --gz-motion-ease-bounce, --gz-shadow-well). \`extra\` stands for the properties
 * a rule sets on its own element (--rarity, --glow, --tone), read first; \`other\` answers for the rest and is
 * asked last, and without a DOM there is nothing else to ask, which is what the tests run on. \`containerWidth\`
 * is the width, in design px, that a cqw of the rule is a share of.
 */
export function cssReadFrom(
  palette: SpatialPalette,
  tokens: SpatialTokens,
  extra: Record<string, string> = {},
  other?: (name: string) => string | undefined,
  containerWidth?: number,
): CssRead {
  const read: CssRead = (name) => {
    if (owns(extra, name)) return extra[name];
    if (!name.startsWith("--gz-")) return other?.(name);
    const suffix = name.slice(5);
    const role = camelCase(suffix) as keyof SpatialPalette;
    if (owns(palette, role)) return palette[role];
    const kind = TOKEN_KINDS.get(suffix);
    if (!kind) return other?.(name);
    const dash = suffix.indexOf("-");
    const value = tokenText(kind, (tokens as unknown as Record<string, Record<string, unknown>>)[suffix.slice(0, dash)]?.[camelCase(suffix.slice(dash + 1))]);
    return value ?? other?.(name);
  };
  if (containerWidth !== undefined) read.cqw = containerWidth;
  return read;
}

/** The same reading, for a rule that sets custom properties on its own element: their values stand before the theme's. */
export function withVars(read: CssRead, vars: Record<string, string>): CssRead {
  const next: CssRead = (name) => (owns(vars, name) ? vars[name] : read(name));
  next.cqw = read.cqw;
  next.scheme = read.scheme;
  return next;
}

/** The same reading, inside a container \`width\` design px wide: one cqw is a hundredth of it. */
export function withContainer(read: CssRead, width: number): CssRead {
  const next: CssRead = (name) => read(name);
  next.cqw = width;
  next.scheme = read.scheme;
  return next;
}

/** The same reading, in a colour scheme: what a light-dark() of the kit stands for in it. */
export function withScheme(read: CssRead, scheme: "light" | "dark"): CssRead {
  const next: CssRead = (name) => read(name);
  next.cqw = read.cqw;
  next.scheme = scheme;
  return next;
}
`;export{e as default};