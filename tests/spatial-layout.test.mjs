// Unit tests for Goozz Spatial single-line layout (design px).
// Run: pnpm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  autoFill,
  fitCard,
  fitImage,
  fitDialMarks,
  fitDialRows,
  fitText,
  inset,
  layoutCard,
  layoutColumn,
  layoutGrid,
  layoutRow,
  scaleRows,
  squashBox,
} from "../src/spatial/layout.ts";
import { plastic } from "./kit-css.mjs";

test("layoutRow places fixed items from the left and splits what is left between fill items", () => {
  const boxes = layoutRow(
    { width: 200, height: 60 },
    [
      { width: 40, height: 20 },
      { width: "fill", height: "fill" },
      { width: 60, height: 20 },
    ],
    { gap: 10, padding: 10 },
  );
  assert.deepEqual(boxes, [
    { x: 10, y: 20, width: 40, height: 20 },
    { x: 60, y: 10, width: 60, height: 40 },
    { x: 130, y: 20, width: 60, height: 20 },
  ]);
});

test("align moves items that keep a fixed cross size; a fill cross size always spans the line", () => {
  const items = [{ width: 20, height: 10 }];
  assert.equal(layoutRow({ width: 100, height: 50 }, items, { align: "start" })[0].y, 0);
  assert.equal(layoutRow({ width: 100, height: 50 }, items, { align: "center" })[0].y, 20);
  assert.equal(layoutRow({ width: 100, height: 50 }, items, { align: "end" })[0].y, 40);
  assert.deepEqual(layoutRow({ width: 100, height: 50 }, [{ width: "fill", height: "fill" }])[0], { x: 0, y: 0, width: 100, height: 50 });
});

test("justify spends the space no item claims", () => {
  const item = [{ width: 20, height: 20 }];
  assert.equal(layoutRow({ width: 100, height: 20 }, item, { justify: "start" })[0].x, 0);
  assert.equal(layoutRow({ width: 100, height: 20 }, item, { justify: "center" })[0].x, 40);
  assert.equal(layoutRow({ width: 100, height: 20 }, item, { justify: "end" })[0].x, 80);
  const pair = [{ width: 20, height: 20 }, { width: 20, height: 20 }];
  assert.deepEqual(layoutRow({ width: 100, height: 20 }, pair, { justify: "between" }).map((b) => b.x), [0, 80]);
  assert.deepEqual(layoutRow({ width: 100, height: 20 }, pair, { gap: 5, justify: "between" }).map((b) => b.x), [0, 80], "the gap is part of the slack");
  assert.deepEqual(layoutRow({ width: 45, height: 20 }, pair, { gap: 5, justify: "between" }).map((b) => b.x), [0, 25], "without slack the gap stays");
});

test("layoutColumn stacks top to bottom with per-axis padding and keeps oversized items", () => {
  const boxes = layoutColumn(
    { width: 60, height: 200 },
    [
      { width: "fill", height: 30 },
      { width: 100, height: "fill" },
    ],
    { gap: 10, padding: { x: 5, y: 20 }, align: "start" },
  );
  assert.deepEqual(boxes, [
    { x: 5, y: 20, width: 50, height: 30 },
    { x: 5, y: 60, width: 100, height: 120 },
  ]);
});

test("fill items collapse to nothing rather than go negative when the line overflows", () => {
  const boxes = layoutRow({ width: 50, height: 20 }, [{ width: 80, height: 20 }, { width: "fill", height: "fill" }], { gap: 10 });
  assert.deepEqual(boxes, [
    { x: 0, y: 0, width: 80, height: 20 },
    { x: 90, y: 0, width: 0, height: 20 },
  ]);
});

test("inset", () => {
  assert.deepEqual(inset({ x: 10, y: 10, width: 100, height: 60 }, 10), { x: 20, y: 20, width: 80, height: 40 });
  assert.deepEqual(inset({ x: 0, y: 0, width: 10, height: 10 }, 20), { x: 20, y: 20, width: 0, height: 0 });
});

/* ------------------------------------------------------------------ cards */

// A measure that stands in for canvas text: 7 px a character and the line box of each role.
const measure = (text, role) => ({ width: text.length * 7, height: role === "title" ? 26 : 20 });
const METRICS = { measure, padding: 20, headerGap: 4, gap: 16, rowGap: 4, labelGap: 12, statsPadding: { x: 12, y: 8 }, divider: 2, reserve: 0 };
const PUMP = {
  title: "Pump station",
  subtitle: "Line A · intake",
  rows: [
    { label: "Pressure", value: "6.4 bar" },
    { label: "Flow", value: "112 L/min" },
    { label: "Temperature", value: "71 °C" },
  ],
};
const near = (actual, expected, tolerance = 1e-9) => assert.ok(Math.abs(actual - expected) <= tolerance, `${actual} is not within ${tolerance} of ${expected}`);

test("layoutCard stacks a title, a description, a divider and one block of rows at the card's kit sizes", () => {
  const layout = layoutCard(245, PUMP, METRICS);
  assert.deepEqual(layout.title, { x: 20, y: 20, width: 84, height: 26 });
  // 4px under the title (.gz-card header gap), as wide as the text
  assert.deepEqual(layout.subtitle, { x: 20, y: 50, width: 105, height: 20 });
  // 16px under the description, 2px thick, across the content (.gz-card gap, .gz-separator)
  assert.deepEqual(layout.divider, { x: 20, y: 86, width: 205, height: 2 });
  // 16px under the divider; 8px above and below the rows, 4px between them (.gz-iteminfo__stats)
  assert.deepEqual(layout.stats, { x: 20, y: 104, width: 205, height: 84 });
  assert.deepEqual(layout.rows, [
    { label: { x: 32, y: 112, width: 56, height: 20 }, value: { x: 164, y: 112, width: 49, height: 20 } },
    { label: { x: 32, y: 136, width: 28, height: 20 }, value: { x: 150, y: 136, width: 63, height: 20 } },
    { label: { x: 32, y: 160, width: 77, height: 20 }, value: { x: 178, y: 160, width: 35, height: 20 } },
  ]);
  assert.deepEqual(layout.content, { x: 20, y: 20, width: 205, height: 168 });
  // Every text keeps the width it measures to: nothing is squeezed, and each is told how far it may run.
  assert.deepEqual(layout.rooms, {
    title: 205,
    subtitle: 205,
    // from the label to a row's gap before its value: 213 - value - 12 - 32
    labels: [120, 106, 134],
  });
});

test("fitText keeps a line that fits and shrinks a long one in both directions alike", () => {
  assert.equal(fitText({ width: 60, height: 20 }, { width: 100, height: 40 }), 1, "text is never stretched");
  assert.equal(fitText({ width: 120, height: 20 }, { width: 100, height: 40 }), 100 / 120, "too wide: both sides take the same share");
  assert.equal(fitText({ width: 60, height: 30 }, { width: 100, height: 24 }), 0.8, "the tighter of the two limits wins");
  assert.equal(fitText({ width: 60, height: 20 }, { width: 0, height: 40 }), 0, "no room at all");
  assert.equal(fitText({ width: 0, height: 0 }, { width: 0, height: 0 }), 1, "nothing to fit");
});

test("layoutCard without rows has no divider, texts keep their natural width inside rooms that keep them apart, a close control reserves the corner", () => {
  assert.deepEqual(layoutCard(245, { title: "Silent", rows: [] }, METRICS).divider, null);
  assert.deepEqual(layoutCard(245, { title: "Silent", rows: [] }, METRICS).stats, null);
  assert.deepEqual(layoutCard(245, { title: "Silent", rows: [] }, METRICS).rooms.labels, []);

  const crowded = layoutCard(245, { title: "Silent", rows: [{ label: "A very long metric label indeed", value: "1" }] }, METRICS);
  // the label keeps its natural width; the room leaves the value its width and the row's gap before it
  assert.equal(crowded.rows[0].label.width, 31 * 7);
  assert.deepEqual(crowded.rooms.labels, [213 - 7 - 12 - 32]);
  assert.equal(crowded.rows[0].value.x, 213 - 7);
  // drawn inside that room it shrinks evenly and so ends before the value
  const share = fitText(crowded.rows[0].label, { width: crowded.rooms.labels[0], height: 20 });
  assert.equal(share, (213 - 7 - 12 - 32) / (31 * 7));
  assert.equal(share, (213 - 7 - 32) / (31 * 7) - 12 / (31 * 7));

  // An icon-sm control is 44 wide; set in the corner of the content it reaches from the title into the description.
  const long = "A title long enough to run under the close control";
  const closable = layoutCard(
    245,
    { title: long, subtitle: "And a description long enough to run under it too", rows: [] },
    { ...METRICS, reserve: 44 },
  );
  assert.equal(closable.title.width, long.length * 7, "the title keeps its natural width");
  // a header text may run up to a card gap short of the control
  assert.equal(closable.rooms.title, 205 - 44 - 16);
  assert.equal(closable.rooms.subtitle, 205 - 44 - 16);
  const short = layoutCard(245, { title: "Silent", subtitle: "Short", rows: [] }, { ...METRICS, reserve: 44 });
  assert.equal(short.subtitle.width, 5 * 7, "a short description keeps its own width");
  assert.equal(fitText(short.subtitle, { width: short.rooms.subtitle, height: 20 }), 1, "and is not scaled");
  assert.equal(fitText(closable.title, { width: closable.rooms.title, height: 26 }), (205 - 44 - 16) / (long.length * 7));
});

test("fitCard shrinks the content to the height left above a footer and leaves the width alone", () => {
  const layout = layoutCard(245, PUMP, METRICS);
  // the default 0.92 x 0.72 panel is 245 x 192 design px; a footer of a control-md row and a card gap is 64
  const fit = fitCard(layout, 192, 20, 64);
  near(fit.scale, 88 / 168);
  assert.equal(fit.top, 20);
  assert.equal(fit.settle, 0);
  assert.equal(fit.settleFrom, 86);

  assert.deepEqual(squashBox(layout.title, fit), { x: 20, y: 20, width: 84, height: 26 * (88 / 168) });
  const stats = squashBox(layout.stats, fit);
  assert.equal(stats.width, 205, "the block keeps the width of the face");
  near(stats.y, 20 + 84 * (88 / 168));
  // the block ends exactly where the footer begins: 192 - 20 - 64
  near(stats.y + stats.height, 108);
});

test("fitCard keeps kit sizes when the content fits and shares spare height above and below the rows", () => {
  const layout = layoutCard(245, PUMP, METRICS);
  const fit = fitCard(layout, 240, 20);
  assert.equal(fit.scale, 1);
  assert.equal(fit.settle, 16, "(240 - 40 - 168) / 2");
  assert.equal(squashBox(layout.title, fit).y, 20, "the header stays at the top");
  assert.equal(squashBox(layout.divider, fit).y, 86 + 16);
  assert.equal(squashBox(layout.stats, fit).y, 104 + 16);
  assert.equal(fitCard(layoutCard(245, { title: "Silent", rows: [] }, METRICS), 240, 20).settle, 0, "nothing to settle without rows");
});

test("fitCard gives a face too short for its padding and footer nothing rather than a negative scale", () => {
  const layout = layoutCard(245, PUMP, METRICS);
  assert.equal(fitCard(layout, 60, 20, 64).scale, 0);
});

test("scaleRows shrinks every row with the content but keeps the value at its distance from the right edge", () => {
  const layout = layoutCard(245, PUMP, METRICS);
  assert.deepEqual(scaleRows(layout, 1), [
    { label: { x: 12, y: 8, width: 56, height: 20 }, value: { x: 144, y: 8, width: 49, height: 20 } },
    { label: { x: 12, y: 32, width: 28, height: 20 }, value: { x: 130, y: 32, width: 63, height: 20 } },
    { label: { x: 12, y: 56, width: 77, height: 20 }, value: { x: 158, y: 56, width: 35, height: 20 } },
  ]);
  const half = scaleRows(layout, 0.5)[0];
  assert.deepEqual(half.label, { x: 6, y: 4, width: 28, height: 10 });
  assert.equal(half.value.x, 205 - 6 - 49 * 0.5);
  assert.equal(half.value.x + half.value.width, 199, "the value ends 6px (half of 12px) in from the 205px block");
  assert.deepEqual(scaleRows(layoutCard(245, { title: "Silent", rows: [] }, METRICS), 0.5), []);
});

/* ------------------------------------------------------------------ dials */

test("fitDialMarks keeps marks that clear their radius, shrinks a mark that would cross it, and separates neighbours", () => {
  const centre = { x: 50, y: 50 };
  assert.equal(fitDialMarks([{ at: { x: 50, y: 30 }, width: 20, height: 10 }], { centre, radius: 40 }), 1);
  // farthest corner: hypot(10s, 20 + 5s) must stay inside 25
  assert.equal(fitDialMarks([{ at: { x: 50, y: 30 }, width: 20, height: 10 }], { centre, radius: 25 }), 0.76);
  // a mark centred outside its radius has no clear size at all
  assert.equal(fitDialMarks([{ at: { x: 50, y: 20 }, width: 20, height: 10 }], { centre, radius: 25 }), 0.01);
  const neighbours = [
    { at: { x: 40, y: 50 }, width: 20, height: 10 },
    { at: { x: 60, y: 50 }, width: 20, height: 10 },
  ];
  assert.equal(fitDialMarks(neighbours, { centre, radius: 40 }), 1, "touching edges do not overlap");
  assert.equal(fitDialMarks(neighbours, { centre, radius: 40, margin: 2 }), 0.9);
  assert.equal(fitDialMarks([], { centre, radius: 40 }), 1);
});

test("fitDialRows keeps rows that fit, shrinks them to their radius, to the gap beside obstacles, and under them", () => {
  const centre = { x: 50, y: 50 };
  assert.equal(fitDialRows([{ width: 10, height: 10 }], { centre, radius: 80, top: 10, gap: 2, obstacles: [] }), 1);
  // farthest corner: hypot(40s, 10 + 10s) inside sqrt(1998.1): 0.99 fits, 1 does not
  assert.equal(fitDialRows([{ width: 80, height: 10 }], { centre, radius: Math.sqrt(1998.1), top: 10, gap: 2, obstacles: [] }), 0.99);

  // two marks 12px apart beside the first row: it may use the gap, the second row passes below the marks
  const beside = [
    { x: 36, y: 52, width: 8, height: 8 },
    { x: 56, y: 52, width: 8, height: 8 },
  ];
  assert.equal(fitDialRows([{ width: 20, height: 10 }, { width: 30, height: 8 }], { centre, radius: 80, top: 6, gap: 2, obstacles: beside }), 0.6);

  // taller marks: a wide second row cannot pass beside them at any useful size, so both rows go under them
  const tall = [
    { x: 36, y: 52, width: 8, height: 14 },
    { x: 56, y: 52, width: 8, height: 14 },
  ];
  // and the rim stops them at 0.90: the second row's corners reach hypot(20s, 6 + 20s) = 30 there, past 30.1 at 0.91
  assert.equal(fitDialRows([{ width: 8, height: 10 }, { width: 40, height: 8 }], { centre, radius: 30.1, top: 6, gap: 2, obstacles: tall }), 0.9);
  assert.equal(fitDialRows([], { centre, radius: 80, top: 6, gap: 2, obstacles: [] }), 1);
});

/* ------------------------------------------------------------------ the 2D rules the layouts mirror */

const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8");

test("the panel, label and button layouts stay in step with the 2D rules they take their sizes from", () => {
  const css = read("../src/styles/components.css");
  const expects = [
    // the card: its padding and the gap between the header, the separator and the rows
    ".gz-card {\n    display: flex;\n    flex-direction: column;\n    gap: var(--gz-space-4);\n    padding: var(--gz-space-5);",
    // the block of rows
    ".gz-iteminfo__stats { display: grid; gap: 4px; margin: 0; padding: var(--gz-space-2) var(--gz-space-3); border-radius: var(--gz-radius-md); background: var(--gz-surface-sunken); }",
    ".gz-iteminfo__stat { display: flex; justify-content: space-between; gap: var(--gz-space-3); }",
    // the header divider
    ".gz-separator[data-orientation=\"horizontal\"] { width: 100%; height: 2px; }",
    // the close control of a dialog and its icon-sm size
    ".gz-dialog__close { position: absolute; top: 10px; right: 10px; }",
    ".gz-button--icon.gz-button--sm { width: var(--gz-size-touch); min-height: var(--gz-size-touch); }",
    // the status pill a label mirrors: 4px by 12px inside, 8px between the lamp and its label, a 12px lamp
    ".gz-status--pill {\n    padding: 4px var(--gz-space-3);",
    "gap: var(--gz-space-2);\n    font-size: var(--gz-font-size-sm);\n    line-height: 1.25;",
    "width: 12px;\n    height: 12px;\n    flex-shrink: 0;\n    border: 2px solid var(--gz-outline);",
    // selection and keyboard focus: a 3px --gz-ring band, flush or 3px out
    ".gz-status[data-selected=\"true\"] { box-shadow: 0 0 0 3px var(--gz-ring); }",
    ".gz-button[data-force=\"focus\"] { outline: 3px solid var(--gz-ring); outline-offset: 3px; }",
    // the button: its gap, its padding and its pending ring
    "gap: var(--gz-space-2);\n    min-height: var(--gz-size-control-md);",
    "padding: 0 var(--gz-space-5);",
    ".gz-spinner { display: inline-block; flex-shrink: 0; width: 1.1em; height: 1.1em; border: 3px solid currentColor; border-right-color: transparent; border-radius: 50%; animation: gz-spin 0.8s linear infinite; }",
  ];
  for (const text of expects) assert.ok(css.includes(text), `components.css no longer contains: ${text}`);
  assert.ok(read("../src/components/ui/dialog.tsx").includes("<Button variant=\"outline\" size=\"icon-sm\" className=\"gz-dialog__close\""), "the dialog close is an outline icon-sm button");
  assert.ok(read("../src/components/ui/card.tsx").includes("gap-1"), "a card header sets its title 4px above its description");
});

test("a control in the corner of the header fits above the divider, with or without a description", () => {
  const rows = [{ label: "One", value: "1" }];
  // A lone title is 26px tall: too short for a 44px control, so the divider moves down to make room.
  const bare = layoutCard(245, { title: "Silent", rows }, METRICS);
  assert.equal(bare.divider.y, 46 + 16);
  const closable = layoutCard(245, { title: "Silent", rows }, { ...METRICS, reserve: 44 });
  assert.equal(closable.title.y, 20, "the title stays at the top");
  assert.equal(closable.divider.y, 20 + 44 + 16);
  assert.equal(closable.stats.y, 20 + 44 + 16 + 2 + 16);

  // With a description the header is already 50px tall, and the control (scaled with the content) is 44 x scale.
  const described = layoutCard(245, PUMP, { ...METRICS, reserve: 44 });
  assert.equal(described.divider.y, 86, "unchanged: the header is taller than the control");
  const fit = fitCard(described, 192, 20, 64);
  assert.ok((86 - 20) * fit.scale >= 44 * fit.scale, "the scaled control ends above the scaled divider");
});

/* ------------------------------------------------------------------ grids */

const box = (x, y, width, height) => ({ x, y, width, height });

test("a grid lays its cells out a row at a time: .gz-calendar__row is seven columns of 40px, 4px apart", () => {
  const cells = Array.from({ length: 31 }, () => ({}));
  const week = layoutGrid({ width: 304 }, Array.from({ length: 7 }, () => 40), cells.slice(0, 7), { gap: 4, rowHeight: 44 });
  assert.deepEqual(week.tracks, [40, 40, 40, 40, 40, 40, 40]);
  assert.deepEqual(week.cells.map((at) => at.x), [0, 44, 88, 132, 176, 220, 264], "a column starts one gap past the one before");
  assert.ok(week.cells.every((at) => at.y === 0 && at.height === 44), "one row of 44px cells");
  assert.deepEqual([week.rows, week.width, week.height], [1, 304, 44]);

  // The month: what does not fit in a row starts the next one.
  const month = layoutGrid({ width: 304 }, Array.from({ length: 7 }, () => 40), cells, { gap: 4, rowHeight: 44 });
  assert.deepEqual([month.rows, month.height], [5, 5 * 44 + 4 * 4], "31 days in five rows, 4px apart");
  assert.deepEqual(month.cells[7], box(0, 48, 40, 44), "the eighth day starts the second row");
  assert.deepEqual(month.cells[30], box(88, 4 * 48, 40, 44), "the last day is the third cell of the fifth row");

  // repeat(auto-fill, minmax(...)): as many columns as fit, and never none.
  assert.equal(autoFill(304, 40, 4), 7);
  assert.equal(autoFill(340, 40, 4), 7);
  assert.equal(autoFill(348, 40, 4), 8);
  assert.equal(autoFill(10, 40, 4), 1);
});

test("a column that shares what is left never goes under its minimum, and a column in px keeps it", () => {
  // .gz-character__attrs: repeat(auto-fill, minmax(118px, 1fr)) with 6px between, over 400px.
  const attrs = layoutGrid({ width: 400 }, Array.from({ length: autoFill(400, 118, 6) }, () => ({ min: 118, fr: 1 })), [{}, {}, {}, {}], { gap: 6 });
  const each = (400 - 2 * 6) / 3;
  assert.deepEqual(attrs.tracks, [each, each, each], "three columns of 400 less two gaps, shared alike");
  assert.deepEqual(attrs.cells.slice(0, 3).map((at) => at.x), [0, each + 6, 2 * (each + 6)]);
  assert.deepEqual(attrs.cells[3], box(0, 6, each, 0), "the fourth starts the second row, one gap below a row of nothing");
  // Not enough room: one fr is never smaller than a track's own minimum needs, so the grid stands past its frame.
  const tight = layoutGrid({ width: 300 }, [{ min: 118, fr: 1 }, { min: 118, fr: 2 }], [{}, {}], { gap: 6 });
  assert.deepEqual([tight.tracks, tight.width], [[118, 236], 360], "one fr of 118px: 118 and twice that, and the gap");
  const justUnder = layoutGrid({ width: 353 }, [{ min: 118, fr: 1 }, { min: 118, fr: 2 }], [{}, {}], { gap: 6 });
  assert.deepEqual(justUnder.tracks.map((t) => Math.round(t)), [118, 236], "a px short of fitting keeps the minimums too");
  // In proportion to the fr.
  const parts = layoutGrid({ width: 306 }, [{ min: 0, fr: 1 }, { min: 0, fr: 2 }], [{}, {}], { gap: 6 });
  assert.deepEqual(parts.tracks, [100, 200]);

  // .gz-alert: an icon as wide as it is, then the text in what is left; the description goes to the second column.
  const alert = layoutGrid({ width: 344 }, [36, { min: 0, fr: 1 }], [{}, {}, { column: 1 }], { gap: { x: 12, y: 2 } });
  assert.deepEqual(alert.tracks, [36, 296]);
  assert.deepEqual(alert.cells, [box(0, 0, 36, 0), box(48, 0, 296, 0), box(48, 2, 296, 0)], "the icon and the title share a row, the description the next");
  assert.deepEqual([alert.rows, alert.height], [2, 2], "rows with nothing measured in them are 0px, one gap apart");

  // A row is as tall as the tallest item it holds says it is.
  const stack = layoutGrid({ width: 200 }, [200], [{ height: 20 }, { height: 34 }, { height: 12 }], { gap: 4 });
  assert.deepEqual(stack.cells, [box(0, 0, 200, 20), box(0, 24, 200, 34), box(0, 62, 200, 12)]);
  assert.equal(stack.height, 74);
});

test("an item that takes the whole row does, wherever the ones before it ended, and one that keeps its size sits where place says", () => {
  // .gz-inventory__grid: slots in columns, and .gz-inventory__empty across all of them.
  const inventory = layoutGrid({ width: 200 }, [60, 60, 60], [{}, {}, { span: 3 }, {}], { gap: 8 });
  assert.deepEqual(inventory.cells.slice(0, 2), [box(0, 0, 60, 0), box(68, 0, 60, 0)]);
  assert.deepEqual(inventory.cells[2], box(0, 8, 196, 0), "two columns taken, so the empty note starts the next row, three columns and both gaps wide");
  assert.deepEqual(inventory.cells[3], box(0, 16, 60, 0), "and what comes after it goes on past it, as the 2D grid's cursor does");

  // place-items: center over cells of 44px, for a day button of 36px.
  const days = layoutGrid({ width: 132 }, [44, 44, 44], [{ width: 36, height: 36 }, {}], { rowHeight: 44, place: "center" });
  assert.deepEqual(days.cells[0], box(4, 4, 36, 36), "centred in its cell");
  assert.deepEqual(days.cells[1], box(44, 0, 44, 44), "an item with no size of its own is stretched to its cell");
  assert.deepEqual(layoutGrid({ width: 132 }, [44], [{ width: 36, height: 36 }], { rowHeight: 44, place: "end" }).cells[0], box(8, 8, 36, 36));
});

/* ------------------------------------------------------------------ images */

test("an image is fitted to its box the way object-fit fits it: cover crops, contain leaves room, fill stretches", () => {
  const portrait = { width: 600, height: 900 };
  const box = { width: 200, height: 200 };
  // cover: the image is as large as it takes to fill the box, so a square crops a portrait to its middle.
  const cover = fitImage(portrait, box, "cover");
  assert.deepEqual([cover.width, cover.height], [200, 300], "as wide as the box, and taller");
  assert.deepEqual([cover.x, cover.y], [0, -50], "centred: 50px stand out above and as many below");
  // contain: as large as it takes to show all of it, so a square leaves room beside a portrait.
  const shown = (600 / 900) * 200;
  const contain = fitImage(portrait, box, "contain");
  assert.deepEqual([contain.width, contain.height], [shown, 200]);
  assert.deepEqual([contain.x, contain.y], [(200 - shown) / 2, 0]);
  // A landscape image the other way round.
  const wide = fitImage({ width: 1600, height: 900 }, { width: 300, height: 100 }, "cover");
  assert.deepEqual([wide.x, wide.y, wide.width, wide.height], [0, -34.375, 300, 168.75]);
  // contain of the same: as tall as the box, with room either side.
  const across = (1600 / 900) * 100;
  assert.deepEqual(fitImage({ width: 1600, height: 900 }, { width: 300, height: 100 }, "contain"), { x: (300 - across) / 2, y: 0, width: across, height: 100 });
  // fill: the box itself, whatever the image.
  assert.deepEqual(fitImage(portrait, box, "fill"), { x: 0, y: 0, ...box });
  // An image whose size is not known yet is nothing to draw.
  assert.deepEqual(fitImage({ width: 0, height: 0 }, box), { x: 0, y: 0, ...box });
});

test("an image is filtered as its rule filters it: the rule's own words go to the canvas, over all the element draws", () => {
  const image = read("../src/spatial/image.tsx");
  // What the kit writes of a filter over an image: the locked art of a gallery card and of its stage is blacked
  // out, and the icon of a map chip that is off is grey. The words are the rule's; the component keeps none.
  for (const [selector, written] of [
    ['.gz-gallery__card[data-locked] .gz-gallery__art > *', "filter: brightness(0)"],
    [".gz-gallery__stage[data-locked] > *", "filter: brightness(0)"],
    ['.gz-map__chip[aria-pressed="false"] .gz-map__chip-icon', "filter: grayscale(1)"],
  ]) {
    plastic.declares(selector, written);
  }
  assert.ok(image.includes("if (filter) ctx.filter = filter;"), "SpatialImage hands a filter to the canvas as it is written");
  // Over the element's background and its image alike, as a filter lies over the whole element.
  const set = image.indexOf("if (filter) ctx.filter = filter;");
  assert.ok(set < image.indexOf("ctx.fillRect(") && set < image.indexOf("ctx.drawImage(image, at.x"), "the filter is set before anything is drawn");
  // And typed by nothing in the component: no filter of the kit is retyped there, outside the comment that shows one.
  const code = image.replace(/\/\*[^]*?\*\//g, "").replace(/\/\/.*$/gm, "");
  assert.ok(!/grayscale\(|saturate\(|brightness\(/.test(code), "SpatialImage writes no filter of its own");
});

test("an image draws at the order of the surface it lies on: above the face of a layer it is held in, as its paint and its text do", () => {
  // At a number of its own (2) it stood under the face of every layer, which draws at the layer's order (100 and
  // more): read in the scene, the art of a map's place loaded and whole, under the sheet that was to show it.
  const image = read("../src/spatial/image.tsx");
  const paint = read("../src/spatial/paint-plane.tsx");
  assert.ok(image.includes("const order = React.useContext(SpatialOrderContext);"), "SpatialImage reads the order of its surface");
  assert.ok(image.includes("renderOrder={renderOrder ?? order}>"), "and draws there unless told otherwise");
  assert.ok(paint.includes("const order = React.useContext(SpatialOrderContext);"), "as a paint plane does");
});
