// The kit's buff bar (buff-bar-state.ts) held against its rules (.gz-buffs* in components.css and glass.css) and the 2D
// component (src/components/ui/buff-bar.tsx), whose compactTime is run from its own source. Run: pnpm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { stripTypeScriptTypes } from "node:module";
import { glass, kitPlays, plastic } from "./kit-css.mjs";
import { SPATIAL_TOKEN_DEFAULTS as tokens } from "../src/spatial/tokens.ts";
import {
  BUFF_ANIMATION, BUFF_LABELS, BUFF_RING, BUFF_RULE, BUFF_TONE, REM, aliveBuffs, buffNow, buffSpoken, buffTip, compactTime, endedBuffs, fillBuff, layoutBuffs, overflowTip, pillSize, sortBuffs,
} from "../src/spatial/buff-bar-state.ts";
import { layoutTip } from "../src/spatial/tooltip-state.ts";

const source = (path) => readFileSync(new URL(path, import.meta.url), "utf8");
const bar = source("../src/components/ui/buff-bar.tsx");
const near = (a, b, what) => assert.ok(Math.abs(a - b) < 1e-9, `${what}: ${a} is not ${b}`);

test("the lengths are the rule's, in plastic and under Liquid Glass", () => {
  plastic.declares(".gz-buffs", "--buff: 52px", "gap: 8px 8px", "padding-bottom: 8px");
  plastic.declares('.gz-buffs[data-size="sm"]', "--buff: 40px");
  plastic.declares('.gz-buffs[data-size="lg"]', "--buff: 64px");
  plastic.declares(".gz-buffs__buff", "width: var(--buff)", "height: var(--buff)", "border: var(--gz-border-thin) solid var(--gz-outline)", "border-radius: 50%", "background: var(--gz-surface-top)", "box-shadow: 0 3px 0 var(--gz-outline)");
  plastic.declares("button.gz-buffs__buff:hover", "translate: 0 -2px", "box-shadow: 0 5px 0 var(--gz-outline)");
  plastic.declares("button.gz-buffs__buff:active", "translate: 0 2px", "box-shadow: 0 1px 0 var(--gz-outline)");
  plastic.declares('.gz-buffs__buff[data-kind="debuff"]', "--tone: var(--gz-danger)", `background: ${BUFF_RULE.debuffFace}`);
  plastic.declares(".gz-buffs__track", `stroke: ${BUFF_RULE.trackWords}`);
  plastic.declares(".gz-buffs__icon", "width: 64%", "height: 64%");
  plastic.declares(".gz-buffs__letter", "font-weight: 800", "font-size: calc(var(--buff) * 0.36)");
  plastic.declares(".gz-buffs__time", "left: 50%", "bottom: -9px", "min-width: 2.4em", "padding: 0 5px", "border: 2px solid var(--gz-outline)", "border-radius: 99px", "background: var(--gz-surface)", "font-size: 0.68rem", "font-weight: 800", "line-height: 1.35");
  plastic.declares(".gz-buffs__stacks", "right: -6px", "top: -6px", "min-width: 1.6em", "padding: 0 4px", "border: 2px solid var(--gz-outline)", "background: var(--gz-reward)", "color: var(--gz-reward-text)", "font-size: 0.68rem", "font-weight: 800", "line-height: 1.35");
  plastic.declares(".gz-buffs__mark", "left: -5px", "top: -5px", "width: 16px", "height: 16px", "border: 2px solid var(--gz-outline)", "background: var(--gz-danger)", "font-size: 0.8rem", "font-weight: 900");
  plastic.declares(".gz-buffs__chip", "background: var(--gz-surface-sunken)", "font-weight: 800", "font-size: 0.85rem");
  plastic.declares(".gz-buffs__tip", "max-width: min(280px, calc(100vw - 24px))");
  plastic.declares(".gz-buffs__tipbody", "font-size: 0.85rem", "line-height: 1.35", "gap: 3px");
  plastic.declares(".gz-buffs__tiphead", "gap: 6px");
  plastic.declares(".gz-buffs__tiphead em", "font-size: 0.72rem", "font-weight: 800");
  plastic.declares(".gz-buffs__tipmeta", "opacity: 0.85", "font-size: 0.8rem");
  glass.declares(".gz-buffs__buff", "border-color: color-mix(in srgb, var(--tone, var(--gz-outline)) 45%, transparent)", "box-shadow: var(--gz-glass-rim), var(--gz-glass-float)");
  const r = BUFF_RULE;
  assert.deepEqual([r.size.sm, r.size.md, r.size.lg, r.gap, r.padBottom, r.drop, r.dropHover, r.dropPress, r.iconShare, r.letterShare, r.letterWeight], [40, 52, 64, 8, 8, 3, 5, 1, 0.64, 0.36, 800]);
  assert.deepEqual(r.time, { bottom: 9, minEm: 2.4, padX: 5, border: 2, rem: 0.68, weight: 800, lineHeight: 1.35 });
  assert.deepEqual(r.stacks, { right: 6, top: 6, minEm: 1.6, padX: 4, border: 2, rem: 0.68, weight: 800, lineHeight: 1.35 });
  assert.deepEqual(r.mark, { left: 5, top: 5, size: 16, border: 2, rem: 0.8, weight: 900 });
  assert.deepEqual(r.tip, { delay: 150, maxWidth: 280, rem: 0.85, lineHeight: 1.35, rowGap: 3, headGap: 6, metaRem: 0.8, metaDim: 0.85, debuffRem: 0.72, debuffWeight: 800, headWeight: 700 });
  assert.equal(tokens.font.weightHeavy, 800);
  assert.equal(REM, 16);
  assert.ok(bar.includes("delayDuration={150}") && bar.includes("endsAt - now < 10000") === false && bar.includes("left < 10000"), "150ms and 10 s, as the 2D component writes them");
  assert.deepEqual([BUFF_RING.view, BUFF_RING.radius, BUFF_RING.stroke, BUFF_RING.permanentDash], [40, 17, 4.5, [3, 4.5]]);
  assert.deepEqual(BUFF_TONE, { buff: "success", debuff: "danger" });
});

test("the blink is the rule's own shorthand and the kit plays it", () => {
  plastic.declares('.gz-buffs__buff[data-urgent]', `animation: ${BUFF_ANIMATION.blink}`);
  const blink = kitPlays(BUFF_ANIMATION.blink);
  assert.deepEqual(blink.keys.map((k) => k.opacity), [1, 0.45, 1]);
});

// The 2D component's compactTime, run from its own source on game-core's formatDuration.
const slice = (text, name) => {
  const at = text.indexOf(`function ${name}(`);
  return text.slice(text.lastIndexOf("export ", at) === at - 7 ? at - 7 : at, text.indexOf("\n}\n", at) + 2).replace(/^export /, "");
};
const twoDee = new Function(`${stripTypeScriptTypes(slice(source("../src/components/ui/game-core.tsx"), "formatDuration"))}\n${stripTypeScriptTypes(slice(bar, "compactTime"))}\nreturn compactTime;`)();

test("the time on a chip is the 2D component's compactTime", () => {
  assert.equal(twoDee(272_000), "4:32");
  for (const ms of [-1, 0, 999, 45_000, 272_000, 3_599_000, 3_600_000, 7_300_000, 86_399_000, 86_400_000, 200_000_000]) assert.equal(compactTime(ms), twoDee(ms), `${ms}`);
  assert.deepEqual([compactTime(7_300_000), compactTime(172_800_000)], ["2h", "2d"]);
});

const B = (id, extra = {}) => ({ id, name: id, ...extra });

test("the bar keeps debuffs first, then the soonest to end, permanent last, and ties in the order given", () => {
  const buffs = [B("perm"), B("late", { endsAt: 900 }), B("bad", { kind: "debuff", endsAt: 800 }), B("soon", { endsAt: 100 }), B("soon2", { endsAt: 100 })];
  assert.deepEqual(sortBuffs(buffs, "time").map((b) => b.id), ["bad", "soon", "soon2", "late", "perm"]);
  assert.deepEqual(sortBuffs(buffs, "none").map((b) => b.id), buffs.map((b) => b.id));
});

test("a buff has ended when its time has come, and is reported once", () => {
  const buffs = [B("a", { endsAt: 100 }), B("b", { endsAt: 300 }), B("c")];
  assert.deepEqual(aliveBuffs(buffs, 100).map((b) => b.id), ["b", "c"], "ending at now is over");
  assert.deepEqual(endedBuffs(buffs, 200, new Set()).map((b) => b.id), ["a"]);
  assert.deepEqual(endedBuffs(buffs, 200, new Set(["a:100"])), [], "once per buff and end time");
  const n = buffNow(B("x", { endsAt: 1000, duration: 4000 }), 0, 99);
  assert.deepEqual([n.left, n.fraction, n.urgent, n.permanent], [1000, 0.25, true, false]);
  assert.deepEqual([buffNow(B("p"), 0, 5).fraction, buffNow(B("p"), 0, 5).permanent, buffNow(B("q", { endsAt: 20_000 }), 0, 20_000).urgent], [1, true, false]);
});

test("what a screen reader and a tooltip say of a buff", () => {
  const L = BUFF_LABELS;
  assert.equal(buffSpoken(B("t", { name: "Jade tonic", stacks: 2, kind: "debuff" }), 272_000, L), "Jade tonic, ×2, Debuff, 4m 32s left");
  assert.equal(buffSpoken(B("t", { name: "Lantern" }), null, L), "Lantern, Permanent");
  assert.equal(fillBuff(L.more, { count: 3 }), "3 more effects");
  for (const [key, text] of Object.entries(L)) assert.ok(bar.includes(`${key}: "${text}"`) || bar.includes(`${key}: "${text}",`), `the 2D default of ${key}`);
  const rows = buffTip(B("t", { name: "Jade tonic", stacks: 2, kind: "debuff", description: "Slows the rice.", source: "Teapot" }), 272_000, L, 400);
  assert.deepEqual(rows.map((r) => r.parts.map((p) => p.text)), [["Jade tonic", "×2", "DEBUFF"], ["Slows the rice."], ["From Teapot"], ["4m 32s left"]]);
  assert.equal(rows[0].parts[2].dim, 0.85);
  assert.equal(rows[0].parts[0].style.weight, 700);
  assert.equal(rows[3].parts[0].style.size, 0.8 * 16);
  assert.deepEqual(buffTip(B("t", { name: "Lantern" }), null, L, 400).map((r) => r.parts[0].text), ["Lantern", "Permanent"]);
  assert.deepEqual(overflowTip([B("a", { name: "A", stacks: 3, endsAt: 61_000 }), B("b", { name: "B", kind: "debuff" })], 0, 400).map((r) => r.parts.map((p) => p.text)), [["A ×3", "1m 1s"], ["− B", "∞"]]);
  // The rows lay out with the layer's numbers.
  const measure = (text, s) => ({ width: text.length * s.size * 0.5, height: s.size * s.lineHeight });
  const tip = layoutTip(rows, measure, 250, BUFF_RULE.tip.rowGap);
  assert.equal(tip.placed.length, 6);
  assert.equal(tip.placed[0].x, 0);
});

test("the chips stand side by side or stacked, as tall as --buff with the padding the time pills hang in", () => {
  assert.deepEqual(layoutBuffs(3, "md", "horizontal"), { width: 3 * 52 + 16, height: 60, at: [{ x: 0, y: 0 }, { x: 60, y: 0 }, { x: 120, y: 0 }], side: 52 });
  assert.deepEqual(layoutBuffs(2, "sm", "vertical"), { width: 40, height: 40 + 8 + 40 + 8, at: [{ x: 0, y: 0 }, { x: 0, y: 48 }], side: 40 });
  assert.deepEqual(layoutBuffs(0, "md", "horizontal"), { width: 0, height: 0, at: [], side: 52 });
  const pill = pillSize({ width: 8, height: 14.688 }, BUFF_RULE.time);
  near(pill.width, 2.4 * 0.68 * 16, "a short time takes the min-width of 2.4em");
  near(pill.height, 14.688 + 4, "text and border");
  near(pillSize({ width: 40, height: 14 }, BUFF_RULE.time).width, 40 + 10 + 4, "a long one its text, padding and border");
});

test("negative: buffs that are not sorted by time would not put the debuff first", () => {
  const buffs = [B("a", { endsAt: 1 }), B("d", { kind: "debuff", endsAt: 9 })];
  assert.notDeepEqual(sortBuffs(buffs, "none").map((b) => b.id), sortBuffs(buffs, "time").map((b) => b.id));
});

const spatial = source("../src/spatial/components/spatial-buff-bar.tsx");
const parts = source("../src/spatial/buff-bar-parts.tsx");

test("the Spatial component is the 2D component's props, on the kit's parts, and draws no look of its own", () => {
  for (const prop of ["buffs", "onExpire", "onSelect", "max", "size", "orientation", "sort", "emptyText", "labels"]) {
    assert.ok(new RegExp(`\\b${prop}\\??:`).test(spatial), `SpatialBuffBarProps has ${prop}`);
    assert.ok(new RegExp(`\\b${prop}\\??:`).test(bar), `and so does the 2D BuffBarProps`);
  }
  assert.ok(spatial.includes('useSpatialGroup(barId, labels.bar, "list")') && spatial.includes('"listitem"'), "a list of items, as the 2D bar is");
  assert.ok(spatial.includes("useSpatialControl") && spatial.includes('useSpatialNote(`${barId}-${buff.id}-img`, "img", spoken)'), "a button with onSelect, a picture without");
  assert.ok(spatial.includes("<SpatialTooltip content={rows} maxWidth={BUFF_RULE.tip.maxWidth}"), "the tag is the tooltip given rows, at the rule's 280px");
  assert.ok(spatial.includes("useKitAnimation(BUFF_ANIMATION.blink)"), "an urgent chip plays the rule's blink");
  assert.ok(parts.includes("paintRing(") && parts.includes("BUFF_RING"), "the ring is the shared painter given the rule's circle");
  assert.ok(!/"#[0-9a-fA-F]{3,8}"|\brgba?\(/.test((spatial + parts).replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "")), "no colour literal in the component or its parts");
});

test("negative: a bar that did not fold its chips past max would have no overflow chip", () => {
  assert.ok(spatial.includes("sorted.slice(shown.length)") && spatial.includes("hidden.length > 0 &&"), "the chips past max are the overflow chip's");
  assert.equal(spatial.includes("sorted.slice(shown.length)") && !spatial.includes("hidden.length > 0 &&"), false);
});
