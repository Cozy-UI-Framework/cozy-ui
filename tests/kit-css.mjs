// The kit's own stylesheets as a parity test reads them. A Spatial component is the 2D one drawn in depth: every
// length, colour and animation it uses is the one its rule writes, so its test holds its numbers against the
// rule itself. Import this from a test file (it loads TypeScript sources, as the tests do):
//
//   import { glass, kitPlays, plastic } from "./kit-css.mjs";
//
//   plastic.declares(".cz-tooltip", "padding: var(--cz-space-2) var(--cz-space-3)", "border-radius: var(--cz-radius-md)");
//   glass.declares(".cz-tooltip", "box-shadow: var(--cz-glass-rim)");
//   const body = plastic.rulesOf(".cz-tooltip")[0];            // what the rule says, its whitespace run together
//   const value = plastic.declaration(".cz-tooltip", "padding"); // one declaration's value, or null
//   const read = kitPlays("cz-tooltip-in var(--cz-motion-base) var(--cz-motion-ease-bounce)");   // what kitAnimation makes of it
//   plastic.declares(".cz-card", "box-shadow: inset 0 3px 0 color-mix(in srgb, var(--cz-surface-top) 88%, #fff), 0 4px 10px -4px …");
//   const shadows = cssShadows(plastic.declaration(".cz-card", "box-shadow"), theme);            // read whole, colour-mix and all
//
// A declaration is whole: "box-shadow: var(--cz-shadow-well)" is not found in a rule that says
// "box-shadow: var(--cz-shadow-well), 0 0 0 3px …". A selector is one of a rule's list as the sheet writes it
// (".cz-progress[data-pending=\"true\"] .cz-progress__fill"), whether it stands alone or with others.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { cssReadFrom } from "../src/spatial/css.ts";
import { kitAnimation } from "../src/spatial/kit-keyframes.ts";
import { SPATIAL_DEFAULT_PALETTE, SPATIAL_TOKEN_DEFAULTS } from "../src/spatial/tokens.ts";

const source = (path) => readFileSync(new URL(path, import.meta.url), "utf8");
const tidy = (text) => text.replace(/\s+/g, " ").trim();
/** The sheet without its comments: a word in a comment is no rule. */
const withoutComments = (text) => text.replace(/\/\*[^]*?\*\//g, " ");

/**
 * `text` split on a character at its top level (`separator`, a comma by default): on the ones that separate two
 * selectors, two values or two declarations, not on one inside () or [].
 */
function splitTopLevel(text, separator = ",") {
  const out = [];
  let depth = 0;
  let start = 0;
  for (let i = 0; i <= text.length; i++) {
    const ch = text[i];
    if (ch === "(" || ch === "[") depth++;
    else if (ch === ")" || ch === "]") depth--;
    if ((ch === separator && depth === 0) || i === text.length) {
      const part = tidy(text.slice(start, i));
      if (part) out.push(part);
      start = i + 1;
    }
  }
  return out;
}

/**
 * Every rule of a stylesheet, those inside @media and @layer too, as the selectors of its list and what it says.
 * A rule is read from between a brace and the next opening brace, so an at-rule's own line (@media …) is left
 * out: its first inner rule begins where it ends.
 */
function rulesIn(text) {
  const out = [];
  for (const [, prelude, body] of text.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    const selectors = splitTopLevel(prelude);
    if (selectors.length > 0 && !selectors[0].startsWith("@")) out.push({ selectors, body: tidy(body) });
  }
  return out;
}

/** What a rule says, property by property: a property written twice in one rule (a fallback) keeps both. */
function declarationsOf(body) {
  const said = new Map();
  for (const declaration of splitTopLevel(body, ";")) {
    const at = declaration.indexOf(":");
    if (at < 0) continue;
    const property = tidy(declaration.slice(0, at));
    const value = tidy(declaration.slice(at + 1));
    said.set(property, [...(said.get(property) ?? []), value]);
  }
  return said;
}

/** Every @keyframes of a stylesheet by name, its whitespace run together (one is written over several lines). */
function keyframesIn(text) {
  const rules = new Map();
  let at = text.indexOf("@keyframes");
  while (at >= 0) {
    const open = text.indexOf("{", at);
    let depth = 1;
    let end = open + 1;
    while (end < text.length && depth > 0) {
      if (text[end] === "{") depth++;
      else if (text[end] === "}") depth--;
      end++;
    }
    const rule = tidy(text.slice(at, end));
    const name = rule.match(/^@keyframes ([\w-]+) \{.*\}$/)?.[1];
    if (name) rules.set(name, rule);
    at = text.indexOf("@keyframes", end);
  }
  return rules;
}

/** Every animation a stylesheet plays, one a piece, none twice: the `animation:` values of its rules, split on the commas between two animations. */
function playedIn(text) {
  const out = new Set();
  for (const [, value] of text.matchAll(/(?:^|[;{\s])animation:\s*([^;}]+)/g)) {
    for (const shorthand of splitTopLevel(value)) {
      if (shorthand !== "none" && shorthand !== "none !important") out.add(shorthand);
    }
  }
  return [...out];
}

/** The names an `animation:` shorthand (one animation or several, comma-separated) plays: its first word each. */
export function animationNames(shorthand) {
  return splitTopLevel(shorthand).map((one) => tidy(one).split(" ")[0]);
}

/**
 * A stylesheet of the kit, by its file name under src/styles. See the top of this file for what it answers.
 */
export function sheet(name) {
  const text = source(`../src/styles/${name}`);
  const bare = withoutComments(text);
  const rules = rulesIn(bare);
  const keyframes = keyframesIn(bare);
  const played = playedIn(bare);

  const found = (selector) => {
    const wanted = tidy(selector);
    const mine = rules.filter((rule) => rule.selectors.includes(wanted));
    assert.ok(mine.length > 0, `${name} has no rule whose selector list has "${wanted}"`);
    return mine;
  };
  const declarations = (selector) => found(selector).map((rule) => declarationsOf(rule.body));

  return {
    name,
    /** The stylesheet as it is written. */
    text,
    /** What each rule with this selector says, in the order the sheet has them; at least one, or the test fails here. */
    rulesOf: (selector) => found(selector).map((rule) => rule.body),
    /** The value a rule with this selector gives a property, or null when it says nothing of it. The last one said, as the cascade leaves it. */
    declaration: (selector, property) => declarations(selector).flatMap((said) => said.get(tidy(property)) ?? []).at(-1) ?? null,
    /** Fails unless a rule with this selector says each of these declarations whole, as the sheet writes it. */
    declares: (selector, ...wanted) => {
      const said = declarations(selector);
      for (const declaration of wanted) {
        const at = declaration.indexOf(":");
        assert.ok(at > 0, `"${declaration}" is no declaration (name: value)`);
        const has = said.some((rule) => (rule.get(tidy(declaration.slice(0, at))) ?? []).includes(tidy(declaration.slice(at + 1))));
        assert.ok(has, `${name} no longer says "${tidy(declaration)}" in a rule for "${tidy(selector)}"`);
      }
    },
    /** Calls `visit(selectors, body)` for every rule of the sheet, its selectors as it lists them and what it says. */
    eachRule: (visit) => {
      for (const rule of rules) visit(rule.selectors, rule.body);
    },
    /** Fails unless these words are somewhere in the stylesheet. */
    says: (...wanted) => {
      for (const words of wanted) assert.ok(bare.includes(tidy(words)), `${name} no longer says "${tidy(words)}"`);
    },
    /** The whole of an @keyframes rule as the sheet writes it, or null. */
    keyframe: (animation) => keyframes.get(animation) ?? null,
    /** Every animation the sheet plays, each exactly as a rule writes it. */
    played,
  };
}

export const plastic = sheet("components.css");
export const glass = sheet("glass.css");
export const paper = sheet("paper.css");

/**
 * The theme as the kit's default palette and tokens define it, for reading a rule's own words (cssColor,
 * cssShadows, cssGradient, paintBackground): the default palette, and every base token. A rule that sets custom
 * properties on its own element (--rarity, --lift) is read through withVars(theme, { … }) from css.ts; one whose
 * lengths are in cqw through withContainer(theme, width).
 */
export const theme = cssReadFrom(SPATIAL_DEFAULT_PALETTE, SPATIAL_TOKEN_DEFAULTS);

/**
 * Fails unless a rule of the kit plays this `animation:` exactly as it is written here, whichever of its two
 * stylesheets; then what kitAnimation makes of it for that material (what a component hands to useSpatialPose,
 * useSpatialLoop and SpatialLoop).
 */
export function kitPlays(shorthand, options = {}) {
  const material = options.material ?? "plastic";
  assert.ok(["plastic", "glass"].includes(material), `the kit is drawn in plastic or in glass, not in "${material}"`);
  assert.ok([...plastic.played, ...glass.played].includes(tidy(shorthand)), `no rule of the kit plays "animation: ${tidy(shorthand)}"`);
  return kitAnimation(tidy(shorthand), { material, ...options });
}
