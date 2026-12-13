// The cut-in: the rule words of .gz-cutin* (components.css 374-397) that the state module keeps, held to the stylesheet;
// the tones, the band's geometry, the layout arithmetic; the component's wiring by source text.
// Run: node --import ./tests/resolve-ts.mjs --test tests/spatial-cut-in.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { plastic } from "./kit-css.mjs";
import { CUT_IN_BAND, CUT_IN_CONTENT, CUT_IN_DEFAULT, CUT_IN_TEXT, CUT_IN_TONE, cutInBandCentre, cutInSkewDeg, cutInTextLeft } from "../src/spatial/cut-in-state.ts";

const component = readFileSync(new URL("../src/spatial/components/spatial-cut-in.tsx", import.meta.url), "utf8");

test("the band is the stylesheet's: 120cqw wide, 26u tall, skewed -6deg from the left, its outline and wall", () => {
  plastic.declares(".gz-cutin__band", "left: -10cqw", "width: 120cqw", "height: calc(var(--gz-moment-u) * 26)", "transform: skewY(-6deg)");
  plastic.declares('.gz-cutin[data-side="right"] .gz-cutin__band', "transform: skewY(6deg)");
  plastic.declares(".gz-cutin__bg", "border-block: calc(var(--gz-moment-u) * 1.1) solid var(--gz-outline)", "background: var(--gz-primary)");
  plastic.declares(".gz-cutin__band::after", "height: calc(var(--gz-moment-u) * 1.4)", "background: var(--gz-primary-wall)");
  assert.deepEqual({ ...CUT_IN_BAND }, { left: -10, width: 120, height: 26, borderU: 1.1, wallU: 1.4, skewDeg: 6 });
  assert.equal(CUT_IN_TONE.primary.wall, "var(--gz-primary-wall)");
});

test("each tone's band and wall are the rule's own (info's wall is the outline)", () => {
  plastic.declares('.gz-cutin[data-tone="secondary"] .gz-cutin__bg', "background: var(--gz-secondary)");
  plastic.declares('.gz-cutin[data-tone="secondary"] .gz-cutin__band::after', "background: var(--gz-secondary-wall)");
  plastic.declares('.gz-cutin[data-tone="success"] .gz-cutin__bg', "background: var(--gz-success)");
  plastic.declares('.gz-cutin[data-tone="success"] .gz-cutin__band::after', "background: var(--gz-success-wall)");
  plastic.declares('.gz-cutin[data-tone="info"] .gz-cutin__bg', "background: var(--gz-info)");
  plastic.declares('.gz-cutin[data-tone="info"] .gz-cutin__band::after', "background: var(--gz-outline)");
  plastic.declares('.gz-cutin[data-tone="reward"] .gz-cutin__bg', "background: var(--gz-reward)");
  plastic.declares('.gz-cutin[data-tone="reward"] .gz-cutin__band::after', "background: var(--gz-reward-wall)");
  plastic.declares('.gz-cutin[data-tone="danger"] .gz-cutin__bg', "background: var(--gz-danger)");
  plastic.declares('.gz-cutin[data-tone="danger"] .gz-cutin__band::after', "background: var(--gz-danger-wall)");
  assert.deepEqual(CUT_IN_TONE.info, { bg: "var(--gz-info)", wall: "var(--gz-outline)" });
  assert.deepEqual(CUT_IN_TONE.danger, { bg: "var(--gz-danger)", wall: "var(--gz-danger-wall)" });
});

test("the content, the portrait and the text are the rule's sizes in u", () => {
  plastic.declares(".gz-cutin__content", "padding-inline: calc(10cqw + var(--gz-moment-u) * 4)", "gap: calc(var(--gz-moment-u) * 3)");
  plastic.declares(".gz-cutin__portrait", "width: calc(var(--gz-moment-u) * 19)");
  plastic.declares(".gz-cutin__text", "gap: calc(var(--gz-moment-u) * 1.2)");
  plastic.declares(".gz-cutin__badges", "font-size: calc(var(--gz-moment-u) * 2.6)", "gap: calc(var(--gz-moment-u) * 1)");
  plastic.declares(".gz-cutin__title", "font-size: calc(var(--gz-moment-u) * 9)");
  plastic.declares(".gz-cutin .gz-speed-lines", "color: color-mix(in srgb, var(--gz-surface-top) 35%, transparent)");
  assert.deepEqual({ ...CUT_IN_CONTENT }, { inset: 10, pad: 4, gap: 3, portrait: 19 });
  assert.deepEqual({ ...CUT_IN_TEXT }, { gap: 1.2, badgesU: 2.6, badgeGap: 1, titleU: 9 });
});

test("the defaults are the 2D's: centre 76%, hold 1.05 s, slide in 0.22 s, out 0.25 s", () => {
  assert.deepEqual({ ...CUT_IN_DEFAULT }, { y: 76, hold: 1.05, slideIn: 0.22, slideOut: 0.25 });
});

test("the band's skew is the sheet's skewY: -6 from the left, +6 from the right", () => {
  assert.equal(cutInSkewDeg("left"), -6);
  assert.equal(cutInSkewDeg("right"), 6);
});

test("the text starts 4u from the view's edge, and past the portrait and its gap when there is one", () => {
  assert.equal(cutInTextLeft(false), 4);
  assert.equal(cutInTextLeft(true), 4 + 19 + 3);
});

test("the band's centre is y% down the view, measured from its centre", () => {
  assert.equal(cutInBandCentre(76, 1000), -260);
  assert.equal(cutInBandCentre(50, 1000), 0);
});

test("the component is wired to the cut-in's motion, the band paint and the title, and stands its own layer", () => {
  assert.match(component, /import \{ cutInState \} from "\.\.\/moment-state"/);
  assert.match(component, /const s = cutInState\(moment\.t, \{ at, hold, slideIn, slideOut \}, side\);/);
  assert.match(component, /if \(!s\.visible\) return null;/);
  assert.match(component, /useSpatialNote\(id \?\? "cut-in", "status", title\)/, "a live cut-in is a status note on the mirror");
  assert.match(component, /<SpatialDisplayText fontSize=\{titleSize\}/);
  assert.match(component, /return inLayer \? piece : <SpatialMomentLayer material=\{material\}>\{piece\}<\/SpatialMomentLayer>;/);
  assert.match(component, /paintCutInBand\(ctx, k, \{/);
});

test("the component writes no colour literal and exports one name", () => {
  assert.doesNotMatch(component, /#[0-9a-fA-F]{3,8}\b|rgba?\(|getContext\(|linear-gradient|radial-gradient/);
  assert.deepEqual(component.match(/export \{[^}]*\};/g), ["export { SpatialCutIn };"]);
});
