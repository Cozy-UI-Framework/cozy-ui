// The interactive card (panel-interactive-state.ts, spatial-panel.tsx) held against the rule that makes a card a button
// (.gz-card--interactive in components.css). Run: node --import ./tests/resolve-ts.mjs --test tests/spatial-panel-interactive.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { plastic } from "./kit-css.mjs";
import * as local from "../src/spatial/panel-interactive-state.ts";

const source = (path) => readFileSync(new URL(path, import.meta.url), "utf8");

test("the rule's rise, its deeper shadow and its sink are the stylesheet's", () => {
  plastic.declares(".gz-card--interactive", "cursor: pointer");
  plastic.declares(".gz-card--interactive:hover", "translate: 0 -4px");
  plastic.declares(".gz-card--interactive:active", "translate: 0 3px", "transition-duration: var(--gz-motion-instant)");
  // The hover's shadow stands 2 px further down than the rest (calc(var(--gz-depth-lift) + 2px)): held by the rule's own text.
  assert.ok(plastic.rulesOf(".gz-card--interactive:hover")[0].includes("0 calc(var(--gz-depth-lift) + 2px) 0 var(--gz-surface-wall)"), "the hover's wall is 2 px deeper");
  assert.equal(local.CARD_HOVER.riseY, 4, "the rise is 4 px");
  assert.equal(local.CARD_HOVER.depthAdd, 2, "the shadow goes 2 px deeper");
  assert.equal(local.CARD_ACTIVE.sinkY, 3, "the sink is 3 px");
});

test("a card's phase: pressed wins over hovered, as :active over :hover", () => {
  assert.equal(local.cardPhase(false, false), "rest");
  assert.equal(local.cardPhase(true, false), "hover");
  assert.equal(local.cardPhase(true, true), "pressed");
  assert.equal(local.cardPhase(false, true), "pressed");
});

test("a card's stance: its lift at rest, deeper and risen under the pointer, sunk and at the press depth when pressed", () => {
  assert.deepEqual(local.cardStance("rest", 6, 2), { depth: 6, y: 0 });
  assert.deepEqual(local.cardStance("hover", 6, 2), { depth: 8, y: 4 });
  assert.deepEqual(local.cardStance("pressed", 6, 2), { depth: 2, y: -3 });
});

test("the Spatial card is a control when it is interactive: its name, its press and its phase; a card that is not, is not one", () => {
  const part = source("../src/spatial/components/spatial-panel.tsx");
  assert.ok(/interactive\?: boolean/.test(part) && /onPress\?: \(\) => void/.test(part), "the props are interactive and onPress");
  assert.ok(part.includes("useSpatialControl({ id: `${panelId}-card`, label: props.label ?? props.title, onPress: props.onPress })"), "the card's control is named by its label, or its title");
  assert.ok(part.includes("cardStance(control.phase, tokens.depth.lift, tokens.depth.press)"), "the depth and the rise follow the phase");
  assert.ok(part.includes("if (props.interactive) return <InteractivePanel"), "only an interactive card holds a control");
  const code = part.split("\n").filter((line) => !/^\s*(\/\/|\{\/\*|\*)/.test(line)).join("\n");
  assert.ok(!/"#[0-9a-fA-F]{3,8}"|\brgba?\(/.test(code), "no colour literal in the card's code");
});

test("negative: a card whose hover did not rise would fail the stance", () => {
  assert.notEqual(local.cardStance("hover", 6, 2).y, 0, "a hovered card is not at rest");
  assert.equal(local.cardStance("hover", 6, 2).y, local.CARD_HOVER.riseY, "and it rises by the rule's 4 px");
});
