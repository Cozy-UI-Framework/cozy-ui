// The kit's tabs (tabs-state.ts) held against the rules that draw them (.gz-tabs__* in both stylesheets) and
// the 2D component (src/components/ui/tabs.tsx): the numbers of the tray, the trigger and the indicator, the
// place the indicator rides, the animation the panel comes in on, and the one hidden scrollbar.
// Run: pnpm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { glass, kitPlays, plastic } from "./kit-css.mjs";
import { TABS, TABS_ANIMATION, TABS_PAINT, indicatorBoxOf, traySize, triggerSize } from "../src/spatial/tabs-state.ts";
import { SPATIAL_TOKEN_DEFAULTS as tokens } from "../src/spatial/tokens.ts";

const source = (path) => readFileSync(new URL(path, import.meta.url), "utf8");
const twoDee = source("../src/components/ui/tabs.tsx");
const spatial = source("../src/spatial/components/spatial-tabs.tsx");
const mirror = source("../src/spatial/input.tsx");

test("the numbers are the ones .gz-tabs is drawn with, in plastic and under Liquid Glass", () => {
  plastic.declares(
    ".gz-tabs__list",
    "position: relative",
    "display: inline-flex",
    "gap: var(--gz-space-1)",
    "padding: 7px var(--gz-space-1) 9px",
    "border: var(--gz-border-thick) solid var(--gz-outline)",
    "border-radius: var(--gz-radius-lg)",
    "background: var(--gz-surface-sunken)",
    "box-shadow: var(--gz-shadow-well)",
    "overflow-x: auto",
    "scrollbar-width: none",
  );
  plastic.declares(
    ".gz-tabs__indicator",
    "border: var(--gz-border-thin) solid var(--gz-outline)",
    "border-radius: var(--gz-radius-md)",
    "background: var(--gz-shadow-plastic), var(--gz-surface)",
    "box-shadow: var(--gz-shadow-rim), inset 0 -3px 0 rgb(0 0 0 / 0.08), 0 4px 0 var(--gz-outline), 0 8px 8px -4px var(--gz-contact)",
    "transition: translate var(--gz-motion-slow) var(--gz-motion-ease-bounce), width var(--gz-motion-slow) var(--gz-motion-ease-bounce), height var(--gz-motion-slow) var(--gz-motion-ease-bounce)",
    "pointer-events: none",
    "z-index: -1",
  );
  plastic.declares(
    ".gz-tabs__trigger",
    "min-height: var(--gz-size-touch)",
    "padding: 0 var(--gz-space-4)",
    "border-radius: var(--gz-radius-md)",
    "color: var(--gz-text-muted)",
    "font-size: var(--gz-font-size-sm)",
    "transition: color var(--gz-motion-fast), translate var(--gz-motion-base) var(--gz-motion-ease-bounce)",
  );
  plastic.declares(".gz-tabs__trigger img", "width: 26px", "height: 26px");
  plastic.declares(".gz-tabs__trigger svg", "width: 26px", "height: 26px");
  plastic.declares(".gz-tabs__trigger[data-state=\"active\"]", "color: var(--gz-text)", "translate: 0 -3px");
  plastic.declares(".gz-tabs__trigger:disabled", "opacity: 0.5");
  plastic.declares(".gz-tabs__content", "padding-top: var(--gz-space-4)");
  plastic.declares(".gz-tabs__content[data-state=\"active\"]", "animation: gz-rise var(--gz-motion-base) var(--gz-motion-ease-out)");
  glass.declares(
    ".gz-tabs__indicator",
    "border-width: 0",
    "border-radius: var(--gz-radius-full)",
    "background: var(--gz-glass-sheen), var(--gz-glass-fill-hover)",
    "box-shadow: var(--gz-glass-rim), 0 4px 12px -4px rgb(0 0 0 / 0.25)",
  );
  glass.declares(
    ".gz-tabs__list",
    "border-width: 0",
    "border-radius: var(--gz-radius-full)",
    "background: color-mix(in srgb, var(--gz-surface-sunken) var(--gz-glass-track), transparent)",
    "box-shadow: var(--gz-glass-rim), inset 0 2px 6px rgb(0 0 0 / 0.1)",
  );
  // Every number the state keeps is the rule's own, and the lengths it takes from the tokens are theirs.
  assert.deepEqual([TABS.padTop, TABS.padX, TABS.padBottom], [7, 4, 9]);
  assert.deepEqual(plastic.declaration(".gz-tabs__list", "padding").match(/^(\d+)px var\(--gz-space-1\) (\d+)px$/).slice(1).map(Number), [TABS.padTop, TABS.padBottom]);
  assert.equal(plastic.declaration(".gz-tabs__trigger svg", "width"), `${TABS.glyph}px`);
  assert.equal(TABS.indicatorDrop, Number(plastic.declaration(".gz-tabs__indicator", "box-shadow").match(/0 (\d+)px 0 var\(--gz-outline\)/)[1]));
  assert.deepEqual([TABS.indicatorLip, TABS.indicatorLipAlpha], [3, 0.08]);
  // The active rise, the indicator's ride, and the disabled dim: the rule's own.
  assert.equal(TABS.activeRise, Number(plastic.declaration(".gz-tabs__trigger[data-state=\"active\"]", "translate").match(/0 -(\d+)px/)[1]));
  assert.equal(TABS.indicatorUp, 3);
  assert.equal(plastic.declaration(".gz-tabs__trigger:disabled", "opacity"), "0.5");
  // The drop and the light are the rule's own words, kept once.
  assert.ok(plastic.declaration(".gz-tabs__indicator", "box-shadow").includes(TABS_PAINT.indicatorDrop));
  assert.ok(plastic.declaration(".gz-tabs__indicator", "box-shadow").includes(TABS_PAINT.indicatorContact));
  // The 2D list rides its indicator 3px above the trigger's own top: its translate reads y - 3.
  assert.ok(twoDee.includes("translate: `${box.x}px ${box.y - 3}px`"), "the 2D list rides the indicator 3px above its trigger");
});

test("a trigger is as wide as its label and glyph, and the tray wraps the row in the rule's padding", () => {
  const trigger = triggerSize(58, tokens);
  assert.deepEqual([trigger.width, trigger.height], [2 * 16 + 58, 44], "a trigger is its label plus --gz-space-4 at each side, --gz-size-touch tall");
  const withGlyph = triggerSize(58, tokens, true);
  assert.deepEqual([withGlyph.width, withGlyph.height], [2 * 16 + 26 + 8 + 58, 44], "the glyph stands on the --gz-space-2 gap before the label");
  const tray = traySize([120, 90, 74], tokens);
  assert.deepEqual([tray.width, tray.height], [2 * 3 + 2 * 4 + 120 + 4 + 90 + 4 + 74, 2 * 3 + 7 + 44 + 9]);
  assert.equal(traySize([], tokens).width, 2 * 3 + 2 * 4, "an empty tray keeps its padding alone");
  // The indicator rides 3px above its trigger, and nowhere else.
  assert.deepEqual(indicatorBoxOf({ x: 17, y: 10, width: 90, height: 44 }), { x: 17, y: 7, width: 90, height: 44 });
});

test("the panel comes in on the rule's gz-rise, and the indicator slides on the rule's own tokens", () => {
  for (const material of ["plastic", "glass"]) kitPlays(TABS_ANIMATION.content, { material });
  assert.equal(plastic.declaration(".gz-tabs__content[data-state=\"active\"]", "animation"), TABS_ANIMATION.content, "the panel plays the shorthand the rule plays");
  // The slide is the tween of the tokens the transition names: --gz-motion-slow on ease-bounce, and the rise
  // on --gz-motion-base with it.
  assert.ok(spatial.includes("tokens.motion.slow, tokens.motion.easeBounce"), "the indicator slides on --gz-motion-slow with ease-bounce");
  assert.ok(spatial.includes("tokens.motion.base, tokens.motion.easeBounce"), "the trigger rises on --gz-motion-base with ease-bounce");
  assert.deepEqual([tokens.motion.slow, tokens.motion.base], [360, 220]);
});

test("the list scrolls along its row and hides its scrollbar, the one place the rule does", () => {
  assert.equal(plastic.declaration(".gz-tabs__list", "scrollbar-width"), "none", "the rule hides its scrollbar");
  const scroller = spatial.slice(spatial.indexOf("<SpatialScroller"), spatial.indexOf("</SpatialScroller>") < 0 ? spatial.indexOf("/>") + 2 : undefined);
  assert.ok(scroller.includes('scrollbar="none"'), "the list is a SpatialScroller that never draws one");
  assert.ok(scroller.includes('axis="x"'), "the row scrolls along itself");
  // The scroller draws one by default: only the tabs ask for none, as only the rule hides it.
  const foundation = source("../src/spatial/scroller.tsx");
  assert.ok(foundation.includes('scrollbar = "auto"'), "a SpatialScroller draws its scrollbar by default");
});

test("the tabs read as one tablist, and a trigger is a control of the mirror with the tab role", () => {
  assert.ok(mirror.includes('"checkbox" | "switch" | "radio" | "toggle" | "tab"'), "the mirror has the tab kind");
  assert.ok(mirror.includes('"radiogroup" | "group" | "tablist" | "listbox" | "grid"'), "the mirror has the tablist set");
  assert.ok(spatial.includes('role: "tab"'), "a trigger registers as a tab");
  assert.ok(spatial.includes('useSpatialGroup(tabsId, label, "tablist")'), "the list reads as one tablist under its name");
  assert.ok(spatial.includes("checked: active"), "a trigger carries whether it is the active one");
  // The 2D component's own anatomy the 3D one keeps: the indicator under the row, the panels per value.
  for (const line of ['className="gz-tabs__indicator"', 'data-state="active"', "TabsPrimitive.Root"]) {
    assert.ok(twoDee.includes(line), `the 2D tabs no longer say "${line}"`);
  }
  // The page says where the tabs stand among the pages of their section, as the 2D sidebar does.
  const entry = source("../src/docs/entries/spatial-tabs.ts");
  assert.ok(entry.includes('section: "Navigation"'), "tabs is a Navigation page, as in the 2D sidebar");
});
