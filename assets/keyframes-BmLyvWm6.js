var e=`// The keyframes of the kit as its stylesheet writes them, read for the scene. A component names the \`animation:\`
// its rule plays, exactly as components.css has it ("gz-stripes 900ms linear infinite"), and the body of the
// @keyframes it names, and readSpatialKeyframes makes what spatialPoseAt samples: there is no number to retype,
// and a test holds the two strings against the stylesheet. kitAnimation() (kit-keyframes.ts) brings the body by
// its name, so a component writes the shorthand alone. A pure module (nothing imported but the tokens and the
// easing curves), so it runs under node: pnpm test.
import type { SpatialDirection, SpatialFill, SpatialKey, SpatialKeyframes, SpatialLength } from "./material";
import { SPATIAL_EASINGS } from "./motion";
import { SPATIAL_TOKEN_DEFAULTS, type SpatialTokens } from "./tokens";
import type { Bezier } from "./units";

/** \`text\` cut where \`separator\` matches outside every pair of parentheses: "a, cubic-bezier(0, 1, 0, 1)", or into its words. */
function splitTop(text: string, separator: RegExp): string[] {
  const parts: string[] = [];
  let depth = 0;
  let start = 0;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (ch === "(") depth++;
    else if (ch === ")") depth--;
    else if (depth === 0 && separator.test(ch)) {
      parts.push(text.slice(start, i));
      start = i + 1;
    }
  }
  parts.push(text.slice(start));
  return parts.map((part) => part.trim()).filter(Boolean);
}

/** A time as the shorthand writes it: 900ms, 1.4s, a bare 0, or one of the kit's --gz-motion-instant, -fast, -base and -slow. */
function readTime(token: string, tokens: SpatialTokens): number | null {
  if (token === "0") return 0;
  const time = token.match(/^(\\d*\\.?\\d+)(ms|s)$/);
  if (time) return Number(time[1]) * (time[2] === "s" ? 1000 : 1);
  const named = token.match(/^var\\(--gz-motion-(instant|fast|base|slow)\\)$/);
  return named ? tokens.motion[named[1] as "instant" | "fast" | "base" | "slow"] : null;
}

/** A token of an \`animation:\` shorthand as an easing: a CSS keyword, a cubic-bezier(), or one of the kit's --gz-motion-ease-* tokens. */
function easingOf(token: string, tokens: SpatialTokens): Bezier | null {
  if (Object.hasOwn(SPATIAL_EASINGS, token)) return SPATIAL_EASINGS[token];
  const number = String.raw\`-?\\d*\\.?\\d+\`;
  const bezier = token.match(new RegExp(\`^cubic-bezier\\\\(\\\\s*(\${number})\\\\s*,\\\\s*(\${number})\\\\s*,\\\\s*(\${number})\\\\s*,\\\\s*(\${number})\\\\s*\\\\)$\`));
  if (bezier) return [Number(bezier[1]), Number(bezier[2]), Number(bezier[3]), Number(bezier[4])];
  const named = token.match(/^var\\(--gz-motion-(ease-[a-z-]+)\\)$/);
  if (named) {
    const key = named[1].replace(/-([a-z])/g, (_, c: string) => c.toUpperCase());
    const value = (tokens.motion as unknown as Record<string, unknown>)[key];
    if (Array.isArray(value) && value.length === 4 && value.every((n) => typeof n === "number")) {
      const [x1, y1, x2, y2] = value as number[];
      return [x1, y1, x2, y2];
    }
  }
  return null;
}

/** The fill modes and the directions of CSS, by the word the shorthand writes. */
const FILLS: Record<string, SpatialFill> = { none: "none", forwards: "forwards", backwards: "backwards", both: "both" };
const DIRECTIONS: Record<string, SpatialDirection> = { normal: "normal", reverse: "reverse", alternate: "alternate", "alternate-reverse": "alternate-reverse" };

/**
 * What the shorthand says, a word at a time. Its first word is the name of the @keyframes it plays. The first
 * time is the duration and a second one the delay before it starts; the easing is a keyword, a cubic-bezier() or
 * one of the kit's tokens; the fill mode and the direction are the words of CSS. What is not a pose's to play
 * (steps(), a delay the rule computes, more than one round) is named in \`unsupported\` for the caller to see.
 */
function readTiming(shorthand: string, tokens: SpatialTokens, unsupported: string[]) {
  const [name, ...words] = splitTop(shorthand, /\\s/);
  let durationMs: number | null = null;
  let delayMs = 0;
  let ease: Bezier | null = null;
  let fill: SpatialFill = "none";
  let direction: SpatialDirection = "normal";
  for (const word of words) {
    const time = readTime(word, tokens);
    if (time !== null) {
      if (durationMs === null) durationMs = time;
      else delayMs = time;
      continue;
    }
    const found = easingOf(word, tokens);
    if (found) {
      ease = found;
      continue;
    }
    if (word === "infinite" || word === "running") continue;
    if (Object.hasOwn(FILLS, word)) {
      fill = FILLS[word];
      continue;
    }
    if (Object.hasOwn(DIRECTIONS, word)) {
      direction = DIRECTIONS[word];
      continue;
    }
    const rounds = word.match(/^\\d+$/);
    if (rounds) {
      if (word !== "1") unsupported.push(\`animation: \${word} rounds\`);
      continue;
    }
    unsupported.push(\`animation: \${word}\`);
  }
  // CSS defaults: no duration, the keyword ease, and no fill.
  return { name, durationMs: durationMs ?? 0, delayMs, ease: ease ?? SPATIAL_EASINGS.ease, fill, direction };
}

/** A length as CSS writes it in a keyframe: px, a share in %, or a bare zero. Never -0. */
function readLength(token: string | undefined): SpatialLength | null {
  if (!token) return null;
  const px = token.match(/^-?\\d*\\.?\\d+px$/);
  if (px) return { px: Number(token.slice(0, -2)) || 0, share: 0 };
  const share = token.match(/^-?\\d*\\.?\\d+%$/);
  if (share) return { px: 0, share: Number(token.slice(0, -1)) / 100 || 0 };
  if (token === "0") return { px: 0, share: 0 };
  return null;
}

/** Where a background's position in keywords puts a layer: left and top are nothing, center half, right and bottom the whole room. */
const SIDES: Record<string, number> = { left: 0, top: 0, center: 0.5, right: 1, bottom: 1 };
const ZERO: SpatialLength = { px: 0, share: 0 };
/** A position of one length is centred on the other axis, as CSS centres it. */
const CENTRE: SpatialLength = { px: 0, share: 0.5 };

function readPosition(token: string | undefined): SpatialLength | null {
  return readLength(token) ?? (token !== undefined && Object.hasOwn(SIDES, token) ? { px: 0, share: SIDES[token] } : null);
}

/** A scale as CSS writes it: one number for both axes, or one for each. */
function readScale(value: string): [number, number] | null {
  const scale = value.match(/^(-?\\d*\\.?\\d+)(?:\\s+(-?\\d*\\.?\\d+))?$/);
  return scale ? [Number(scale[1]) || 0, Number(scale[2] ?? scale[1]) || 0] : null;
}

/** A rotation as CSS writes it in the kit: degrees, or a bare zero. */
function readTurn(value: string): number | null {
  if (value === "0") return 0;
  return /^-?\\d*\\.?\\d+deg$/.test(value) ? Number.parseFloat(value) || 0 : null;
}

/** A translate as CSS writes it, "x [y [z]]": y is 0 when it is left out, and z has to be 0 for a pose to carry it. */
function readTranslate(value: string): { x: SpatialLength; y: SpatialLength } | null {
  const lengths = splitTop(value, /\\s/);
  const [x, y, z] = lengths.map(readLength);
  // Every length but the ones left out has to read: a unit a pose does not know is not a zero.
  if (!x || lengths.length > 3 || (lengths.length > 1 && !y) || (lengths.length > 2 && (!z || z.px !== 0 || z.share !== 0))) return null;
  return { x, y: y ?? ZERO };
}

/**
 * Writes a CSS translate into a key: CSS y runs down, where the pose's runs up, px and share alike. A length that
 * is declared names its part, at zero or not, so a keyframe that says translate: 0 0 holds the piece there while
 * the keyframes around it move.
 */
function carryMove(key: SpatialKey, move: { x: SpatialLength; y: SpatialLength }) {
  key.x = move.x.px;
  key.y = -move.y.px || 0;
  if (move.x.share) key.xShare = move.x.share;
  if (move.y.share) key.yShare = -move.y.share;
}

/**
 * A transform list as the kit writes it: translate, translateY, translateX, rotate and scale, and none. It is
 * read when its functions stand in the order the pose composes its parts in (translate, then rotate, then scale,
 * as CSS's own transform properties do); in any other order the two would not compose alike, and it is not read.
 */
function readTransform(value: string, key: SpatialKey): boolean {
  if (value === "none") return true;
  let stage = 0;
  for (const token of splitTop(value, /\\s/)) {
    const fn = token.match(/^([a-zA-Z]+)\\(([^()]*)\\)$/);
    if (!fn) return false;
    const args = fn[2].trim();
    if (fn[1] === "translate" || fn[1] === "translateX" || fn[1] === "translateY") {
      if (stage !== 0 || "x" in key || "y" in key || "xShare" in key || "yShare" in key) return false;
      let move = readTranslate(args);
      if (fn[1] !== "translate") {
        const only = splitTop(args, /\\s/).map(readLength);
        move = only.length === 1 && only[0] ? (fn[1] === "translateX" ? { x: only[0], y: ZERO } : { x: ZERO, y: only[0] }) : null;
      }
      if (!move) return false;
      carryMove(key, move);
    } else if (fn[1] === "rotate") {
      if (stage > 1) return false;
      stage = 1;
      const turn = readTurn(args);
      if (turn === null) return false;
      key.turn = turn;
    } else if (fn[1] === "scale") {
      stage = 2;
      const scale = readScale(args);
      if (!scale) return false;
      key.scaleX = scale[0];
      key.scaleY = scale[1];
    } else return false;
  }
  return true;
}

/** One stop of the run: the parts of a pose it moves, the layers of a background's position, and what a pose cannot carry. */
type Stop = { at: number; key: SpatialKey; positions: string[][] | null; unsupported: string[] };

function readStop(at: number, declarations: string): Stop {
  const key: SpatialKey = { at };
  const stop: Stop = { at, key, positions: null, unsupported: [] };
  for (const declaration of declarations.split(";")) {
    const colon = declaration.indexOf(":");
    if (colon < 0) continue;
    const property = declaration.slice(0, colon).trim().toLowerCase();
    const value = declaration.slice(colon + 1).trim();
    const miss = () => stop.unsupported.push(\`\${property}: \${value}\`);
    switch (property) {
      case "opacity":
        if (/^\\d*\\.?\\d+$/.test(value)) key.opacity = Number(value);
        else miss();
        break;
      case "scale": {
        const scale = readScale(value);
        if (scale) {
          key.scaleX = scale[0];
          key.scaleY = scale[1];
        } else miss();
        break;
      }
      case "rotate": {
        const turn = readTurn(value);
        if (turn !== null) key.turn = turn;
        else miss();
        break;
      }
      case "translate": {
        const move = readTranslate(value);
        if (move) carryMove(key, move);
        else miss();
        break;
      }
      case "transform": {
        // Read apart: a list that is not carried leaves nothing of itself behind.
        const read: SpatialKey = { at };
        if (readTransform(value, read)) Object.assign(key, read);
        else miss();
        break;
      }
      case "background-position":
        stop.positions = splitTop(value, /,/).map((layer) => splitTop(layer, /\\s/));
        break;
      case "filter": {
        // The kit's filters animate brightness alone (gz-glint); any other function is not a pose's to carry.
        const brightness = value.match(/^brightness\\(\\s*(\\d*\\.?\\d+)\\s*\\)$/);
        if (brightness) key.brightness = Number(brightness[1]);
        else miss();
        break;
      }
      default:
        miss();
    }
  }
  return stop;
}

/** Where a layer of a background stands when nothing says otherwise: 0 0, where the rule's own background puts it. */
const OWN = ["0", "0"];

/**
 * The layer of a background whose position the keyframes move. A stop that says nothing about it leaves the layer
 * where the rule's own background has it, 0 0; so the layer that moves is the first whose place differs between
 * the first stop that says and the last, or from 0 0 when only one of them says (gz-stripes names only its end).
 */
function movingLayer(stops: Stop[]): number {
  const said = stops.filter((stop) => stop.positions);
  if (!said.length) return -1;
  const first = said[0].positions;
  const last = said[said.length - 1].positions;
  const where = (positions: string[][] | null | undefined, layer: number) => (positions?.[layer] ?? OWN).join(" ");
  for (let layer = 0; layer < Math.max(first?.length ?? 0, last?.length ?? 0); layer++) {
    if (where(first, layer) !== where(last, layer) || where(first, layer) !== OWN.join(" ")) return layer;
  }
  // The keyframes name positions and move none: the first layer is the one named.
  return 0;
}

/**
 * An animation of the kit from the two strings its rule is written in: the value of its \`animation:\` shorthand
 * ("gz-stripes 900ms linear infinite") and the @keyframes it names, as the stylesheet writes the rule
 * ("@keyframes gz-stripes { to { background-position: 0 0, 22.63px 0, 0 0; } }") or only what stands inside its
 * outer braces. Every stop is a key: from and to are the start and the end, a stop written for two moments is two,
 * and a missing stop at either end is one that declares nothing; two stops at one moment are read as one, the
 * later declarations over the earlier. What a stop declares for opacity, scale, translate, rotate, transform, a
 * filter's brightness and a background's position is read; the rest (a height, a box-shadow, a dash's offset) is
 * named in \`unsupported\` for the caller to see. Duration, delay, easing, fill and direction come from the
 * shorthand: a CSS keyword easing, a cubic-bezier() or one of the kit's --gz-motion-* tokens read from \`tokens\`.
 */
export function readSpatialKeyframes(animation: string, keyframes: string, tokens: SpatialTokens = SPATIAL_TOKEN_DEFAULTS): SpatialKeyframes {
  const unsupported: string[] = [];
  const { durationMs, delayMs, ease, fill, direction } = readTiming(animation, tokens, unsupported);
  // The rule with its outer braces taken off, when they were given.
  const rule = keyframes.trim().match(/^@keyframes\\s+[\\w-]+\\s*\\{([^]*)\\}$/);
  const body = rule ? rule[1] : keyframes;

  // What each moment declares, in the order the rule writes it.
  const moments = new Map<number, string[]>();
  for (const [, selectors, declarations] of body.matchAll(/(?<![\\w-])([\\d.]+%(?:\\s*,\\s*[\\d.]+%)*|from|to)\\s*\\{([^}]*)\\}/g)) {
    for (const selector of selectors.split(",")) {
      const moment = selector.trim();
      const at = moment === "from" ? 0 : moment === "to" ? 1 : Number(moment.replace("%", "")) / 100;
      moments.set(at, [...(moments.get(at) ?? []), declarations]);
    }
  }
  for (const moment of [0, 1]) if (!moments.has(moment)) moments.set(moment, []);
  const stops = [...moments].sort(([a], [b]) => a - b).map(([at, said]) => readStop(at, said.join(";")));

  const layer = movingLayer(stops);
  const keys: SpatialKey[] = stops.map((stop) => {
    for (const missed of stop.unsupported) if (!unsupported.includes(missed)) unsupported.push(missed);
    // A position the reader cannot read is named, and then no key carries the background's movement: half of it
    // would be worse than none.
    if (layer < 0 || unsupported.some((missed) => missed.startsWith("background-position:"))) return stop.key;
    // A stop that says nothing about the position leaves the layer where the rule's own background has it, 0 0.
    const [across, down] = stop.positions?.[layer] ?? OWN;
    const x = readPosition(across);
    // A position of one length is centred on the other axis, as CSS centres it.
    const y = stop.positions ? (stop.positions[layer].length === 1 ? CENTRE : readPosition(down)) : ZERO;
    if (!x || !y) {
      const missed = \`background-position: \${(stop.positions ?? [])[layer].join(" ")}\`;
      if (!unsupported.includes(missed)) unsupported.push(missed);
      return stop.key;
    }
    return { ...stop.key, flow: { x, y } };
  });
  // A stop read before a later one named what it could not: it carries no flow either.
  if (unsupported.some((missed) => missed.startsWith("background-position:"))) for (const key of keys) delete key.flow;

  const read: SpatialKeyframes = { keys, durationMs, ease };
  if (delayMs > 0) read.delayMs = delayMs;
  if (fill !== "none") read.fill = fill;
  if (direction !== "normal") read.direction = direction;
  if (unsupported.length) read.unsupported = unsupported;
  return read;
}
`;export{e as default};