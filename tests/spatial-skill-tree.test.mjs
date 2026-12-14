// The skill tree's state (src/spatial/skill-tree-state.ts) held against the rule that draws it (.gz-skill in components.css,
// glass.css) and the 2D component it copies (src/components/ui/skill-tree.tsx): the declarations of the stage, the nodes,
// the edges, the details and the zoom, the rank rules and the reachability (the 2D functions, word for word), the layout,
// the edges, the keys, and the pan and zoom arithmetic: the point under the pointer stays fixed, the pan never leaves the box.
// Run: node --import ./tests/resolve-ts.mjs --test tests/spatial-skill-tree.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { glass, plastic } from "./kit-css.mjs";
import {
  SKILL_TREE,
  SKILL_TREE_ZOOM_GLYPHS,
  SKILL_TREE_GLASS,
  SKILL_TREE_RULE,
  baseScale,
  canLearn,
  canPanAxes,
  canRefund,
  centreOf,
  clampAxis,
  clampPan,
  edgesOf,
  layoutBounds,
  maxRankOf,
  nodeInDirection,
  panBy,
  prerequisitesMet,
  rankCost,
  sizeFactor,
  spentPoints,
  statusOf,
  wheelFactor,
  zoomAbout,
} from "../src/spatial/skill-tree-state.ts";

const source = (path) => readFileSync(new URL(path, import.meta.url), "utf8");
const twoD = source("../src/components/ui/skill-tree.tsx");
const css = source("../src/styles/components.css");
const stateSource = source("../src/spatial/skill-tree-state.ts");

/** The body of an exported 2D or state function: from its opening brace to the closing brace at column 0. */
function bodyOf(text, name) {
  const start = text.indexOf(`export function ${name}(`);
  assert.ok(start >= 0, `${name} is not exported`);
  const open = text.indexOf("{", text.indexOf("):", start));
  const end = text.indexOf("\n}\n", open);
  return text.slice(open, end + 2);
}

test("the stage, the nodes, the edges and the details are drawn with the declarations of .gz-skill, as the stylesheet writes them", () => {
  plastic.declares(".gz-skill", ...SKILL_TREE_RULE.root);
  plastic.declares(".gz-skill__bar", ...SKILL_TREE_RULE.bar);
  plastic.declares(".gz-skill__points", ...SKILL_TREE_RULE.points);
  plastic.declares('.gz-skill__points[data-empty]', ...SKILL_TREE_RULE.pointsEmpty);
  plastic.declares(".gz-skill__points strong", ...SKILL_TREE_RULE.pointsValue);
  plastic.declares(".gz-skill__body", ...SKILL_TREE_RULE.body);
  plastic.declares('.gz-skill[data-layout="wide"] .gz-skill__body', ...SKILL_TREE_RULE.bodyWide);
  plastic.declares(".gz-skill__stage", ...SKILL_TREE_RULE.stage);
  plastic.declares('.gz-skill__viewport[data-pannable]', ...SKILL_TREE_RULE.viewportPannable);
  plastic.declares('.gz-skill__viewport[data-dragging]', ...SKILL_TREE_RULE.viewportDragging);
  plastic.declares(".gz-skill__empty", ...SKILL_TREE_RULE.empty);
  plastic.declares(".gz-skill__edge-walls line", ...SKILL_TREE_RULE.edgeWall);
  plastic.declares(".gz-skill__edge", ...SKILL_TREE_RULE.edge);
  plastic.declares('.gz-skill__edge[data-any]', ...SKILL_TREE_RULE.edgeAny);
  plastic.declares('.gz-skill__edge[data-on]', ...SKILL_TREE_RULE.edgeOn);
  plastic.declares(".gz-skill__node", ...SKILL_TREE_RULE.node);
  plastic.declares(".gz-skill__face", ...SKILL_TREE_RULE.face);
  plastic.declares('.gz-skill__node[data-kind="notable"] .gz-skill__face', ...SKILL_TREE_RULE.faceNotable);
  plastic.declares('.gz-skill__node[data-kind="keystone"] .gz-skill__face', ...SKILL_TREE_RULE.faceKeystone);
  plastic.declares(".gz-skill__icon", ...SKILL_TREE_RULE.icon);
  plastic.declares('.gz-skill__node[data-kind="keystone"] .gz-skill__icon', ...SKILL_TREE_RULE.iconKeystone);
  plastic.declares('.gz-skill__node[data-state="locked"] .gz-skill__icon', ...SKILL_TREE_RULE.lockedIcon);
  plastic.declares('.gz-skill__node[data-state="available"] .gz-skill__face', ...SKILL_TREE_RULE.available);
  plastic.declares('.gz-skill__node[data-state="available"][data-learnable] .gz-skill__face', ...SKILL_TREE_RULE.availableLearnable);
  plastic.declares('.gz-skill__node[data-state="learned"] .gz-skill__face', ...SKILL_TREE_RULE.learned);
  plastic.declares('.gz-skill__node[data-state="maxed"] .gz-skill__face', ...SKILL_TREE_RULE.maxed);
  plastic.declares('.gz-skill__node[data-selected] .gz-skill__face', ...SKILL_TREE_RULE.selected);
  plastic.declares(".gz-skill__badge", ...SKILL_TREE_RULE.badge);
  plastic.declares('.gz-skill__node[data-state="maxed"] .gz-skill__badge', ...SKILL_TREE_RULE.badgeMaxed);
  plastic.declares(".gz-skill__lock", ...SKILL_TREE_RULE.lock);
  plastic.declares(".gz-skill__name", ...SKILL_TREE_RULE.name);
  plastic.declares('.gz-skill__node[data-state="locked"] .gz-skill__name', ...SKILL_TREE_RULE.nameLocked);
  plastic.declares(".gz-skill__zoom", ...SKILL_TREE_RULE.zoom);
  plastic.declares(".gz-skill__zoom > button", ...SKILL_TREE_RULE.zoomButton);
  plastic.declares(".gz-skill__zoom > button:disabled", ...SKILL_TREE_RULE.zoomDisabled);
  plastic.declares(".gz-skill__panel", ...SKILL_TREE_RULE.panel);
  plastic.declares(".gz-skill__side", ...SKILL_TREE_RULE.side);
  plastic.declares('.gz-skill__side[data-empty]', ...SKILL_TREE_RULE.sideEmpty);
  plastic.declares(".gz-skill__sheet", ...SKILL_TREE_RULE.sheet);
  plastic.declares(".gz-skill__close", ...SKILL_TREE_RULE.close);
  plastic.declares(".gz-skill__sheet .gz-skill__close", ...SKILL_TREE_RULE.closeSheet);
  plastic.declares(".gz-skill__tile", ...SKILL_TREE_RULE.tile);
  plastic.declares(".gz-skill__pips i", ...SKILL_TREE_RULE.pip);
  plastic.declares('.gz-skill__pips i[data-on]', ...SKILL_TREE_RULE.pipOn);
  plastic.declares(".gz-skill__actions", ...SKILL_TREE_RULE.actions);
  plastic.declares(".gz-skill__actions .gz-button", ...SKILL_TREE_RULE.actionButton);
  plastic.declares(".gz-skill__hint", ...SKILL_TREE_RULE.hint);
  plastic.declares(".gz-skill__desc", ...SKILL_TREE_RULE.desc);
  plastic.declares(".gz-skill__effects > div", ...SKILL_TREE_RULE.effect);
  plastic.declares('.gz-skill__effects > div[data-next]', ...SKILL_TREE_RULE.effectNext);
  plastic.declares(".gz-skill .gz-skill__req", ...SKILL_TREE_RULE.req);
  plastic.declares('.gz-skill__req[data-met]', ...SKILL_TREE_RULE.reqMet);
  plastic.declares(".gz-skill__req-mark", ...SKILL_TREE_RULE.reqMark);
  plastic.declares('.gz-skill__req[data-met] .gz-skill__req-mark', ...SKILL_TREE_RULE.reqMarkMet);
});

test("under Liquid Glass the stage takes the glass rim and a softer edge", () => {
  glass.declares(".gz-skill__stage", ...SKILL_TREE_GLASS.stage);
});

test("the numbers are the rule's own, in design px", () => {
  assert.equal(SKILL_TREE.cell, 88);
  assert.equal(SKILL_TREE.minCell, 40);
  assert.equal(SKILL_TREE.height, 480);
  assert.equal(SKILL_TREE.wideAt, 720);
  assert.equal(SKILL_TREE.minFit, 0.8);
  assert.equal(SKILL_TREE.minZoom, 0.6);
  assert.equal(SKILL_TREE.maxZoom, 2.5);
  assert.equal(SKILL_TREE.edgePad, 24);
  assert.equal(SKILL_TREE.dragStart, 6);
  assert.equal(SKILL_TREE.zoomInStep, 1.25);
  assert.equal(SKILL_TREE.zoomOutStep, 0.8);
  assert.equal(SKILL_TREE.border, 3);
  assert.equal(SKILL_TREE.ledge, 3);
  assert.equal(SKILL_TREE.ring, 4);
  assert.equal(SKILL_TREE.notableRadius, 0.28);
  assert.equal(SKILL_TREE.keystoneInset, 0.1465);
  assert.equal(SKILL_TREE.keystoneRadius, 0.22);
  assert.equal(SKILL_TREE.icon, 0.64);
  assert.equal(SKILL_TREE.keystoneIcon, 0.78);
  assert.equal(SKILL_TREE.zoomButton, 40);
  assert.equal(SKILL_TREE.closeSize, 40);
  assert.equal(SKILL_TREE.panelPad, 16);
  assert.equal(SKILL_TREE.sideMin, 240);
  assert.equal(SKILL_TREE.sideMax, 300);
  assert.equal(SKILL_TREE.sheetMaxPx, 270);
  assert.equal(SKILL_TREE.tile, 52);
  assert.equal(SKILL_TREE.wallWidth, 11);
  assert.equal(SKILL_TREE.edgeWidth, 6);
  assert.equal(SKILL_TREE.anyEdgeWidth, 7);
});

test("the stylesheet holds the numbers the state keeps, in the same words", () => {
  assert.ok(css.includes(".gz-skill__node[data-kind=\"keystone\"] .gz-skill__face { inset: 14.65%; border-radius: 22%; rotate: 45deg; }"));
  assert.ok(css.includes(".gz-skill__node[data-kind=\"notable\"] .gz-skill__face { border-radius: 28%; }"));
  assert.ok(css.includes(".gz-skill__icon { display: grid; place-items: center; width: 64%; height: 64%;"));
  assert.ok(css.includes(".gz-skill__zoom > button { display: grid; place-items: center; width: 40px; height: 40px;"));
  assert.ok(css.includes("max-height: min(52%, 270px);"));
  assert.ok(css.includes(".gz-skill[data-layout=\"wide\"] .gz-skill__body { grid-template-columns: minmax(0, 1fr) minmax(240px, 300px); }"));
  assert.ok(css.includes(".gz-skill__edge-walls line { stroke: color-mix(in srgb, var(--gz-outline) 65%, transparent); stroke-width: 11;"));
  assert.ok(css.includes("stroke-width: 6; stroke-linecap: round; }"));
  assert.ok(css.includes(".gz-skill__edge[data-any] { stroke-dasharray: 1 12; stroke-width: 7; }"));
});

test("the rank rules are the 2D ones, word for word", () => {
  for (const name of ["maxRankOf", "rankCost", "prerequisitesMet", "canLearn", "canRefund", "spentPoints"]) {
    assert.equal(bodyOf(stateSource, name), bodyOf(twoD, name), `${name} is not the 2D one`);
  }
  // the two small helpers that are arrows in the 2D file
  const sizeLine = twoD.split("\n").find((line) => line.startsWith("const sizeFactor = "));
  assert.ok(stateSource.includes(sizeLine.replace("const sizeFactor = ", "export const sizeFactor = ")), "sizeFactor is not the 2D one");
  const clampLine = twoD.split("\n").find((line) => line.startsWith("const clampAxis = "));
  assert.ok(stateSource.includes(clampLine.replace("const clampAxis = ", "export const clampAxis = ").replaceAll("EDGE_PAD", "SKILL_TREE.edgePad")), "clampAxis is not the 2D one");
});

test("the wheel and the drag thresholds are the 2D ones", () => {
  assert.ok(twoD.includes("Math.exp(-dy * 0.002)"));
  assert.ok(twoD.includes("const dy = e.deltaMode === 1 ? e.deltaY * 16 : e.deltaY;"));
  assert.ok(twoD.includes("const DRAG_START = 6;"));
  assert.equal(wheelFactor(0, 0), 1);
  assert.ok(Math.abs(wheelFactor(100, 0) - Math.exp(-0.2)) < 1e-12);
  assert.ok(Math.abs(wheelFactor(1, 1) - Math.exp(-16 * 0.002)) < 1e-12);
});

const TREE = [
  { id: "a", x: 0, y: 0, maxRank: 2, cost: [1, 2] },
  { id: "b", x: 1, y: 0, requires: ["a"], cost: 3 },
  { id: "c", x: 2, y: 0, requires: ["b"], kind: "keystone" },
  { id: "d", x: 1, y: 1, requiresAny: ["a", "c"], kind: "notable", requiresLevel: 4 },
];

test("a node is learned in its ranks, its prerequisites and its level are what the rules say", () => {
  assert.equal(maxRankOf({}), 1);
  assert.equal(maxRankOf({ maxRank: 0 }), 1);
  assert.equal(rankCost({ cost: [1, 2] }, 5), 2);
  assert.equal(rankCost({}, 0), 1);
  assert.equal(prerequisitesMet(TREE[1], { a: 1 }), true);
  assert.equal(prerequisitesMet(TREE[1], {}), false);
  assert.equal(canLearn(TREE[1], {}, TREE).reason, "requires");
  assert.equal(canLearn(TREE[0], { a: 2 }, TREE).reason, "maxed");
  assert.equal(canLearn(TREE[0], {}, TREE, { points: 0 }).reason, "points");
  assert.equal(canLearn(TREE[3], { a: 1 }, TREE, { level: 3 }).reason, "level");
  assert.deepEqual(canLearn(TREE[3], { a: 1 }, TREE, { level: 4 }), { ok: true });
  assert.equal(spentPoints({ a: 2, b: 1 }, TREE), 1 + 2 + 3);
  // a last rank cannot be given back while a learned node needs it; a higher rank can
  assert.equal(canRefund(TREE[0], { a: 1, b: 1 }, TREE), false);
  assert.equal(canRefund(TREE[0], { a: 2, b: 1 }, TREE), true);
});

test("the status of a node: maxed, learned, available or locked", () => {
  assert.equal(statusOf(TREE[0], { a: 2 }), "maxed");
  assert.equal(statusOf(TREE[0], { a: 1 }), "learned");
  assert.equal(statusOf(TREE[1], { a: 1 }), "available");
  assert.equal(statusOf(TREE[1], {}), "locked");
  assert.equal(statusOf(TREE[3], { a: 1 }, 3), "locked");
});

test("the layout puts each node at its cell, and the edges run from a prerequisite to the node that needs it", () => {
  const b = layoutBounds(TREE, 88);
  assert.equal(b.cols, 3);
  assert.equal(b.rows, 2);
  assert.equal(b.width, 264);
  assert.equal(b.height, 176);
  assert.deepEqual(centreOf(TREE[0], b, 88), { x: 44, y: 44 });
  assert.deepEqual(centreOf(TREE[3], b, 88), { x: 132, y: 132 });
  const edges = edgesOf(TREE, { a: 1 });
  assert.equal(edges.length, 4);
  // lit edges last, so they sit on top
  assert.equal(edges[edges.length - 1].on, true);
  assert.equal(edges.find((e) => e.key === "a>b").on, true);
  assert.equal(edges.find((e) => e.key === "a>d").any, true);
  assert.equal(edges.find((e) => e.key === "b>c").on, false);
});

test("an arrow key goes to the nearest node along it, a sideways offset counted twice", () => {
  assert.equal(nodeInDirection(TREE, TREE[0], "ArrowRight").id, "b");
  assert.equal(nodeInDirection(TREE, TREE[1], "ArrowRight").id, "c");
  assert.equal(nodeInDirection(TREE, TREE[2], "ArrowDown").id, "d");
  assert.equal(nodeInDirection(TREE, TREE[2], "ArrowRight"), null);
  assert.equal(nodeInDirection(TREE, TREE[2], "Enter"), null);
});

test("the base scale fits the box, and never below MIN_FIT when it can be panned", () => {
  assert.equal(baseScale(0, 264, true), 1);
  assert.equal(baseScale(1000, 264, true), 1);
  assert.equal(baseScale(200, 264, true), 0.8);
  assert.ok(Math.abs(baseScale(240, 264, true) - 240 / 264) < 1e-12);
  assert.ok(Math.abs(baseScale(200, 264, false, 480, 176) - 200 / 264) < 1e-12);
});

test("panning moves the view by the drag, and the axis that fits stays where it is", () => {
  assert.deepEqual(panBy({ x: 10, y: -4 }, 5, 7), { x: 15, y: 3 });
  const bounds = { treeWidth: 400, treeHeight: 300, boxWidth: 200, boxHeight: 150, scale: 1 };
  assert.deepEqual(canPanAxes(bounds), { x: true, y: true });
  assert.deepEqual(canPanAxes({ ...bounds, treeWidth: 150 }), { x: false, y: true });
});

test("the pan never leaves the box: an axis that fits is centred, the rest is held EDGE_PAD in from each edge", () => {
  // content 400 in a view of 200: the pan may run from view - content - 24 to 24
  assert.equal(clampAxis(1000, 400, 200), 24);
  assert.equal(clampAxis(-1000, 400, 200), -400 + 200 - 24);
  assert.equal(clampAxis(10, 400, 200), 10);
  // content inside the view is centred
  assert.equal(clampAxis(999, 100, 200), 50);
  const bounds = { treeWidth: 400, treeHeight: 300, boxWidth: 200, boxHeight: 150, scale: 1 };
  const p = clampPan({ x: -5000, y: 5000 }, bounds);
  assert.equal(p.x, 200 - 400 - 24);
  assert.equal(p.y, 24);
  // whatever the pan asked, the tree stays reachable: its far corner is never closer than the padding
  for (const x of [-9000, -300, 0, 300, 9000]) {
    const c = clampPan({ x, y: 0 }, bounds);
    assert.ok(c.x <= 24 && c.x >= 200 - 400 - 24, `pan ${x} clamped to ${c.x} is outside the box`);
  }
});

test("zooming about a point leaves that point of the tree where it was", () => {
  const view = { pan: { x: 30, y: -20 }, zoom: 1 };
  const base = 0.8;
  const point = { x: 120, y: 90 };
  const before = { x: (point.x - view.pan.x) / (base * view.zoom), y: (point.y - view.pan.y) / (base * view.zoom) };
  const next = zoomAbout(view, base, point, 1.25);
  assert.equal(next.zoom, 1.25);
  const after = { x: (point.x - next.pan.x) / next.scale, y: (point.y - next.pan.y) / next.scale };
  assert.ok(Math.abs(before.x - after.x) < 1e-9 && Math.abs(before.y - after.y) < 1e-9, "the point under the pointer moved on the tree");
});

test("the zoom is held between MIN_ZOOM and MAX_ZOOM, and a zoom at a limit does nothing", () => {
  const far = zoomAbout({ pan: { x: 0, y: 0 }, zoom: 2.4 }, 1, { x: 0, y: 0 }, 10);
  assert.equal(far.zoom, 2.5);
  const at = zoomAbout({ pan: { x: 0, y: 0 }, zoom: 2.5 }, 1, { x: 0, y: 0 }, 2);
  assert.deepEqual(at, { zoom: 2.5, pan: { x: 0, y: 0 }, scale: 2.5 });
  const near = zoomAbout({ pan: { x: 0, y: 0 }, zoom: 0.6 }, 1, { x: 0, y: 0 }, 0.1);
  assert.equal(near.zoom, 0.6);
  assert.equal(SKILL_TREE.minZoom, 0.6);
  assert.equal(SKILL_TREE.maxZoom, 2.5);
});

test("the node's label on the mirror is the 2D aria-label, and its ring is the rule's own", () => {
  assert.ok(twoD.includes('`${nm}, rank ${st.rank} of ${st.maxRank}, ${statusWord(st.status).toLowerCase()}`'));
  assert.ok(stateSource.includes("export function nodeLabel("));
  assert.ok(css.includes("box-shadow: 0 3px 0 var(--gz-outline), 0 0 0 4px color-mix(in srgb, var(--sk) 38%, transparent); }"));
  assert.equal(SKILL_TREE.ring, 4);
});

test("the component names each node on the mirror as the 2D node is, holds navigation while the stage is dragged, and writes no colour literal", () => {
  const component = source("../src/spatial/components/spatial-skill-tree.tsx");
  assert.ok(component.includes("nodeLabel(name, rank, max, status, statusWordOf(labels, status))"), "a node is not named as the 2D aria-label");
  assert.ok(component.includes('role: "button"'), "a node is not a button on the mirror");
  assert.ok(component.includes("holdNavigation?.(id)") && component.includes("releaseNavigation?.(d.id)"), "a drag does not hold the camera");
  assert.ok(component.includes("<SpatialWindow"), "the stage is not clipped by a window");
  assert.ok(component.includes("onWheel"), "the wheel does not zoom the stage");
  assert.ok(component.includes("zoomAbout(") && component.includes("clampPan("), "the pan and zoom are not the state module's");
  assert.equal(/#[0-9a-fA-F]{3,8}\b|rgba?\(/.test(component), false, "the component writes a colour literal");
});

test("the zoom keys draw the 2D glyphs, the node art is centred on its face, and the branch icon is drawn in the legend", () => {
  const twoD = source("../src/components/ui/skill-tree.tsx");
  const component = source("../src/spatial/components/spatial-skill-tree.tsx");
  // The same Goozz Icons as the 2D keys, at the same stroke, plain.
  assert.ok(twoD.includes("const ZOOM_ICONS = { in: Plus, out: Minus, fit: Scan }"), "the 2D keys draw plus, minus and scan");
  assert.ok(component.includes("const ZOOM_ICONS = { plus: Plus, minus: Minus, scan: Scan }"), "the zoom keys draw the 2D icons");
  assert.ok(twoD.includes("strokeWidth={3} tint={false}") && component.includes("strokeWidth={3} tint={false}"), "both draw them at stroke 3, plain");
  assert.equal(SKILL_TREE_ZOOM_GLYPHS.in, "plus", "Zoom in is a plus");
  assert.equal(component.includes("at={{ x: 0, y: 0 }}"), false, "a glyph is placed at the face's corner, not its middle");
  assert.ok(twoD.includes("n.icon != null ? <GameIcon icon={n.icon}"), "the 2D tile draws the node's icon");
  assert.ok(component.includes("const centreOfFace = { x: inner / 2, y: inner / 2 };"), "the art is centred on the face");
  assert.ok(component.includes("lift={NAME_LIFT} box={{ x: at.x - labelW / 2"), "a name is not lifted over the lines that run through it");
  assert.ok(component.includes("branches?.[k]?.icon"), "the legend does not draw the branch's icon");
  assert.ok(twoD.includes("{b.icon}"), "the 2D legend draws the branch's icon (the test's reference)");
  assert.ok(component.includes("<ZoomControls") && !component.includes("label={labels.zoomIn} variant=\"outline\""), "the zoom keys are icons, not captioned buttons");
});

test("negative: a zoom key with no glyph of its own is not a 2D key", () => {
  assert.equal(SKILL_TREE_ZOOM_GLYPHS.fit, "scan");
  assert.notEqual(SKILL_TREE_ZOOM_GLYPHS.in, SKILL_TREE_ZOOM_GLYPHS.out);
});

