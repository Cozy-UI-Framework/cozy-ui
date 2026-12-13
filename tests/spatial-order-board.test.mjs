// The kit's order board (order-board-state.ts) held against its rule (.gz-orders in components.css and glass.css), the 2D
// OrderBoard's own source (src/components/ui/order-board.tsx: its labels and its helpers, sliced and run) and the Spatial part
// that draws it. Run: node --import ./tests/resolve-ts.mjs --test tests/spatial-order-board.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { stripTypeScriptTypes } from "node:module";
import { glass, kitPlays, plastic } from "./kit-css.mjs";
import * as local from "../src/spatial/order-board-state.ts";

const source = (path) => readFileSync(new URL(path, import.meta.url), "utf8");
const twoDeeText = source("../src/components/ui/order-board.tsx");

/** The source of `function name(` (to its closing brace) or of `export const name =` (to its line's end). */
function declaration(name) {
  const fn = twoDeeText.indexOf(`export function ${name}(`) >= 0 ? twoDeeText.indexOf(`export function ${name}(`) : twoDeeText.indexOf(`function ${name}(`);
  if (fn >= 0) return twoDeeText.slice(fn, twoDeeText.indexOf("\n}\n", fn) + 2).replace(/^export /, "");
  const one = twoDeeText.search(new RegExp(`const ${name}\\b[^=\\n]*=`));
  if (one < 0) throw new Error(`order-board.tsx has no ${name}`);
  // The labels are an object of several lines, closed by "};"; every other const is one line.
  const end = name === "DEFAULT_LABELS" ? twoDeeText.indexOf("\n};", one) + 3 : twoDeeText.indexOf("\n", one);
  return twoDeeText.slice(one, end).replace(/^export /, "");
}
// The 2D helpers, run from their own source: fill, canDeliver and the default labels (the one-line const).
const twoDee = new Function(
  `const { formatDuration } = { formatDuration: (ms, style) => ({ ms, style }) };\n${stripTypeScriptTypes(["DEFAULT_LABELS", "fill", "canDeliver"].map(declaration).join("\n"))}\nreturn { DEFAULT_LABELS, fill, canDeliver };`,
)();

test("the 2D labels are the Spatial board's, word for word", () => {
  assert.deepEqual(local.DEFAULT_ORDER_BOARD_LABELS, twoDee.DEFAULT_LABELS);
  assert.equal(local.DEFAULT_ORDER_BOARD_LABELS.timeLeft, "{time} left");
  assert.equal(local.DEFAULT_ORDER_BOARD_LABELS.discard, "Discard order from {name}");
});

test("the fill and the stock check agree with the 2D functions on every case", () => {
  for (const [text, vars] of [["{time} left", { time: "2m" }], ["Discard order from {name}", { name: "Ada" }], ["{name} and {missing}", { name: "x" }]]) {
    assert.equal(local.fillOrderText(text, vars), twoDee.fill(text, vars), text);
  }
  const order = { items: [{ id: "rice", qty: 3 }, { id: "egg", qty: 1 }] };
  for (const have of [{}, { rice: 2, egg: 1 }, { rice: 3, egg: 1 }, { rice: 9 }]) {
    assert.equal(local.canDeliver(order, have), twoDee.canDeliver(order, have), JSON.stringify(have));
  }
});

test("the status, the urgency and the time text follow the 2D board's clock", () => {
  const now = 1_000_000;
  assert.equal(local.orderStatus({ status: "delivered", endsAt: now - 1 }, now), "delivered", "delivered wins over the clock");
  assert.equal(local.orderStatus({ endsAt: now }, now), "expired", "a time that has run out is expired");
  assert.equal(local.orderStatus({ status: "expired" }, now), "expired");
  assert.equal(local.orderStatus({}, now), "open", "no time limit is open");
  assert.equal(local.isUrgent("open", 60_000, 120_000), true, "under two minutes is urgent");
  assert.equal(local.isUrgent("open", 120_000, 120_000), false, "at two minutes it is not");
  assert.equal(local.isUrgent("delivered", 1, 120_000), false, "a closed order is never urgent");
  assert.equal(local.timeText("open", null, local.DEFAULT_ORDER_BOARD_LABELS), "No time limit");
  assert.equal(local.timeText("expired", 0, local.DEFAULT_ORDER_BOARD_LABELS), "", "a closed order says no time");
  assert.equal(local.tiltOf(0), -1.2);
  assert.equal(local.tiltOf(6), -1.2, "the tilts repeat every six notes");
});

test("the rule's numbers are the stylesheet's, in plastic and under Liquid Glass", () => {
  plastic.declares(".gz-orders", "gap: var(--gz-space-3)", "container: gz-orders / inline-size");
  plastic.declares(".gz-orders__grid", "gap: 22px 16px", "padding: 10px 4px 4px", "grid-template-columns: repeat(auto-fill, minmax(min(var(--card, 260px), 100%), 1fr))");
  plastic.declares(".gz-orders__note", "gap: var(--gz-space-2)", "padding: var(--gz-space-4) var(--gz-space-3) var(--gz-space-3)", "margin-bottom: 4px", "border: var(--gz-border-thick) solid var(--gz-outline)", "border-radius: var(--gz-radius-md)");
  plastic.declares(".gz-orders__note", "box-shadow: inset 0 3px 0 rgb(255 255 255 / 0.4), 0 4px 0 var(--gz-outline)");
  plastic.declares(".gz-orders__note", "background: var(--gz-shadow-plastic), linear-gradient(180deg, color-mix(in srgb, var(--gz-reward) 16%, var(--gz-surface-top)), color-mix(in srgb, var(--gz-reward) 6%, var(--gz-surface)))");
  plastic.declares(".gz-orders__note[data-ready]", "border-color: color-mix(in srgb, var(--gz-success) 70%, var(--gz-outline))");
  plastic.declares('.gz-orders__note[data-status="delivered"]', "background: var(--gz-surface-sunken)");
  plastic.declares('.gz-orders__note[data-status="expired"]', "background: var(--gz-surface-sunken)");
  plastic.declares(".gz-orders__pin", "width: 16px", "height: 16px", "top: -9px");
  plastic.declares(".gz-orders__discard", "width: 44px", "height: 44px");
  plastic.declares(".gz-orders__discard svg", "width: 16px", "height: 16px");
  plastic.declares(".gz-orders__who", "gap: var(--gz-space-2)", "padding-right: 36px");
  plastic.declares(".gz-orders__portrait", "width: 44px", "height: 44px", "border: var(--gz-border-thick) solid var(--gz-outline)");
  plastic.declares(".gz-orders__who-text", "gap: 2px");
  plastic.declares(".gz-orders__items", "gap: 6px");
  plastic.declares(".gz-orders__item-name", "font-size: var(--gz-font-size-sm)");
  plastic.declares(".gz-orders__item[data-short] .gz-orders__item-count", "color: var(--gz-danger-ink)");
  plastic.declares(".gz-orders__reward", "padding-top: var(--gz-space-2)", "border-top: 2px dashed color-mix(in srgb, var(--gz-text-muted) 45%, transparent)", "gap: 4px var(--gz-space-3)");
  plastic.declares(".gz-orders__prizes", "gap: 4px 10px");
  plastic.declares(".gz-orders__prize-icon", "width: 20px", "height: 20px");
  plastic.declares(".gz-orders__deliver", "width: 100%", "min-height: 44px");
  plastic.declares(".gz-orders__stamp > span", "padding: 4px 18px", "border: 4px solid var(--gz-success)", "rotate: -10deg");
  plastic.declares('.gz-orders__stamp[data-status="expired"] > span', "border-color: var(--gz-danger)", "color: var(--gz-danger-ink)");
  plastic.declares(".gz-orders__refresh", "padding: 4px 12px", "border: var(--gz-border-thin) solid var(--gz-outline)");
  plastic.declares(".gz-orders__time[data-urgent]", "color: var(--gz-danger-ink)");
  plastic.declares(".gz-orders__label", "letter-spacing: 0.04em", "text-transform: uppercase");
  assert.deepEqual(
    [local.ORDER_RULE.gapY, local.ORDER_RULE.gapX, local.ORDER_RULE.padTop, local.ORDER_RULE.padX, local.ORDER_RULE.padBottom],
    [22, 16, 10, 4, 4],
  );
  assert.deepEqual([local.ORDER_RULE.notePadTop, local.ORDER_RULE.notePadX, local.ORDER_RULE.notePadBottom, local.ORDER_RULE.noteGap, local.ORDER_RULE.noteMarginBottom, local.ORDER_RULE.noteDrop], [16, 12, 12, 8, 4, 4]);
  assert.deepEqual([local.ORDER_RULE.pin, local.ORDER_RULE.pinTop, local.ORDER_RULE.discard, local.ORDER_RULE.discardGlyph], [16, -9, 44, 16]);
  assert.deepEqual([local.ORDER_RULE.whoGap, local.ORDER_RULE.whoPadRight, local.ORDER_RULE.portrait, local.ORDER_RULE.whoTextGap, local.ORDER_RULE.itemsGap, local.ORDER_RULE.slot], [8, 36, 44, 2, 6, 44]);
  assert.deepEqual([local.ORDER_RULE.rewardPadTop, local.ORDER_RULE.rewardBorder, local.ORDER_RULE.rewardGapY, local.ORDER_RULE.rewardGapX, local.ORDER_RULE.prizeIcon, local.ORDER_RULE.prizesGapY, local.ORDER_RULE.prizesGapX, local.ORDER_RULE.prizeGap], [8, 2, 4, 12, 20, 4, 10, 4]);
  assert.deepEqual([local.ORDER_RULE.deliverMinHeight, local.ORDER_RULE.stampPadY, local.ORDER_RULE.stampPadX, local.ORDER_RULE.stampBorder, local.ORDER_RULE.stampRotate], [44, 4, 18, 4, -10]);
  assert.deepEqual([local.ORDER_RULE.refreshPadY, local.ORDER_RULE.refreshPadX, local.ORDER_RULE.headGap], [4, 12, 12]);
  assert.equal(local.ORDER_CLOSED_OPACITY, 0.45, "a closed note's contents are at 45%");
  assert.equal(local.ORDER_PAINT.note, "var(--gz-shadow-plastic), linear-gradient(180deg, color-mix(in srgb, var(--gz-reward) 16%, var(--gz-surface-top)), color-mix(in srgb, var(--gz-reward) 6%, var(--gz-surface)))");
  assert.equal(local.ORDER_PAINT.noteShadow, "inset 0 3px 0 rgb(255 255 255 / 0.4), 0 4px 0 var(--gz-outline)");
  assert.ok(kitPlays(local.ORDER_ANIMATION.glint), "the glint of an urgent time is a shorthand the kit plays");
  assert.ok(kitPlays(local.ORDER_ANIMATION.stamp), "the stamp is a shorthand the kit plays");
  plastic.declares(".gz-orders__time[data-urgent]", `animation: ${local.ORDER_ANIMATION.glint}`);
  plastic.declares(".gz-orders__stamp > span", `animation: ${local.ORDER_ANIMATION.stamp}`);
});

test("under Liquid Glass a note is a glass pane, a closed one is a veil, and the stamp and the portrait keep their rim", () => {
  glass.declares('.gz-orders__note:where(:not([data-status="delivered"], [data-status="expired"]))', "border-color: color-mix(in srgb, var(--gz-reward) 55%, transparent)", "box-shadow: var(--gz-glass-rim), var(--gz-glass-float)");
  glass.declares('.gz-orders__note:is([data-status="delivered"], [data-status="expired"])', "border-color: color-mix(in srgb, var(--gz-outline) 35%, transparent)", "box-shadow: var(--gz-glass-rim)");
  glass.declares(".gz-orders__pin", "box-shadow: var(--gz-glass-rim), 0 3px 6px rgb(0 0 0 / 0.3)");
  glass.declares(".gz-orders__portrait", "box-shadow: var(--gz-glass-rim)");
  glass.declares(".gz-orders__stamp > span", "border-color: color-mix(in srgb, var(--gz-success) 80%, transparent)", "box-shadow: var(--gz-glass-rim)");
  glass.declares('.gz-orders__stamp[data-status="expired"] > span', "border-color: color-mix(in srgb, var(--gz-danger) 80%, transparent)");
  glass.declares(".gz-orders__note[data-ready]:where(:not([data-status=\"delivered\"], [data-status=\"expired\"]))", "border-color: color-mix(in srgb, var(--gz-success) 65%, transparent)");
});

test("the arithmetic of the notes: columns from the card's width, the rows, and the height of a note", () => {
  assert.equal(local.noteColumns(900, 260), 3, "three cards of 260 and two gaps of 16 fit 900");
  assert.equal(local.noteColumns(275, 260), 1, "a narrow board holds one");
  assert.equal(local.noteWidth(900, 3), (900 - 2 * 16) / 3);
  assert.deepEqual(local.rowsOfNotes([1, 2, 3, 4, 5], 2), [[1, 2], [3, 4], [5]]);
  assert.deepEqual(local.rowsOfNotes([], 2), []);
  // Who (44), label, items (2 at 44 with the 6px between), reward (2 + 8 + 20), deliver (44): five parts, four gaps of 8,
  // and the padding of 16 above and 12 below.
  assert.equal(local.orderNoteHeight(2, 14.4, 20), 16 + 44 + 14.4 + (2 * 44 + 6) + (2 + 8 + 20) + 44 + 4 * 8 + 12);
  assert.equal(local.orderRowHeight([100, 140]), 140 + 22, "a row is as tall as its tallest note, and the grid's gap");
});

test("the Spatial part is the 2D board's props, on the kit's parts, with the mirror's list of notes; it holds no look of its own", () => {
  const part = source("../src/spatial/components/spatial-order-board.tsx");
  for (const prop of ["orders", "have", "currencies", "onDeliver", "onDiscard", "refreshAt", "onRefresh", "urgentBelow", "title", "cardSize", "emptyText", "labels"]) {
    assert.ok(new RegExp(`\\b${prop}\\??:`).test(part), `SpatialOrderBoardProps has ${prop}`);
  }
  assert.ok(part.includes("<SpatialList") && part.includes("<SpatialScroller"), "every list is a SpatialList in a SpatialScroller");
  assert.ok(part.includes("useSpatialNow(") || part.includes("useSpatialNow ("), "the countdown runs on the kit's clock");
  assert.ok(part.includes('useSpatialGroup(groupId, labels.board, "group")') || part.includes("useSpatialGroup(groupId, board, \"group\")"), "the board is a group named Orders on the mirror");
  assert.ok(!/"#[0-9a-fA-F]{3,8}"|\brgba?\(/.test(part), "no colour literal");
  assert.ok(!part.includes("getContext("), "no canvas in the component");
});

test("the board is framed by its position, rotation and scale (fitStage), and each discard is a labelled control", () => {
  const part = source("../src/spatial/components/spatial-order-board.tsx");
  assert.ok(/position\?: \[number, number, number\]/.test(part) && /scale\?: number/.test(part), "the board takes position and scale, as the inventory does");
  assert.ok(part.includes("<group position={position} rotation={rotation} scale={scale}>"), "the outer group carries the frame's position, turn and scale");
  assert.ok(part.includes("const discard = useSpatialControl") || part.includes("useSpatialControl({ id, label, onPress })"), "a discard is a control with a name");
  assert.ok(part.includes("<DiscardControl id={`${id}-discard`} label={fillOrderText(labels.discard, { name })}"), "the discard carries its label, so the mirror and the lookups find it");
  assert.ok(/<SpatialText[^>]*box=\{\{ x: prizeX[^}]*\}\}/.test(part) && !/prizeX[^}]*height: prizeHeight/.test(part), "the prize's text has no height: it is centred on its line, not below it");
});

test("negative: a note that stopped counting its time as urgent under two minutes would fail the arithmetic", () => {
  assert.notEqual(local.isUrgent("open", 119_999, 120_000), false, "119.999 s is urgent");
  assert.equal(local.isUrgent("open", 120_000, 120_000), false, "and 120 s is not: the rule's '<' of the 2D board");
});
