// The kit's reward reveal (reward-reveal-state.ts) held against its rule (.gz-reward in components.css and glass.css), the 2D
// RewardReveal's own source (src/components/ui/reward-reveal.tsx: its labels, sliced and run) and the Spatial part that draws
// it. Run: node --import ./tests/resolve-ts.mjs --test tests/spatial-reward-reveal.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { stripTypeScriptTypes } from "node:module";
import { glass, kitPlays, plastic } from "./kit-css.mjs";
import * as local from "../src/spatial/reward-reveal-state.ts";

const source = (path) => readFileSync(new URL(path, import.meta.url), "utf8");
const twoDeeText = source("../src/components/ui/reward-reveal.tsx");

function declaration(name) {
  const fn = twoDeeText.indexOf(`function ${name}(`);
  if (fn >= 0) return twoDeeText.slice(fn, twoDeeText.indexOf("\n}\n", fn) + 2);
  const one = twoDeeText.search(new RegExp(`const ${name}\\b[^=\\n]*=`));
  if (one < 0) throw new Error(`reward-reveal.tsx has no ${name}`);
  return twoDeeText.slice(one, twoDeeText.indexOf("\n", one));
}
const twoDee = new Function(`${stripTypeScriptTypes(["DEFAULT_LABELS"].map(declaration).join("\n"))}\nreturn { DEFAULT_LABELS };`)();

test("the 2D labels are the Spatial reveal's, word for word, and the sentence reads the rewards", () => {
  assert.deepEqual(local.DEFAULT_REVEAL_LABELS, twoDee.DEFAULT_LABELS);
  assert.equal(local.revealSummary(local.DEFAULT_REVEAL_LABELS, ["3 × Seed", "Hoe (Rare)"]), "You received 3 × Seed, Hoe (Rare).");
  assert.equal(local.revealSummary(local.DEFAULT_REVEAL_LABELS, []), "No rewards.");
  assert.equal(local.revealRewardText({ name: "Seed", amount: 3 }), "3 × Seed");
  assert.equal(local.revealRewardText({ name: "Hoe", rarity: "rare" }), "Hoe (Rare)");
  assert.equal(local.revealRewardText({ name: "Hoe", amount: 1 }), "Hoe", "an amount of one is not shown");
});

test("the rule's numbers are the stylesheet's, in plastic and under Liquid Glass", () => {
  plastic.declares(".gz-reward", "max-width: 520px", "gap: var(--gz-space-3)", "padding-top: var(--gz-space-4)");
  plastic.declares(".gz-reward__hero", "height: 168px", "margin: 0 -8px");
  plastic.declares(".gz-reward__chest", "width: 168px", "height: 144px");
  plastic.declares(".gz-reward__bigstar", "width: 110px", "height: 110px");
  plastic.declares(".gz-reward__badge", "width: 132px", "height: 132px");
  plastic.declares(".gz-reward__badge-level", "font-size: 40px", "font-weight: 800", "line-height: 1");
  plastic.declares(".gz-reward__badge-arrow", "width: 44px", "height: 44px");
  plastic.declares(".gz-reward__spark", "width: 22px", "height: 22px");
  plastic.declares(".gz-reward__rays", "width: 320px", "height: 320px");
  plastic.declares(".gz-reward__list", "grid-template-columns: repeat(auto-fit, minmax(96px, 120px))", "gap: 14px 12px", "margin: 4px 0 0");
  plastic.declares(".gz-reward__item", "padding: 12px 6px 8px", "gap: 4px", "border: var(--gz-border-thick) solid color-mix(in srgb, var(--rarity) 80%, var(--gz-outline))", "border-radius: var(--gz-radius-lg)");
  plastic.declares(".gz-reward__icon", "width: 60px", "height: 60px");
  plastic.declares(".gz-reward__amount", "top: -10px", "right: -8px", "min-width: 32px", "padding: 1px 8px", "font-size: 14px", "font-weight: 800", "line-height: 1.5");
  plastic.declares(".gz-reward__name", "font-size: var(--gz-font-size-sm)", "font-weight: 700", "line-height: 1.25");
  plastic.declares(".gz-reward__rarity", "color: var(--gz-text-muted)", "font-size: var(--gz-font-size-xs)", "line-height: 1.2");
  plastic.declares(".gz-reward__actions", "gap: 12px", "margin-top: 4px");
  plastic.declares(".gz-reward__item", "animation: gz-reward-pop 560ms var(--gz-motion-ease-bounce) calc(520ms + var(--i, 0) * var(--stagger, 140ms)) both");
  plastic.declares(".gz-reward__item:is([data-rarity=\"epic\"], [data-rarity=\"legendary\"])", "animation: gz-reward-pop 560ms var(--gz-motion-ease-bounce) calc(520ms + var(--i, 0) * var(--stagger, 140ms)) both, gz-reward-glow 2.2s ease-in-out calc(1080ms + var(--i, 0) * var(--stagger, 140ms)) infinite");
  // The delay is the one the stagger's calc() gives each reward: the pop and the glow keep the rule's name, duration and ease.
  assert.ok(local.popAnimation(2).startsWith("gz-reward-pop 560ms var(--gz-motion-ease-bounce) "), "the pop keeps the rule's duration and ease");
  assert.ok(local.glowAnimation(2).startsWith("gz-reward-glow 2.2s ease-in-out "), "the glow keeps the rule's duration and ease");
  assert.ok(kitPlays(local.REVEAL_ANIMATION.twinkle), "the twinkle is the kit's");
  assert.deepEqual([local.REVEAL_RULE.maxWidth, local.REVEAL_RULE.heroHeight, local.REVEAL_RULE.heroHeightNarrow, local.REVEAL_RULE.chestW, local.REVEAL_RULE.chestH], [520, 168, 148, 168, 144]);
  assert.deepEqual([local.REVEAL_RULE.itemMin, local.REVEAL_RULE.itemMax, local.REVEAL_RULE.listGapY, local.REVEAL_RULE.listGapX], [96, 120, 14, 12]);
});

test("under Liquid Glass the item is a glass pane, and an epic or legendary item glows", () => {
  glass.declares(".gz-reward__item", "box-shadow: var(--gz-glass-rim), var(--gz-glass-float)");
  glass.declares('.gz-reward__item[data-rarity="rare"]', "box-shadow: var(--gz-glass-rim), var(--gz-glass-float), 0 0 14px color-mix(in srgb, var(--rarity) 45%, transparent)");
  glass.declares(".gz-reward__amount", "border-width: 0", "box-shadow: var(--gz-glass-rim), 0 2px 6px rgb(0 0 0 / 0.25)");
});

test("each reward's pop and glow start after their own stagger: the lead, plus the stagger for each reward before it", () => {
  assert.equal(local.popDelayMs(0), 520);
  assert.equal(local.popDelayMs(3), 520 + 3 * 140);
  assert.equal(local.popDelayMs(2, 200), 520 + 400, "a stagger of its own");
  assert.equal(local.glowDelayMs(0), 1080);
  assert.equal(local.glowDelayMs(4), 1080 + 4 * 140);
  assert.equal(local.popAnimation(1), "gz-reward-pop 560ms var(--gz-motion-ease-bounce) 660ms both");
  assert.equal(local.glowAnimation(1), "gz-reward-glow 2.2s ease-in-out 1220ms infinite");
  assert.equal(local.glows("epic") && local.glows("legendary") && !local.glows("rare"), true, "only epic and legendary glow");
});

test("the tiles in a row: at most 120 px each, 12 px apart, never more than there are rewards", () => {
  assert.equal(local.revealColumns(3, 520), 3);
  assert.equal(local.revealColumns(9, 520), 4, "four fit 520 px at 120 and 12");
  assert.equal(local.revealColumns(2, 90), 1, "a narrow box holds one");
});

test("the Spatial part is the 2D props on the kit's dialog, with the rewards on the mirror as a list and the claim a control; no look of its own", () => {
  const part = source("../src/spatial/components/spatial-reward-reveal.tsx");
  for (const prop of ["open", "onOpenChange", "variant", "title", "subtitle", "level", "hero", "rewards", "rarities", "onClaim", "secondaryAction", "stagger", "showCloseButton", "labels"]) {
    assert.ok(new RegExp(`\\b${prop}\\??:`).test(part), `SpatialRewardRevealProps has ${prop}`);
  }
  assert.ok(part.includes("<SpatialDialog"), "the reveal is the kit's dialog");
  assert.ok(part.includes("useSpatialPose(") && part.includes("useKitAnimation("), "each reward pops on the kit's pose");
  assert.ok(part.includes('"list"'), "the rewards are a list on the mirror");
  assert.ok(!/"#[0-9a-fA-F]{3,8}"|\brgba?\(/.test(part), "no colour literal");
  assert.ok(!part.includes("getContext("), "no canvas in the component");
});

test("negative: a reward that pops with the stagger of its neighbour would fail the delays", () => {
  assert.notEqual(local.popDelayMs(1), local.popDelayMs(0), "the second reward is later than the first");
  assert.equal(local.popDelayMs(1), 660, "by one stagger of 140 ms");
});
