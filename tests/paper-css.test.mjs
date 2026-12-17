// The Paper stylesheet (src/styles/paper.css) against the rules the kit lives by: every component rule sits in the
// paper scope, the look draws only in --gz-* colours and the kit's own motion properties, the per-palette pencil
// outline is the token mix (Goozz Spatial reads it as hex), every glass component is drawn in Paper or listed as
// plastic with paper tokens, and the painter's contract hooks exist. Dependency-free: plain readFileSync, and
// kit-css.mjs for the sheet reader.
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { test } from "node:test";
import { paper, glass } from "./kit-css.mjs";
import { ALL as PAINTED, TARGETS } from "../src/paper/painter.ts";

const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8");
const tokens = JSON.parse(read("../src/tokens/tokens.json"));

/** Comments removed: a word in a comment is no rule and no colour. */
const bare = paper.text.replace(/\/\*[^]*?\*\//g, " ");
const glassBare = glass.text.replace(/\/\*[^]*?\*\//g, " ");

const SCOPE = '@scope ([data-material="paper"]) to ([data-material="plastic"], [data-material="glass"], [data-material="business"])';

/**
 * Glass component classes: every `.gz-…` name the glass sheet writes, modifiers included. A kit class that is
 * only a modifier (`.gz-badge--info`) is drawn by its block, so the block counts.
 */
const glassClasses = [...new Set([...glassBare.matchAll(/\.gz-[a-z0-9_-]+/g)].map((m) => m[0]))].sort();

/**
 * Glass classes that Paper does not draw, each with the reason it has no paper surface of its own. A name listed
 * here must be a glass class, and must not be drawn by paper.css (the test fails when a listed name gains a rule).
 */
const PLASTIC_WITH_PAPER_TOKENS = {
  ".gz-breadcrumb__link": "text link, no surface of its own",
  ".gz-gamemenu__overlay": "dimming scrim over the page",
  ".gz-gamemenu__value": "value text inside a drawn row",
  ".gz-gameshell__overlay": "dimming scrim over the page",
  ".gz-glass-backdrop": "backdrop scrim",
  ".gz-overlay": "dimming scrim",
  ".gz-reward__overlay": "scrim over a drawn reward tile",
  ".gz-reward__amount": "amount text on a drawn reward tile",
  ".gz-ach__pts": "score text inside a drawn achievement",
  ".gz-map__chip-icon": "icon only",
  ".gz-map__panel-icon": "icon only",
  ".gz-map__results-icon": "icon only",
  ".gz-minimap__arrow-icon": "icon only",
  ".gz-map__region-name": "label text on the map",
  ".gz-minimap__region": "map region outline, no surface of its own",
  ".gz-plot__grid": "grid lines on the plot",
  ".gz-plot__ring": "ring line on the plot",
  ".gz-popover__arrow": "arrow of a drawn popover",
  ".gz-tooltip__arrow": "arrow of a drawn tooltip",
  ".gz-separator": "hairline rule, no surface",
  ".gz-cal__list": "list on a drawn calendar sheet",
  ".gz-calendar__cell": "cell on a drawn calendar sheet; a selected or today day is drawn",
  ".gz-menu__search-wrap": "sticky strip that holds the drawn search field, flat on the menu's sheet",
  ".gz-tcard": "wrapper of a collectible card; its two faces are drawn",
};

/** Glass classes paper.css mentions as a selector, or the painter draws (TARGETS), a whole class name (`.gz-badge` is not `.gz-badge--info`). */
const drawn = (cls) => new RegExp(`${cls.replace(/-/g, "\\-")}(?![\\w-])`).test(bare + "\n" + PAINTED);

test("every component rule is inside the paper scope, and the scope is written once", () => {
  assert.equal(bare.split(SCOPE).length - 1, 1, "the paper scope must be written exactly once");
  const start = bare.indexOf(SCOPE);
  const end = bare.indexOf("@media (prefers-reduced-motion: reduce) { [data-material=\"paper\"] .gz-button");
  assert.ok(start > 0 && end > start, "the scoped block comes before the painter's own rules");
  // A component rule starts with its .gz- class (or :is(.gz-…)) and no [data-material] prefix: outside the scope it would leak to plastic and glass.
  const outside = bare.slice(end);
  const leaks = outside.match(/(^|[{};])\s*(\.gz-|:is\(\.gz-|:where\(\.gz-)[^{]*\{/g) ?? [];
  assert.deepEqual(leaks, [], "a component rule outside the paper scope leaks into plastic and glass");
  assert.ok(bare.slice(start, end).includes(".gz-button:where(:not(.gz-button--ghost))"), "the button rule is in the scoped block");
});

test("no animation, and every transition lists only the allowed properties", () => {
  assert.doesNotMatch(bare, /(^|[;{\s])animation(-name)?\s*:/, "paper.css plays no animation: the kit's own motion stays");
  const allowed = new Set(["translate", "scale", "rotate", "opacity", "box-shadow", "filter", "background", "color", "border-color", "visibility", "none"]);
  for (const [, value] of bare.matchAll(/(?:^|[;{\s])transition(?:-property)?:\s*([^;}]+)/g)) {
    for (const part of value.split(",")) {
      const first = part.trim().split(/\s+/)[0];
      assert.ok(allowed.has(first), `transition lists "${first}" (allowed: ${[...allowed].join(", ")})`);
    }
  }
});

test("colour: only the --gz-* tokens, the kit's warm shadow tints and the pencil outline hex", () => {
  const colourText = bare
    .replace(/:where\(\[data-material="paper"\] :is\(\[data-material="plastic"\], \[data-material="glass"\], \[data-material="business"\]\)\) \{[^}]*\}/, "")   // nested restore: tokens.css's own values (checked below)
    .replace(/--gz-outline:\s*#[0-9A-Fa-f]{6};/g, "")      // the five static pencil outlines (checked against tokens below)
    .replace(/rgb\(255 255 255(?: \/ [\d.]+)?\)/g, "")     // white at any alpha
    .replace(/rgb\(120 (?:40|60) 60 \/ [\d.]+\)/g, "")      // the warm shadow tint of the prototype
    .replace(/url\("[^"]*"\)/g, "");                        // the crayon tiles and the wobble filters
  assert.doesNotMatch(colourText, /#[0-9A-Fa-f]{3,8}\b/, "a hex colour in paper.css outside the allowed literals");
  assert.doesNotMatch(colourText, /\b(rgb|rgba|hsl|hsla)\(/, "an rgb()/hsl() colour in paper.css outside the allowed literals");
  assert.doesNotMatch(colourText, /\b(white|black)\b/, "a named colour in paper.css");
});

test("the static pencil outline per palette is the token mix: outline-soft 80% + surface-wall 20%", () => {
  const hexOf = (value) => value.replace("#", "").match(/../g).map((h) => parseInt(h, 16));
  const mix = (a, b) => a.map((v, i) => Math.round(v * 0.8 + b[i] * 0.2).toString(16).padStart(2, "0")).join("").toUpperCase();
  for (const [name, palette] of Object.entries(tokens.palettes)) {
    const expected = "#" + mix(hexOf(palette.colors["outline-soft"]), hexOf(palette.colors["surface-wall"]));
    const line = bare.split("\n").find((l) => l.includes(`[data-palette="${name}"]`) && l.includes("--gz-outline:"));
    assert.ok(line, `paper.css has no static --gz-outline for palette "${name}"`);
    const actual = line.match(/--gz-outline:\s*(#[0-9A-Fa-f]{6});/)[1].toUpperCase();
    assert.equal(actual, expected, `${name}: static outline ${actual} drifted from the token mix ${expected}`);
  }
});

test("coverage: every glass component class is drawn in Paper or listed as plastic with paper tokens", () => {
  for (const [cls, reason] of Object.entries(PLASTIC_WITH_PAPER_TOKENS)) {
    assert.ok(glassClasses.includes(cls), `${cls} is listed as plastic but glass.css has no such class`);
    assert.ok(reason.length > 0, `${cls} needs a reason`);
    assert.ok(!drawn(cls), `${cls} is listed as plastic but paper.css now draws it: remove it from the list`);
  }
  const missing = glassClasses.filter((cls) => {
    if (drawn(cls) || cls in PLASTIC_WITH_PAPER_TOKENS) return false;
    const [block] = cls.split(/--/);
    return !(cls.includes("--") && block !== cls && drawn(block));   // a modifier of a drawn block is drawn with it
  });
  assert.deepEqual(missing, [], "glass classes with no paper rule and no plastic entry");
});

test("the painter's contract: the art hook, the wait state, the motion property and its reduced-motion rule", () => {
  assert.match(bare, /\[data-paper-art\]/, "[data-paper-art] must exist");
  assert.match(bare, /\[data-pp-wait\]/, "[data-pp-wait] must exist");
  assert.match(bare, /@property --pp-c\b/, "@property --pp-c must exist");
  assert.match(bare, /@media \(prefers-reduced-motion: reduce\) \{ \[data-material="paper"\] \[data-pp-wait\] \{ visibility: visible; \} \}/, "the reduced-motion rule for [data-pp-wait] must exist");
});

test("the crayon tiles are gone: no --gz-crayon-* token, no paper-tex folder", () => {
  assert.doesNotMatch(bare, /--gz-crayon-|paper-tex/);
  assert.ok(!existsSync(new URL("../src/styles/paper-tex", import.meta.url)), "src/styles/paper-tex must be gone");
  assert.ok(!existsSync(new URL("../public/r/paper-tex", import.meta.url)), "public/r/paper-tex must be gone");
});

test("the stylesheet is wired: index.css imports it after glass, the package ships it as its own paper.css", () => {
  for (const [file, glassLine, paperLine] of [
    ["../src/styles/index.css", '@import "./glass.css";', '@import "./paper.css";'],
  ]) {
    const text = read(file);
    assert.ok(text.includes(paperLine), `${file} must import paper.css`);
    assert.ok(text.indexOf(paperLine) > text.indexOf(glassLine), `${file} must import paper.css after glass.css`);
  }
  // lib.css feeds the npm styles.css: Paper ships apart, opt-in
  assert.ok(!read("../src/lib.css").includes("paper.css"), "lib.css must not import paper.css (dist/paper.css is opt-in)");
  assert.match(read("../scripts/pack-assets.mjs"), /paper\.css/, "pack-assets.mjs must ship dist/paper.css");
  assert.equal(JSON.parse(read("../packages/goozz-ui/package.json")).exports["./paper.css"], "./dist/paper.css");
  const build = read("../scripts/build-tokens.mjs");
  assert.match(build, /paper\.css/, "build-tokens.mjs must concatenate paper.css into goozz.css");
  assert.doesNotMatch(build, /paper-tex/, "build-tokens.mjs must not copy crayon tiles any more");
});

test("dark palettes: paper does not touch --gz-text-muted (the dark sheet makes a lift unnecessary, and it would leak into nested plastic and glass)", () => {
  assert.doesNotMatch(bare, /--gz-text-muted\s*:/);
});

test("nested plastic and glass get the kit's own tokens back (paper's inherit otherwise)", () => {
  const tokensCss = read("../src/styles/tokens.css").replace(/\/\*[^]*?\*\//g, " ");
  const rootBlock = tokensCss.slice(tokensCss.indexOf(":root {"), tokensCss.indexOf("}", tokensCss.indexOf(":root {")));
  const decl = (text, name) => new RegExp(`${name}:\\s*([^;]+);`).exec(text)?.[1].trim();
  const nested = /:where\(\[data-material="paper"\] :is\(\[data-material="plastic"\], \[data-material="glass"\], \[data-material="business"\]\)\) \{([^}]*)\}/.exec(bare);
  assert.ok(nested, "paper.css needs the nested plastic/glass restore rule");
  // every token the paper block sets on the paper element is written again for nested material
  const paperBlock = /\[data-material="paper"\]:not\(#_\) \{([^}]*)\}/.exec(bare)[1];
  const set = [...paperBlock.matchAll(/(--gz-(?:depth-lift(?:-hover)?|shadow-\w+|outline)):/g)].map((m) => m[1]);
  assert.ok(set.includes("--gz-shadow-specular") && set.includes("--gz-depth-lift") && set.includes("--gz-outline"), "the test must see the leaking tokens");
  for (const name of set) assert.ok(decl(nested[1], name), `${name} leaks from paper into nested plastic/glass and is not restored`);
  // ... with the values tokens.css gives them
  for (const name of set.filter((n) => n !== "--gz-outline")) assert.equal(decl(nested[1], name), decl(rootBlock, name), `${name} restore drifted from tokens.css`);
  // the rule must not outrank an element's own palette/material rule: zero specificity, so it only beats the inherited value
  assert.ok(bare.includes(":where([data-material=\"paper\"] :is("), "the restore is wrapped in :where");
  // per-palette outline = tokens.json's own outline
  for (const [name, palette] of Object.entries(tokens.palettes)) {
    const line = bare.split("\n").find((l) => l.startsWith(":where(") && l.includes(`[data-palette="${name}"]`));
    assert.ok(line, `no nested restore for palette "${name}"`);
    assert.equal(decl(line, "--gz-outline").toUpperCase(), palette.colors.outline.toUpperCase(), `${name}: nested outline drifted from tokens.json`);
  }
});

test("the registry's and the package's goozz.css carry no crayon tile url", () => {
  const reg = readFileSync(new URL("../public/r/goozz.css", import.meta.url), "utf8");
  assert.doesNotMatch(reg, /paper-tex|--gz-crayon-/);
  assert.doesNotMatch(readFileSync(new URL("../scripts/pack-assets.mjs", import.meta.url), "utf8"), /copyFileSync\([^)]*paper-tex/);
});

test("paper draws the ghost button's hover and press, not plastic's flat pill and well", () => {
  // components.css restyles .gz-button--ghost on :hover and :active (background, box-shadow); paper must restyle both
  // states itself, or a pressed ghost CTA on a paper page turns back into a flat plastic pill with a sunken well.
  const css = readFileSync(new URL("../src/styles/paper.css", import.meta.url), "utf8");
  for (const state of ["hover", "active"]) {
    const m = css.match(new RegExp(`\\.gz-button--ghost:${state}:not\\(:disabled\\), \\.gz-button--ghost\\[data-force="${state}"\\] \\{([^}]*)\\}`));
    assert.ok(m, `paper.css has no ghost ${state} rule`);
    assert.match(m[1], /background-color:\s*color-mix\(/, `ghost ${state}: a flat pencil patch`);
    assert.match(m[1], /background-image:\s*none/, `ghost ${state}: plastic's gradient is cleared, and no tile is laid`);
    assert.match(m[1], /box-shadow:/, `ghost ${state}: must set box-shadow, or plastic's leaks`);
  }
});

/** The declarations of the first paper rule whose selector (comma list) contains `sel` exactly. */
function ruleFor(sel) {
  for (const m of bare.matchAll(/([^{}]+)\{([^{}]*)\}/g)) if (m[1].split(",").map((x) => x.trim()).includes(sel)) return m[2];
  return null;
}

/** Which TARGETS entry the painter reads for a selector, by position (the first entry that lists it wins). */
const targetIndex = (selector) => TARGETS.findIndex(([list]) => list.split(/,\s*(?![^(]*\))/).map((x) => x.trim()).includes(selector));

test("no crayon tile is laid over a component: the Pale sheets list and every tile background are gone", () => {
  // The tiles repeat (sparse grey streaks, rain-like hatch bands): the painter draws the grain once per component instead.
  assert.doesNotMatch(bare, /background-image:[^;}]*--gz-crayon-/, "paper.css lays a crayon tile");
  assert.doesNotMatch(bare, /background-blend-mode/, "paper.css blends a tile");
  assert.doesNotMatch(bare, /--gz-paper-sheen\)/, "the sheen overlay is a tile layer too");
  assert.doesNotMatch(bare, /\.gz-card,\s*\.gz-dialog,[^{}]*\.gz-gallery__card,[^{}]*\{[^}]*background/, "the Pale sheets list is back");
  assert.doesNotMatch(bare, /\.gz-crayon\b/, "the .gz-crayon tile utility is gone");
  assert.doesNotMatch(read("../src/styles/docs.css").replace(/\/\*[^]*?\*\//g, " "), /--gz-crayon-|paper-tex/, "docs.css lays a crayon tile");
});

test("the painter draws the states plastic restyles, and each state is listed before the component it belongs to", () => {
  // components.css gives these states a glossy background and a hard wall (box-shadow); a state the painter does not draw
  // lets plastic through (a flat gold pill with a wall, a beige block, a green gradient track, a knob).
  const pairs = [
    ['.gz-toggle[data-state="on"]', ".gz-toggle"], ['.gz-checkbox[data-state="checked"]', ".gz-checkbox"], ['.gz-switch[data-state="checked"]', ".gz-switch"],
    [".gz-calendar__day[data-selected]", ".gz-calendar"], ['.gz-inventory__tab[aria-selected="true"]', ".gz-inventory__tabs"],
    ['.gz-accordion__trigger[data-state="open"]', ".gz-accordion__item"],
  ];
  for (const [state, base] of pairs) {
    const i = targetIndex(state), j = targetIndex(base);
    assert.ok(i >= 0, `TARGETS has no entry for ${state}`);
    assert.ok(j >= 0, `TARGETS has no entry for ${base}`);
    assert.ok(i <= j, `${state} must be listed before ${base}: the first entry that matches wins`);
  }
  // The flat CSS highlight must remain visible without a painted frame.
  assert.equal(targetIndex(".gz-menu__item[data-highlighted]"), -1);
  const hl = ruleFor(".gz-menu__item[data-highlighted]");
  assert.match(hl, /box-shadow:\s*none/);
  assert.match(hl, /translate:\s*none/);
  assert.match(hl, /background-color:\s*color-mix\(/);
});

test("the painter covers every component on the component and game-kit pages", () => {
  const listed = (cls) => TARGETS.some(([list]) => list.split(/,\s*(?![^(]*\))/).map((x) => x.trim()).some((x) => x === cls || x.startsWith(cls + "[") || x.startsWith(cls + ":")));
  const must = [
    ".gz-button:not(.gz-button--ghost)", ".gz-card", ".gz-dialog", ".gz-popover", ".gz-sheet", ".gz-toast", ".gz-alert", ".gz-menu", ".gz-gauge", ".gz-badge",
    ".gz-toggle", ".gz-toggle-group", ".gz-tabs__list", ".gz-tabs__indicator", ".gz-input", ".gz-textarea", ".gz-select", ".gz-menu__search", ".gz-accordion__item",
    ".gz-switch", ".gz-switch__thumb", ".gz-checkbox", ".gz-radio", ".gz-radio__dot", ".gz-slider__track", ".gz-slider__range", ".gz-slider__thumb", ".gz-progress", ".gz-progress__fill",
    ".gz-table-wrap", ".gz-calendar", ".gz-calendar__day", ".gz-calendar__nav", ".gz-tooltip", ".gz-avatar",
    ".gz-tcard__front", ".gz-tcard__back", ".gz-tcard__head", ".gz-tcard__body", ".gz-tcard__art", ".gz-tcard__type", ".gz-tcard__badge", ".gz-tcard__cost", ".gz-tcard__element",
    ".gz-gallery", ".gz-gallery__card", ".gz-gallery__badge", ".gz-inventory", ".gz-slot", ".gz-iteminfo", ".gz-iteminfo__icon", ".gz-rarity", ".gz-character", ".gz-shop__item",
    ".gz-perks__card", ".gz-skill__node", ".gz-quests__row", ".gz-ach__badge", ".gz-daily", ".gz-dialogue", ".gz-gamemenu__panel", ".gz-map__panel", ".gz-timer", ".gz-portrait--framed",
  ];
  assert.deepEqual(must.filter((c) => !listed(c)), [], "classes with no painter target");
  // an input and a textarea hold no ::before: their drawing is their own background
  for (const sel of [".gz-input", ".gz-textarea"]) assert.equal(TARGETS[targetIndex(sel)][1].bg, true, `${sel} is drawn as its own background`);
  for (const [, o] of TARGETS) assert.ok(o.lift === undefined || o.lift >= 0);
});

test("the gauge card is a painted paper sheet", () => {
  const painter = read("../src/paper/painter.ts");
  assert.match(painter, /\.gz-gauge"/, "painter TARGETS lists .gz-gauge");
});

test("the painter always takes data-paper-raw off again (a stuck flag leaves the plastic look showing)", () => {
  const painter = read("../src/paper/painter.ts");
  const lines = painter.split("\n"), at = lines.findIndex((l) => l.includes('setAttribute("data-paper-raw"'));
  assert.ok(at >= 0, "the painter reads the computed style of an undrawn element under data-paper-raw");
  // every read is done under the flag, and a finally takes it off whatever happens (a throw included)
  assert.match(lines[at + 1], /^\s*try \{$/, "the reads under the flag sit in a try");
  assert.match(painter, /\} finally \{ el\.removeAttribute\("data-paper-raw"\); \}/);
  assert.equal(painter.split('setAttribute("data-paper-raw"').length, 2, "the flag is put on in one place only");
});

test("the painter hands canvas memory back and does not redraw a resizing piece every frame", () => {
  const painter = read("../src/paper/painter.ts"), grain = read("../src/paper/grain.ts"), motion = read("../src/paper/motion.ts");
  // iOS Safari caps the memory all canvases may hold: a canvas per paint left pieces blank once it was reached
  assert.match(painter, /res\.canvas\.width = res\.canvas\.height = 0;/, "the output canvas is released after toDataURL");
  assert.match(motion, /c\.width = c\.height = 0;/, "motion's frames release their canvas");
  assert.match(grain, /const g = scratch2d\(this\.W, this\.H\);/, "shape masks share one scratch canvas");
  assert.doesNotMatch(grain.slice(grain.indexOf("mask(fn"), grain.indexOf("coverage(")), /createElement\("canvas"\)/);
  // an accordion opening resized its item on every frame, and each resize was a full repaint
  assert.match(painter, /RESIZE_SETTLE_MS = \d+/);
  assert.match(painter, /e\.target\.hasAttribute\("data-paper-art"\) \? settleThen\(e\.target\) : schedule\(e\.target\)/, "a piece not drawn yet is drawn at once");
  assert.match(painter, /pe\.__ppSize !== `\$\{pe\.offsetWidth\}x\$\{pe\.offsetHeight\}` && animating\(pe\)\) \{ settleThen\(pe\); return null; \}/, "a drawn piece resizing in an animation is drawn once, at the end");
  assert.match(painter, /settling\.forEach\(\(t\) => clearTimeout\(t\)\)/, "dispose clears the pending redraws");
});

test("the pencil is cheaper: stamps every 2.5 device px, a bounds-free path inside the sheet, and a cache of finished drawings", () => {
  const painter = read("../src/paper/painter.ts"), grain = read("../src/paper/grain.ts");
  assert.match(grain, /ri = Math\.ceil\(r\), step = 2\.5;/, "the stamp step (the wax per stamp scales with it, so a pass lays the same colour)");
  assert.match(grain, /const rate = this\.wax \* step \/ \(2 \* r\)/);
  assert.match(grain, /wholly inside: the fast path, same arithmetic/);
  assert.match(painter, /const cacheKey = mode \? "" : artKey\(w, h, opts\);/, "a drawing played back (motion) is never taken from the cache");
  assert.match(painter, /if \(artCache\.size > ART_CACHE_MAX\) artCache\.delete/, "the cache is bounded");
  assert.doesNotMatch(painter, /uid\+\+/, "the seed is stable, so the same piece draws the same and can be reused");
});

test("a piece is never left see-through: a failed or empty drawing keeps the CSS look and is tried again", () => {
  const painter = read("../src/paper/painter.ts");
  assert.match(painter, /if \(url\.length < 64\) return \(\) => \{ clearArt\(el, motionCtl\); setTimeout\(\(\) => el\.__ppSchedule\?\.\(el\), 1500\); \};/);
  assert.match(painter, /const res = paintPencil\(w, h, opts\);[^]*?\} catch \{ url = ""; \}/, "a throwing paint (no canvas memory) is caught");
  assert.match(painter, /const BIG_SHEET = 150000;/, "big sheets (the Pump Station inspector) are drawn at 1x");
});

test("a drawn piece resizing in an animation (an accordion item opening) is drawn once, at the end", () => {
  const painter = read("../src/paper/painter.ts");
  assert.ok(painter.includes("pe.__ppSize !== `${pe.offsetWidth}x${pe.offsetHeight}` && animating(pe)) { settleThen(pe); return null; }"));
  assert.match(painter, /if \(el\.isConnected && animating\(el\)\) \{ settling\.set\(el, setTimeout\(settle, RESIZE_SETTLE_MS\)\); return; \}/);
});

test("a toast's entrance never scales its height (sonner measures it as it mounts), and the village HUD's reward pill is a badge", () => {
  const css = read("../src/styles/components.css");
  const rule = /\[data-sonner-toast\]\[data-mounted="true"\]\.gz-toast \{ animation: (gz-[a-z-]+) /.exec(css);
  assert.ok(rule, "the toast entrance rule");
  const frames = new RegExp(`@keyframes ${rule[1]} \\{([^\\n]*)\\}`).exec(css)[1];
  for (const m of frames.matchAll(/scale: ([0-9.]+)(?: ([0-9.]+))?;/g)) assert.ok(m[2] === "1" || m[1] === "1", `${rule[1]} scales the height (${m[0]})`);
  assert.match(read("../src/docs/examples/block-village-hud.tsx"), /className="gz-badge gz-badge--outline gz-motion-pop absolute left-\[40%\]/, "the +120 coins pill is drawn like the other badges");
});
