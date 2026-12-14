// The kit's map board (game-map-state.ts, game-map-paint.ts, map-path.ts) held against the rule that draws it
// (.gz-map and everything under it, in components.css and glass.css) and the 2D component that fills it
// (src/components/ui/game-map.tsx): the board's numbers, the colours of the regions, the routes and the fog, the
// names and their halo, the cloud tile the fog fills itself with, and what the painter paints with all of it.
// Run: pnpm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { cssColor, cssColorString, cssOuterShadows, cssTextStroke } from "../src/spatial/css.ts";
import { glass, kitPlays, plastic, theme } from "./kit-css.mjs";
import { colorWithAlpha, spatialPoseAt } from "../src/spatial/material.ts";
import { paintCloseDisc, paintCluster, paintFlag, paintLabel, paintMapBoard, paintPanelIcon, paintPin, paintPlayerArrow, paintRing } from "../src/spatial/game-map-paint.ts";
import { pinLabelBox } from "../src/spatial/game-map-paint.ts";
import { fogTilesOver, mapCentroid, mapPolygonBox, mapRegionAt, MAP_FOG_TILE, MAP_SHAPES } from "../src/spatial/map-path.ts";
import { ICON_DATA } from "../packages/goozz-ui-icons/src/data/index.ts";
import { MAP_ANIMATION, MAP_BOARD, MAP_LAYERS, MAP_LOOK, MAP_MARK, MAP_PANEL, MARK_ANIMATION, PANEL_LOOK, mapClusterHalo, mapLabelColour, mapLabelLineHeight, mapSheetHeight, mapLook, mapPathLook, mapRead, mapRegionLook, mapRegionNames, mapMarkerIcon, mapMarkerLayout, mapPanelDivider, visibleMarkers } from "../src/spatial/game-map-state.ts";
import { SPATIAL_DEFAULT_PALETTE as palette, SPATIAL_TOKEN_DEFAULTS as tokens } from "../src/spatial/tokens.ts";
import { LAYER_RULE } from "../src/spatial/layer-rule.ts";
import { mirrorMarks } from "../src/spatial/mirror-state.ts";

// The canvas reads a path's `d` itself; under node there is no Path2D, so one is stood in that keeps the string.
globalThis.Path2D ??= class {
  constructor(d) { this.d = d; }
};

const source = (path) => readFileSync(new URL(path, import.meta.url), "utf8");
const map = source("../src/components/ui/game-map.tsx");

/** A canvas context that records every call made on it and every property put on it. */
function recorder() {
  const calls = [];
  const ctx = new Proxy(
    {},
    {
      get: (_, key) => (...args) => {
        calls.push([key, ...args]);
        return key === "createLinearGradient" || key === "createRadialGradient" ? { addColorStop: (at, color) => calls.push(["stop", at, color]) } : undefined;
      },
      has: () => true,
      set: (_, key, value) => {
        calls.push([`= ${String(key)}`, value]);
        return true;
      },
    },
  );
  return { ctx, calls };
}

/** The board the painter is exercised with: one region, one solid route, one dashed one, one fog, two names. */
const board = (over = {}) => ({
  box: { x: 6, y: 6, w: 600, h: 400 },
  radius: 26,
  water: "#8cc6dc",
  background: null,
  unit: 2,
  regions: [{ points: [[0, 0], [200, 0], [200, 100]], fill: "rgba(233, 162, 59, 0.1)", stroke: "rgba(233, 162, 59, 0.55)" }],
  paths: [
    { points: [[0, 200], [100, 200]], colour: "#f0a95e", width: 4, dashed: false },
    { points: [[0, 300], [100, 300]], colour: "#6fb0d6", width: 4, dashed: true },
  ],
  fog: [{ points: [[300, 0], [500, 0], [500, 100], [300, 100]] }],
  fogColour: "#c7cdd4",
  pathShadow: { x: 0, y: 1.5, blur: 0, spread: 0, color: palette.outline, alpha: 1 },
  fogStroke: "#f7f4ec",
  fogShadow: { x: 0, y: 3, blur: 0, spread: 0, color: palette.outline, alpha: 0.35 },
  names: [
    { id: "village", at: [100, 50], text: "Village", fog: false },
    { id: "grove", at: [400, 50], text: "???", fog: true },
  ],
  name: {
    size: 17,
    weight: tokens.font.weightRegular,
    lineHeight: tokens.font.lineHeight,
    family: tokens.font.family,
    colour: "rgba(58, 44, 36, 0.78)",
    stroke: { width: 4, color: "#f7f4ec" },
    shadows: [{ x: 0, y: 1, blur: 0, spread: 0, color: "#f7f4ec", alpha: 1 }],
    spacing: 0.06,
  },
  fogName: { colour: "#7c6f66", borderColour: palette.outline, background: "#f7f4ec", glassBackground: "rgba(247, 244, 236, 0.8)", borderWidth: 2, padX: 12, padY: 1 },
  sheen: null,
  ...over,
});

test("the board is the block its rule draws, in plastic and under Liquid Glass", () => {
  plastic.declares(
    ".gz-map",
    "border: 3px solid var(--gz-outline)",
    "border-radius: var(--gz-radius-lg)",
    "background: var(--gz-map-water)",
    "box-shadow: 0 5px 0 var(--gz-outline), 0 12px 18px -8px var(--gz-contact)",
    "font-family: var(--gz-font-family)",
    "min-height: 260px",
  );
  // The water and its companions are the rule's own custom properties, kept word for word.
  for (const [name, kept] of [
    ["--gz-map-water", MAP_LOOK.water],
    ["--gz-map-fog", MAP_LOOK.fog],
    ["--gz-map-cloud", MAP_LOOK.cloud],
    ["--gz-map-halo", MAP_LOOK.halo],
  ]) {
    assert.equal(plastic.declaration(".gz-map", name), kept, `${name} is kept as its rule writes it`);
  }
  assert.deepEqual([MAP_BOARD.border, MAP_BOARD.depth], [3, 5], "3px of outline, standing 5px off it");
  // The soft shadow after the solid drop is the cast a raised block makes in depth; the foundation's own.
  glass.declares(
    ".gz-map",
    "border-color: color-mix(in srgb, var(--gz-outline) 30%, transparent)",
    "box-shadow: var(--gz-glass-rim), 0 18px 36px -16px rgb(0 0 0 / 0.3)",
  );
  assert.equal(glass.declaration(".gz-map", "border-color"), MAP_LOOK.glassBorder, "the glass border is kept as glass.css writes it");
});

test("the regions, the routes and the fog are drawn as their rules draw them", () => {
  plastic.declares(
    ".gz-map__region",
    "fill: color-mix(in srgb, var(--rc) 10%, transparent)",
    "stroke: color-mix(in srgb, var(--rc) 55%, transparent)",
    "stroke-width: 2px",
    "stroke-dasharray: 8 8",
    "vector-effect: non-scaling-stroke",
  );
  plastic.declares(
    ".gz-map__path",
    "stroke: var(--pc)",
    "stroke-width: var(--pw)",
    "stroke-linecap: round",
    "stroke-linejoin: round",
    "vector-effect: non-scaling-stroke",
    "filter: drop-shadow(0 1.5px 0 var(--gz-outline))",
  );
  plastic.declares(
    ".gz-map__path[data-dashed]",
    "stroke-dasharray: 2 12",
    "stroke-width: calc(var(--pw) + 2px)",
    "animation: gz-map-march 1.2s linear infinite",
  );
  plastic.declares(
    ".gz-map__fog",
    "stroke: var(--gz-map-cloud)",
    "stroke-width: 6px",
    "vector-effect: non-scaling-stroke",
    "filter: drop-shadow(0 3px 0 color-mix(in srgb, var(--gz-outline) 35%, transparent))",
  );
  assert.equal(plastic.declaration(".gz-map__path", "filter"), `drop-shadow(${MAP_LOOK.pathShadow})`, "the route's shadow is kept as its rule writes it");
  assert.equal(plastic.declaration(".gz-map__fog", "filter"), `drop-shadow(${MAP_LOOK.fogShadow})`, "and the fog's is");
  assert.equal(plastic.declaration(".gz-map__path", "stroke"), MAP_LOOK.pathStroke);
  assert.deepEqual([MAP_BOARD.regionStrokeWidth, [...MAP_BOARD.regionDash], MAP_BOARD.pathWidth, [...MAP_BOARD.pathDash], MAP_BOARD.pathDashWidth, MAP_BOARD.fogStrokeWidth], [2, [8, 8], 4, [2, 12], 2, 6]);
  // A route without a width of its own is 4 screen px wide, as the 2D component fills --pw.
  assert.ok(map.includes("width?: number;") && map.includes("p.width ?? 4"), "the 2D component defaults a route to 4px");
});

test("a region name is the haloed letters its rule sets, and an undiscovered one the locked pill", () => {
  plastic.declares(
    ".gz-map__region-name",
    "color: color-mix(in srgb, var(--gz-text) 78%, transparent)",
    "font-size: 17px",
    "letter-spacing: 0.06em",
    "-webkit-text-stroke: 4px var(--gz-map-halo)",
    "text-shadow: 0 1px 0 var(--gz-map-halo)",
  );
  plastic.declares(
    ".gz-map__region-name[data-fog]",
    "padding: 1px 12px",
    "border: 2px dashed var(--gz-outline)",
    "border-radius: 99px",
    "background: var(--gz-map-cloud)",
    "color: var(--gz-text-muted)",
    "-webkit-text-stroke: 0",
    "letter-spacing: 0.02em",
  );
  glass.declares(
    ".gz-map__region-name[data-fog]",
    "border-color: color-mix(in srgb, var(--gz-outline) 40%, transparent)",
    "background: var(--gz-glass-sheen), color-mix(in srgb, var(--gz-map-cloud) 80%, transparent)",
  );
  assert.deepEqual([MAP_BOARD.nameSize, MAP_BOARD.nameSpacing, MAP_BOARD.fogNameSpacing, MAP_BOARD.fogNamePadX, MAP_BOARD.fogNamePadY, MAP_BOARD.fogNameBorder, MAP_BOARD.fogNameRadius], [17, 0.06, 0.02, 12, 1, 2, 99]);

  // The halo reads whole through the board's own reading: 4px of the mix --gz-map-halo stands for.
  const own = mapRead(theme);
  const halo = cssColorString(cssColor("color-mix(in srgb, var(--gz-surface-top) 92%, #fff)", theme));
  assert.deepEqual(cssTextStroke(MAP_LOOK.nameStroke, own), { width: 4, color: halo }, "the stroke is 4px of the halo");
  const look = mapLook(theme);
  assert.deepEqual(look.nameStroke, { width: 4, color: halo });
  assert.deepEqual(look.nameShadow, [{ x: 0, y: 1, blur: 0, spread: 0, color: halo, alpha: 1 }]);
  assert.equal(plastic.declaration(".gz-map__region-name", "color"), MAP_LOOK.name);
});

test("the fog fills itself with the tile of clouds the 2D component draws", () => {
  // The <pattern> of game-map.tsx, read from its own text.
  const at = map.indexOf('<pattern id={fogId}');
  const end = map.indexOf("</pattern>", at);
  const block = map.slice(at, end);
  const size = block.match(/width="(\d+)" height="(\d+)"/);
  const clouds = [...block.matchAll(/<circle cx="([\d.]+)" cy="([\d.]+)" r="([\d.]+)" \/>/g)].map((circle) => [Number(circle[1]), Number(circle[2]), Number(circle[3])]);
  assert.deepEqual([Number(size[1]), Number(size[2])], [MAP_FOG_TILE.width, MAP_FOG_TILE.height], "the tile is 120 × 90 map units");
  assert.deepEqual(clouds, MAP_FOG_TILE.clouds.map((cloud) => [...cloud]), "the six clouds, where the pattern puts them");
  // The colours: fog under clouds of cloud.
  assert.equal(plastic.declaration(".gz-map", "--gz-map-fog"), MAP_LOOK.fog);
  assert.equal(plastic.declaration(".gz-map__fog", "stroke"), "var(--gz-map-cloud)");
});

test("the reads of the path data are the reads the 2D component makes", () => {
  // The centroid, as the 2D component's own is: the average of the points.
  assert.ok(map.includes("return [pts.reduce((s, p) => s + p[0], 0) / n, pts.reduce((s, p) => s + p[1], 0) / n];"), "the 2D centroid is the average of the points");
  assert.deepEqual(mapCentroid([[10, 20], [30, 40]]), [20, 30]);
  assert.deepEqual(mapCentroid([]), [0, 0], "the average of nothing stands at the origin, as dividing by zero points does there");
  assert.deepEqual(mapPolygonBox([[5, 30], [60, 10], [40, 70]]), { x0: 5, y0: 10, x1: 60, y1: 70 });
  // The tiles of fog that cover a box, from the map's origin, as an SVG pattern lays them.
  assert.deepEqual(fogTilesOver({ x0: 0, y0: 0, x1: 239, y1: 89 }), [{ x: 0, y: 0 }, { x: 120, y: 0 }]);
  assert.deepEqual(fogTilesOver({ x0: -10, y0: 80, x1: 5, y1: 95 }), [{ x: -120, y: 0 }, { x: 0, y: 0 }, { x: -120, y: 90 }, { x: 0, y: 90 }]);
});

test("the board's look resolves through the theme, or names what it cannot read", () => {
  const look = mapLook(theme);
  assert.equal(look.water, "#8cc6dc", "the water is the rule's own");
  // The mixes come out as the theme's own reading of them: 70% of the sunken surface toward the fog blue.
  assert.equal(look.fog, cssColorString(cssColor("color-mix(in srgb, var(--gz-surface-sunken) 70%, #9fb3c8)", theme)));
  assert.equal(look.cloud, cssColorString(cssColor("color-mix(in srgb, #fff 88%, var(--gz-surface))", theme)));
  assert.equal(look.fogStroke, cssColorString(cssColor("var(--gz-map-cloud)", mapRead(theme))), "the fog's stroke is the clouds, through --gz-map-cloud");
  // The route's shadow is the rule's drop-shadow, read as the offset copy it is: 1.5px of outline straight down.
  assert.deepEqual(look.pathShadow, { x: 0, y: 1.5, blur: 0, spread: 0, color: palette.outline.toLowerCase(), alpha: 1 });
  const fogShadow = look.fogShadow;
  assert.deepEqual([fogShadow.x, fogShadow.y, fogShadow.blur, fogShadow.spread, fogShadow.alpha], [0, 3, 0, 0, 0.35]);
  // A shadow's colour is carried whole (the alpha beside it): 35% of the outline is its own alpha.
  assert.equal(fogShadow.color, palette.outline.toLowerCase());
  // What the reading cannot answer for is named, never guessed.
  assert.throws(() => mapLook(() => undefined), /cannot be read/);

  // --rc and --pc: a region or a route of its own colour, or the fallback the rule names.
  const region = mapRegionLook(theme, "#e9a23b");
  const withRegion = (read, colour) => (name) => (name === "--rc" ? colour : read(name));
  assert.equal(region.fill, cssColorString(cssColor(MAP_LOOK.regionFill, withRegion(theme, "#e9a23b"))));
  assert.equal(region.stroke, cssColorString(cssColor(MAP_LOOK.regionStroke, withRegion(theme, "#e9a23b"))));
  const fallback = mapRegionLook(theme, undefined);
  assert.equal(fallback.fill, cssColorString(cssColor(MAP_LOOK.regionFill, withRegion(theme, "var(--gz-primary)"))), "a region without a colour is the primary at its shares");
  const pathOf = (colour) => mapPathLook(theme, colour);
  const withPath = (read, colour) => (name) => (name === "--pc" ? colour : read(name));
  assert.equal(pathOf("#6fb0d6"), cssColorString(cssColor("var(--pc)", withPath(theme, "#6fb0d6"))));
  assert.equal(pathOf(undefined), cssColorString(cssColor("var(--pc)", withPath(theme, "var(--gz-reward)"))), "a route without a colour is the reward");
  assert.equal(pathOf(undefined), palette.reward.toLowerCase(), "and the reward is the palette's own");
});

test("a name shows while the box it would take is free, and an undiscovered one always shows", () => {
  // The layout of useLayout: a name's box is its measured width + 12, 26 tall, centred on its place.
  assert.ok(map.includes("const w = textWidth(text, REGION_PX, family) + 12, h = 26;"), "the 2D layout takes a box of the measured width + 12, 26 tall");
  const measure = (text) => text.length * 10;
  const regions = [
    { id: "a", name: "Village", points: [[0, 0]], labelAt: [100, 100] },
    { id: "b", name: "Market", points: [[90, 95]] },
    { id: "c", name: "Paddies", points: [[400, 400]], labelAt: [400, 400] },
    { id: "d", name: "Grove", points: [[100, 100]], discovered: false },
  ];
  // Unit 1: "Village" takes 82 × 26 about (100, 100); "Market"'s centroid (90, 95) sits inside it, so it hides;
  // "Paddies" is free; the locked pill of "Grove" shows whatever it touches.
  const shown = mapRegionNames(regions, 1, measure, "???");
  assert.deepEqual(
    shown.map((name) => name.id),
    ["a", "c", "d"],
  );
  assert.deepEqual(shown.find((name) => name.id === "d"), { id: "d", at: [100, 100], text: "???", fog: true }, "the locked pill is named with lockedName and marked for the fog");
  assert.deepEqual(shown.find((name) => name.id === "a").at, [100, 100], "labelAt stands where the region puts it");
  // At two design px to a unit the boxes cover half the map: "Market" still hides inside "Village", "Paddies"
  // at (400, 400) is still free, and a lifted region — moved to room of its own — is named with its own name again.
  const wide = mapRegionNames(regions.map((r) => (r.id === "d" ? { ...r, discovered: true, labelAt: [400, 200] } : r)), 2, measure, "???");
  assert.deepEqual(
    wide.map((name) => name.id),
    ["a", "c", "d"],
  );
  assert.deepEqual(wide.find((name) => name.id === "d").text, "Grove", "a discovered region is named with its own name");
  // The room already promised to the pins keeps a name out, as the 2D taken boxes do.
  const busy = mapRegionNames(regions.slice(2), 1, measure, "???", [{ x0: 390, y0: 390, x1: 410, y1: 410 }]);
  assert.deepEqual(
    busy.map((name) => name.id),
    ["d"],
  );
  // At two design px to a unit the boxes are in board px, as the pins' boxes are (mapMarkerLayout): "Village"
  // at (100, 100) takes 164 x 26 about (200, 200), and a pin's box over that place keeps its name out.
  const busyBoard = mapRegionNames([{ id: "a", name: "Village", points: [[0, 0]], labelAt: [100, 100] }], 2, measure, "???", [{ x0: 190, y0: 190, x1: 210, y1: 210 }]);
  assert.deepEqual(busyBoard, [], "a name gives way to a pin whose box, in board px, touches the one it would take");
  const clearBoard = mapRegionNames([{ id: "a", name: "Village", points: [[0, 0]], labelAt: [100, 100] }], 2, measure, "???", [{ x0: 90, y0: 90, x1: 110, y1: 110 }]);
  assert.deepEqual(clearBoard.map((name) => name.id), ["a"], "and a box the place would only touch in map units keeps nothing out");
  // The touch test is the 2D component's own: a box that ends where the next begins is no hit.
  const edge = mapRegionNames([{ id: "far", name: "Far", points: [[0, 0]], labelAt: [100, 100] }], 1, measure, "???", [{ x0: 59, y0: 113, x1: 141, y1: 139 }]);
  assert.deepEqual(edge.map((name) => name.id), ["far"], "edges touching are no hit");
});

test("the painter paints the rule: the water, the regions, the routes with their shadows", () => {
  const { ctx, calls } = recorder();
  paintMapBoard(ctx, 2, board());
  // Clipped to the inner box first (the 2D viewport's overflow: hidden), then the water over all of it.
  assert.deepEqual(calls[0], ["save"]);
  assert.ok(calls.slice(0, 10).some(([call]) => call === "clip"), "the board is clipped to its inner box");
  assert.deepEqual(calls.find(([call]) => call === "fillRect"), ["fillRect", 6, 6, 600, 400], "the water fills the inner box");
  assert.deepEqual(calls.find(([call]) => call === "= fillStyle"), ["= fillStyle", "#8cc6dc"]);

  // .gz-map__region: the fill, then the 2px dashed stroke of 8 and 8, at 2 canvas px to a design px.
  const fills = calls.map(([call, ...rest], i) => [i, call, rest]).filter(([, call]) => call === "fill");
  const strokes = calls.map(([call, ...rest], i) => [i, call, rest]).filter(([, call]) => call === "stroke");
  assert.ok(calls.some(([call, value]) => call === "= fillStyle" && value === "rgba(233, 162, 59, 0.1)"), "the region takes its fill");
  assert.ok(calls.some(([call, value]) => call === "= strokeStyle" && value === "rgba(233, 162, 59, 0.55)"), "and its stroke");
  assert.deepEqual(calls.find(([call]) => call === "= lineWidth"), ["= lineWidth", 4], "2px at 2 canvas px to one");
  assert.ok(calls.some(([call, value]) => call === "setLineDash" && String(value) === String([16, 16])), "the outline is dashed 8 and 8");
  assert.ok(calls.some(([call, value]) => call === "setLineDash" && String(value) === String([])), "and the dash is taken back off");

  // .gz-map__path: each route throws its 1.5px shadow first, then draws itself; the dashed one 2px wider.
  const translates = calls.filter(([call]) => call === "translate").map(([_, x, y]) => [x, y]);
  assert.ok(translates.some(([x, y]) => x === 0 && y === 3), "the shadow of a route is the route 1.5px down (3 canvas px)");
  assert.ok(calls.some(([call, value]) => call === "= lineWidth" && value === 8), "a solid route is 4px wide");
  assert.ok(calls.some(([call, value]) => call === "= lineWidth" && value === 12), "the dashed route is 6px (4 + 2)");
  assert.ok(calls.some(([call, value]) => call === "setLineDash" && String(value) === String([4, 24])), "dashed 2 and 12");
  assert.ok(calls.some(([call, value]) => call === "= strokeStyle" && value === "#f0a95e"), "the solid route takes --pc");
});

test("the fog is the tile of clouds over the fog colour, clipped tile by tile, with the stroke round it", () => {
  const { ctx, calls } = recorder();
  paintMapBoard(ctx, 2, board());
  // The fog's shadow is the whole polygon (filled and stroked) 3px down.
  assert.ok(calls.some(([call, value]) => call === "= fillStyle" && value === colorWithAlpha(palette.outline, 0.35)), "the fog throws its shadow first");
  assert.ok(calls.some(([call, value]) => call === "= fillStyle" && value === "#c7cdd4"), "the clouds sit on the fog colour");
  // The fog colour itself, then the clouds of the tiles that cover the polygon, each tile clipped as an SVG
  // pattern clips it: a 200 × 100 polygon at unit 2 covers tiles of 240 × 180 canvas px from (0, 0).
  const clips = calls.filter(([call, ...rest]) => call === "rect").map(([_, x, y, w, h]) => [x, y, w, h]);
  assert.ok(clips.some(([x, y, w, h]) => w === 240 && h === 180), "one tile of the fog is 240 × 180 canvas px");
  assert.ok(clips.length >= 2, `the tiles that cover the polygon are laid (${clips.length})`);
  const arcs = calls.filter(([call, ...rest]) => call === "arc").map(([_, x, y, r]) => [x, y, r]);
  assert.ok(arcs.some(([x, y, r]) => r === 48), "a cloud of 24 units is 48 canvas px round");
  assert.ok(arcs.length >= 12, `every cloud of every tile is laid (${arcs.length})`);
  // The stroke round the fog: 6px of the clouds.
  assert.ok(calls.some(([call, value]) => call === "= lineWidth" && value === 12), "the fog's stroke is 6px wide");
});

test("the names are the haloed letters and the locked pill their rules set", () => {
  const { ctx, calls } = recorder();
  paintMapBoard(ctx, 2, board());
  // The haloed name: stroked under the letters at half its width showing, 4px wide in the halo.
  assert.ok(calls.some(([call, value]) => call === "= strokeStyle" && value === "#f7f4ec"), "the halo stroke takes the halo");
  assert.ok(calls.some(([call, value]) => call === "= lineWidth" && value === 8), "the stroke is 4px wide at 2 canvas px to one");
  assert.ok(calls.some(([call, value]) => call === "= fillStyle" && value === "rgba(58, 44, 36, 0.78)"), "the letters take the rule's colour");
  assert.ok(calls.some(([call, value]) => call === "= letterSpacing" && value === "2.04px"), "0.06em of 17px at 2 canvas px to one");
  assert.ok(calls.some(([call]) => call === "strokeText"), "the stroke is laid under the letters, as paint-order: stroke fill draws it");
  // The locked pill: the clouds in a dashed pill, and the muted letters over them.
  assert.ok(calls.some(([call, value]) => call === "= fillStyle" && value === "#f7f4ec"), "the pill takes the clouds");
  assert.ok(calls.some(([call, value]) => call === "setLineDash" && String(value) === String([12, 12])), "its border is dashed, three times the 2px border each way");
  assert.ok(calls.some(([call, value]) => call === "= strokeStyle" && value === palette.outline), "in the outline");
  assert.ok(calls.some(([call, value]) => call === "= fillStyle" && value === "#7c6f66"), "the locked letters are the muted ink");
});

test("under Liquid Glass the locked pill takes the 80% clouds and the sheen, and no halo stroke", () => {
  const { ctx, calls } = recorder();
  paintMapBoard(ctx, 2, board({ sheen: { alpha: 0.28, fade: 0.25 }, fogName: { colour: "#7c6f66", borderColour: "rgba(90, 58, 40, 0.4)", background: "#f7f4ec", glassBackground: "rgba(247, 244, 236, 0.8)", borderWidth: 2, padX: 12, padY: 1 } }));
  assert.ok(calls.some(([call, value]) => call === "= fillStyle" && value === "rgba(247, 244, 236, 0.8)"), "the pill is the clouds at 80%");
  assert.ok(calls.some(([call, value]) => call === "= strokeStyle" && value === "rgba(90, 58, 40, 0.4)"), "its border is 40% of the outline");
  // The sheen: the gradient glass.css builds of the two tokens, over the pill.
  const gradients = calls.filter(([call]) => call === "createLinearGradient");
  assert.equal(gradients.length, 1, "one sheen gradient");
  const stops = calls.filter(([call]) => call === "stop").map(([, at, color]) => [at, color]);
  assert.deepEqual(stops, [[0, "rgba(255, 255, 255, 0.28)"], [0.25, "rgba(255, 255, 255, 0)"]]);
  assert.ok(calls.some(([call, x0, y0, x1, y1]) => call === "createLinearGradient" && x0 === x1 && y1 > y0), "the sheen runs down the pill (180deg)");
  // The haloed name itself is the same under glass: glass.css names nothing of it.
  assert.ok(calls.some(([call, value]) => call === "= lineWidth" && value === 8), "the halo is 4px wide in glass too");
});

test("the march of a dashed route is named: a stroke's dash offset, which no pose of the kit carries", () => {
  // The rule's own animation, read the way a component would read it.
  const march = kitPlays(MAP_ANIMATION.march);
  assert.deepEqual(march.unsupported, ["stroke-dashoffset: -28"], "what the pose cannot carry is named, never dropped in silence");
  assert.equal(march.durationMs, 1200);
  // The dashed route draws its dashes where the rule starts them; nothing in the board asks for an animation.
  const spatial = source("../src/spatial/components/spatial-game-map.tsx");
  assert.ok(!/\buseKitAnimation\(|\bkitAnimation\(/.test(spatial), "the board reads no shorthand but the state module's");
});

test("the board is a page of the Game kit, assembled from the rule tables and the painter", () => {
  const spatial = source("../src/spatial/components/spatial-game-map.tsx");
  // The block is the surface's, the shapes the painter's: the component assembles and decides no look of its own.
  assert.ok(spatial.includes("<SpatialSurface"), "the board is a SpatialSurface of the foundation");
  assert.ok(spatial.includes("paintMapBoard(ctx, k, {"), "the shapes are painted by the board painter");
  assert.ok(spatial.includes("mapRegionNames(regions ?? [], unit, measure, lockedName, layout.taken)"), "the names are laid out by the state module, after the pins have taken their room");
  assert.ok(spatial.includes("useSpatialImage(background ?? \"\")"), "the background art is the image the foundation loads");
  // The page says where the board stands among the pages of the docs, as the 2D one does in the World section.
  const entry = source("../src/docs/entries/spatial-game-map.ts");
  assert.ok(entry.includes('section: "Game kit"'), "the map board is a Game kit page");
  assert.ok(entry.includes("gz-map-march"), "the page names the march the poses cannot carry");
});

/* ------------------------------------------------- what stands on the board */

test("a pin, its label and its alert are drawn as their rules draw them", () => {
  plastic.declares(
    ".gz-map__marker",
    "width: 30px",
    "height: 38px",
    "transform: scale(calc(var(--ps, 1) / var(--z))) rotate(var(--cr, 0deg)) translate(-50%, -100%)",
  );
  plastic.declares(
    ".gz-map__pin",
    "left: 1px",
    "top: 1px",
    "width: 28px",
    "height: 28px",
    "border: 2.5px solid var(--gz-outline)",
    "border-radius: 50% 50% 50% 4px",
    "rotate: -45deg",
    "transform-origin: 50% 50%",
    "background: radial-gradient(circle at 35% 30%, #fff8 0 16%, transparent 44%), var(--kc)",
    "box-shadow: -1.5px 2.5px 0 var(--gz-outline)",
    "transition: scale var(--gz-motion-base) var(--gz-motion-ease-bounce), translate var(--gz-motion-base) var(--gz-motion-ease-bounce)",
  );
  plastic.declares(".gz-map__pin-icon", "inset: 3px", "rotate: 45deg");
  plastic.declares(
    ".gz-map__alert",
    "right: -5px",
    "top: -5px",
    "width: 12px",
    "height: 12px",
    "border: 2px solid var(--gz-outline)",
    "border-radius: 50%",
    "background: var(--gz-danger)",
    "rotate: 45deg",
  );
  plastic.declares(".gz-map__marker:hover .gz-map__pin", "translate: 0 -3px");
  plastic.declares(".gz-map__marker:focus-visible .gz-map__pin", "translate: 0 -3px");
  plastic.declares(
    ".gz-map__marker[data-selected] .gz-map__pin",
    "scale: 1.35",
    "translate: 0 -6px",
    "box-shadow: -1.5px 2.5px 0 var(--gz-outline), 0 0 0 3px var(--gz-reward)",
  );
  plastic.declares(".gz-map__marker:focus-visible .gz-map__pin", "outline: 3px solid var(--gz-ring)", "outline-offset: 2px");
  assert.deepEqual(
    [MAP_MARK.marker.width, MAP_MARK.marker.height, MAP_MARK.marker.pin, MAP_MARK.marker.inset, MAP_MARK.marker.border, MAP_MARK.marker.radius, MAP_MARK.marker.tip, MAP_MARK.marker.iconInset],
    [30, 38, 28, 1, 2.5, 14, 4, 3],
  );
  assert.deepEqual([[...MAP_MARK.marker.shadow], MAP_MARK.marker.hoverLift, MAP_MARK.marker.selectScale, MAP_MARK.marker.selectLift, MAP_MARK.marker.selectRing, MAP_MARK.marker.focusRing, MAP_MARK.marker.focusOffset], [[-1.5, 2.5], 3, 1.35, 6, 3, 3, 2]);
  assert.deepEqual([[...MAP_MARK.marker.alertAt], MAP_MARK.marker.alert, MAP_MARK.marker.alertBorder], [[-5, -5], 12, 2]);
  // The lift and the scale move on the rule's own transition: base, on ease-bounce.
  assert.deepEqual([tokens.motion.base, tokens.motion.easeBounce], [220, [0.34, 1.56, 0.64, 1]]);
});

test("a label stands beside its pin as its rule writes it, and rises in its pill on hover", () => {
  plastic.declares(
    ".gz-map__label",
    "top: 6px",
    "padding: 0 3px",
    "font-size: 13.5px",
    "line-height: 20px",
    "color: color-mix(in srgb, var(--kc) 30%, var(--gz-text))",
    "-webkit-text-stroke: 3.5px var(--gz-map-halo)",
  );
  plastic.declares(".gz-map__label[data-side=\"right\"]", "left: calc(100% - 2px)");
  plastic.declares(".gz-map__label[data-side=\"left\"]", "right: calc(100% - 2px)");
  plastic.declares(
    ".gz-map__marker:hover .gz-map__label[data-hidden]",
    "padding: 0 8px",
    "border: 2px solid var(--gz-outline)",
    "border-radius: 99px",
    "background: var(--gz-surface-top)",
    "-webkit-text-stroke: 0",
    "box-shadow: 0 2px 0 var(--gz-outline)",
  );
  plastic.declares(".gz-map__marker:focus-visible .gz-map__label[data-hidden]", "padding: 0 8px");
  plastic.declares(".gz-map__marker[data-selected] .gz-map__label", "top: 0", "font-size: 15px");
  assert.deepEqual([MAP_MARK.label.size, MAP_MARK.label.lineHeight, MAP_MARK.label.padX, MAP_MARK.label.top, MAP_MARK.label.selectedSize, MAP_MARK.label.selectedTop, MAP_MARK.label.boxPadX, MAP_MARK.label.boxHeight, MAP_MARK.label.overlap, MAP_MARK.label.hoverPadX, MAP_MARK.label.hoverBorder], [13.5, 20, 3, 6, 15, 0, 6, 20, 2, 8, 2]);
  // The colour of a label is the marker's colour pulling the text 30% of the way, read of --kc.
  const withKc = (read, colour) => (name) => (name === "--kc" ? colour : read(name));
  assert.equal(mapLabelColour(theme, "#e9a23b"), cssColorString(cssColor(MAP_LOOK.labelColour, withKc(theme, "#e9a23b"))));
  // The label's halo is 3.5px of the map's own halo.
  const halo = cssColorString(cssColor("color-mix(in srgb, var(--gz-surface-top) 92%, #fff)", theme));
  assert.deepEqual(mapLook(theme).labelStroke, { width: 3.5, color: halo });
});

test("a pin label's letters are painted inside its own box, at both its sizes, plain and in its pill", () => {
  // The rule sets the label's line in px (line-height: 20px), and the kit's text painter reads a ratio of the size.
  // Handed the 20, it drew every label 270px down, past its own canvas: read from the canvas calls in the scene,
  // "Lantern festival" at y 657 on a canvas 192 tall, and no label showed on the board.
  const stroke = mapLook(theme).labelStroke;
  for (const size of [MAP_MARK.label.size, MAP_MARK.label.selectedSize]) {
    const style = { size, weight: tokens.font.weightRegular, lineHeight: mapLabelLineHeight(size), family: tokens.font.family };
    assert.equal(style.lineHeight * size, MAP_MARK.label.lineHeight, "the line is the rule's 20px whatever the size");
    for (const pill of [false, true]) {
      const room = pill ? MAP_MARK.label.hoverPadX + MAP_MARK.label.hoverBorder : stroke.width / 2 + 1;
      const info = pinLabelBox("Lantern festival", style, pill, pill ? null : stroke, MAP_MARK.label.hoverPadX, MAP_MARK.label.hoverBorder);
      assert.equal(info.height, MAP_MARK.label.lineHeight + 2 * room, "the box is the line and what is drawn round it");
      const painted = recorder();
      const k = 4;
      paintLabel(painted.ctx, {
        box: info.block,
        colour: "#71442d",
        stroke: pill ? null : stroke,
        size,
        weight: style.weight,
        lineHeight: style.lineHeight,
        family: style.family,
        pill: pill ? { background: "#fffaf1", border: "#5a3a28", shadow: { x: 0, y: 2, blur: 0, spread: 0, color: "#5a3a28", alpha: 1 }, padX: MAP_MARK.label.hoverPadX, borderWidth: MAP_MARK.label.hoverBorder } : null,
        scale: k,
      });
      const letters = painted.calls.filter(([call]) => call === "fillText" || call === "strokeText");
      assert.ok(letters.length > 0, `${size}px, ${pill ? "pill" : "plain"}: letters are drawn`);
      for (const [, text, x, y] of letters) {
        assert.ok(y - (MAP_MARK.label.lineHeight * k) / 2 >= 0 && y + (MAP_MARK.label.lineHeight * k) / 2 <= info.height * k + 1e-6, `${size}px, ${pill ? "pill" : "plain"}: "${text}" at y ${y} is inside a canvas ${info.height * k} tall`);
        assert.ok(x >= 0 && x + info.block.width * k <= info.width * k + 1e-6, `${size}px, ${pill ? "pill" : "plain"}: "${text}" ends inside a canvas ${info.width * k} wide`);
      }
    }
  }
});

test("the marks draw over one another as the rule's z-index orders them: a chosen pin and its label over the player and every other pin", () => {
  // .gz-map__marker, .gz-map__cluster, .gz-map__waypoint: one rule, at 1, for the three.
  plastic.declares(".gz-map__cluster", "z-index: 1");
  plastic.declares(".gz-map__marker:hover", "z-index: 4");
  plastic.declares(".gz-map__marker[data-selected]", "z-index: 5");
  plastic.declares(".gz-map__player", "z-index: 2");
  plastic.declares(".gz-map__waypoint", "z-index: 3");
  assert.deepEqual(MAP_LAYERS, { marker: 1, player: 2, waypoint: 3, hovered: 4, selected: 5 });
  const spatial = source("../src/spatial/components/spatial-game-map.tsx");
  // Each a step above the board's face. At one step for every mark, a neighbour the label ran under won by depth,
  // and the player's disc covered the chosen pin.
  assert.ok(
    spatial.includes('const drawOrder = order + 1 + (selected ? MAP_LAYERS.selected : state.phase === "hovered" ? MAP_LAYERS.hovered : MAP_LAYERS.marker);'),
    "a pin's step is its rule's z-index",
  );
  assert.ok(spatial.includes("paint={paint} z={SPATIAL_PLANE_GAP} renderOrder={drawOrder} />"), "the pin is painted at it");
  assert.ok(spatial.includes('<SpatialIcon icon={icon} size={size} at={{ x: 0, y: 0 }} lift={2} renderOrder={drawOrder} />'), "and so is its icon");
  assert.ok(spatial.includes("read={read} drawOrder={drawOrder + LABEL_ORDER} covers={covers} />") && spatial.includes("const LABEL_ORDER = 0.5;"), "its label half a step higher: over the pin it is lifted with, as a DOM draws it");
  assert.ok(spatial.includes("const playerOrder = order + 1 + MAP_LAYERS.player;") && (spatial.match(/renderOrder=\{playerOrder\}/g) ?? []).length === 3, "the player's disc, its icon and its ring at the player's");
  assert.ok(spatial.includes("renderOrder={order + 1 + MAP_LAYERS.waypoint}"), "the flag of a waypoint at its own");
  // A bubble stands where its pins gathered. Its paint unplaced in the group, it drew at the centre of the board,
  // wherever its pins were (read in the scene: at (0, 0) of the board, its box 0.2 m away).
  assert.ok(
    spatial.includes(
      "<group position={frame.place({ x: cluster.x * unit - width / 2, y: cluster.y * unit - mark.side / 2, width, height: mark.side })}>\n        <SpatialPaint size={{ width: width + 2 * margin, height: mark.side + 2 * margin }} paint={paint}",
    ),
    "the bubble's paint is placed at the box of the 2D button",
  );
});

test("a pin's icon stands at the pin's centre, in the pin group's own frame", () => {
  const spatial = source("../src/spatial/components/spatial-game-map.tsx");
  // .gz-map__pin-icon: inset 3px, rotate 45deg — the icon turned upright inside the pin that turned -45deg.
  assert.ok(spatial.includes("size={mark.pin - 2 * mark.iconInset}"), "the icon keeps the rule's inset of the 28px pin");
  // The icon mounts in the group the board already placed at the pin's centre, so its frame is design px about
  // that origin, as the player's icon takes the turned player group's own frame. Offsetting about
  // frame.place(centre) as well paid the group's place twice and threw the icon to the face's top-left corner.
  assert.ok(!spatial.includes("offsetFrame("), "no icon's frame is offset about a place its group already stands at");
  assert.ok(spatial.includes("const about = localFrame(frame, { x: 0, y: 0 });"), "the pin's icon takes the pin group's own frame, as the player's icon does");
});

test("a pin and the sheet's chip draw the kind's icon where the marker has none", () => {
  // The 2D component draws m.icon ?? kind?.icon on the pin, in the search results and on the panel head.
  assert.ok(map.includes("icon={m.icon ?? kind?.icon}"), "the 2D pin takes the kind's icon where the marker has none");
  assert.ok(map.includes('icon={selected.icon ?? kindOf(selected)?.icon}'), "the 2D panel head does the same");
  // The kinds are the colour and the icon of each: a pin of a kind that brings an icon draws it where its
  // marker brings none, and the marker's own wins where it brings one.
  const own = { own: true };
  const lantern = { lantern: true };
  const kinds = { quest: { icon: lantern } };
  assert.equal(mapMarkerIcon({ icon: own, kind: "quest" }, kinds), own, "the marker's own icon wins");
  assert.equal(mapMarkerIcon({ kind: "quest" }, kinds), lantern, "the kind's icon stands in where the marker brings none");
  assert.equal(mapMarkerIcon({ kind: "nope" }, kinds), undefined, "no kind of that name draws nothing, as the 2D component's undefined does");
  assert.equal(mapMarkerIcon({}, undefined), undefined);
  // The board draws it: the pin and the sheet take the resolved icon, and only a node (an image URL is a
  // string, which no WebGL face rasterises and the notes carry as missing).
  const spatial = source("../src/spatial/components/spatial-game-map.tsx");
  assert.ok(spatial.includes("icon={mapMarkerIcon(marker, kinds)}"), "the pin takes the resolved icon");
  assert.ok(spatial.includes("icon={mapMarkerIcon(selected, kinds)}"), "the sheet's chip takes the resolved icon");
  assert.ok(spatial.includes("{icon != null && typeof icon !== \"string\" && <PinIcon"), "a pin draws the icon only where it is a node");
});

test("a cluster is the pill of --kc its rule draws, with the count set in it", () => {
  plastic.declares(
    ".gz-map__cluster",
    "min-width: 34px",
    "height: 34px",
    "padding: 0 8px",
    "border: 2.5px solid var(--gz-outline)",
    "border-radius: 99px",
    "background: var(--kc)",
    "color: var(--gz-text)",
    "box-shadow: 0 2.5px 0 var(--gz-outline), 0 0 0 4px color-mix(in srgb, var(--kc) 35%, transparent)",
    "font-size: 15px",
    "font-variant-numeric: tabular-nums",
  );
  plastic.declares(".gz-map__cluster .gz-map__alert", "rotate: 0deg", "right: -3px", "top: -3px");
  assert.deepEqual([MAP_MARK.cluster.side, MAP_MARK.cluster.padX, MAP_MARK.cluster.border, MAP_MARK.cluster.halo, MAP_MARK.cluster.haloAlpha, MAP_MARK.cluster.text, [...MAP_MARK.cluster.shadow], [...MAP_MARK.cluster.alertAt], MAP_MARK.cluster.taken, MAP_MARK.cluster.distance], [34, 8, 2.5, 4, 0.35, 15, [0, 2.5], [-3, -3], 22, 34]);
  // The halo is the rule's own mix of --kc, read per cluster.
  const withKc = (read, colour) => (name) => (name === "--kc" ? colour : read(name));
  assert.equal(mapClusterHalo(theme, "#7fc4e0"), cssColorString(cssColor(MAP_LOOK.clusterHalo, withKc(theme, "#7fc4e0"))));
  assert.equal(mapClusterHalo(theme, "var(--gz-surface-top)"), cssColorString(cssColor(MAP_LOOK.clusterHalo, withKc(theme, "var(--gz-surface-top)"))), "a mixed bubble takes the surface top, through --kc");
});

test("the player and the waypoint are the shapes the 2D component draws itself, as their rules write them", () => {
  plastic.declares(
    ".gz-map__player",
    "width: 34px",
    "height: 34px",
    "transform-origin: 0 0",
    "transform: scale(calc(var(--ps, 1) / var(--z))) rotate(var(--heading)) translate(-50%, -50%)",
  );
  plastic.declares(".gz-map__player > svg", "filter: drop-shadow(0 2px 0 rgb(0 0 0 / 0.25))");
  plastic.declares(".gz-map__player-icon", "filter: drop-shadow(0 2px 0 rgb(0 0 0 / 0.25))");
  plastic.declares(".gz-map__player-icon", "border: 3px solid var(--gz-outline)", "border-radius: 50%", "background: var(--gz-reward)");
  plastic.declares(".gz-map__player-icon > *", "width: 76%", "height: 76%");
  plastic.declares(".gz-map__player-ring", "inset: -10px", "border: 3px solid var(--gz-reward)", "border-radius: 50%", "opacity: 0", "animation: gz-map-ping 2s ease-out infinite");
  plastic.declares(".gz-map__waypoint", "width: 32px", "height: 40px", "transform: scale(calc(var(--ps, 1) / var(--z))) rotate(var(--cr, 0deg)) translate(-25%, -96%)");
  plastic.declares(".gz-map__waypoint > svg", "filter: drop-shadow(0 2px 0 rgb(0 0 0 / 0.2))");
  assert.deepEqual([MAP_MARK.player.side, MAP_MARK.player.iconBorder, MAP_MARK.player.iconFill, MAP_MARK.player.ring, MAP_MARK.player.ringBorder], [34, 3, 0.76, 10, 3]);
  assert.deepEqual([MAP_MARK.waypoint.width, MAP_MARK.waypoint.height, MAP_MARK.waypoint.anchorX, MAP_MARK.waypoint.anchorY], [32, 40, -0.25, -0.96]);
  // The arrow and the flag: Goozz Icons in the line hand, as the 2D component draws them, line and tint from the
  // icons' own data, framed as its <svg> frames them.
  assert.ok(map.includes('<NavigationVertical size={34} strokeWidth={2.4} color="var(--gz-outline)" colors={{ secondary: "var(--gz-reward)" }} />'), "PlayerArrow is NavigationVertical, an outline line over --gz-reward");
  assert.ok(map.includes('const FLAG_FRAME = "0.5 -0.6 18 22.5";') && map.includes('viewBox={FLAG_FRAME}') && map.includes('colors={{ accent: "var(--gz-danger)" }}'), "Flag is the Flag icon in its frame, an outline line over --gz-danger");
  for (const [mark, icon] of [[MAP_SHAPES.playerArrow, "navigation-vertical"], [MAP_SHAPES.flag, "flag"]]) {
    assert.equal(mark.icon.icon, icon);
    assert.deepEqual(mark.icon.line.map((l) => l.path), ICON_DATA[icon].line.map((l) => l.d), `${icon}: the line, from the icons' data`);
    assert.deepEqual(mark.icon.tint.map((t) => [t.role, t.path]), ICON_DATA[icon].tint.map((t) => [t.role, t.d]), `${icon}: the tint, from the icons' data`);
  }
  assert.deepEqual([[...MAP_SHAPES.playerArrow.frame], MAP_SHAPES.playerArrow.width], [[0, 0, 24, 24], 2.4]);
  assert.deepEqual([[...MAP_SHAPES.flag.frame], MAP_SHAPES.flag.width], [[0.5, -0.6, 18, 22.5], 2]);
  // The flag's frame keeps the old marker's anchor: the foot of the pole (5, 21) near 25% across and 96% down.
  const [fx, fy, fw, fh] = MAP_SHAPES.flag.frame;
  assert.ok(Math.abs((5 - fx) / fw - 0.25) < 0.01 && Math.abs((21 - fy) / fh - 0.96) < 0.01, "the pole's foot is the anchor of .gz-map__waypoint");
  assert.equal(fw / fh, 32 / 40, "the frame has the 32 x 40 box's shape");
  // The colours of both, as the rules name them.
  const look = mapLook(theme);
  assert.deepEqual([look.playerFill, look.playerStroke, look.flagFill, look.flagStroke], [cssColorString(cssColor("var(--gz-reward)", theme)), cssColorString(cssColor("var(--gz-outline)", theme)), cssColorString(cssColor("var(--gz-danger)", theme)), palette.outline.toLowerCase()]);
  assert.deepEqual([look.playerShadow, look.flagShadow], ["rgba(0, 0, 0, 0.25)", "rgba(0, 0, 0, 0.2)"]);
});

test("the pin's catchlight is the rule's own radial, read whole", () => {
  const catchlight = mapLook(theme).pinCatchlight;
  assert.deepEqual(catchlight.at, [0.35, 0.3], "circle at 35% 30%");
  assert.deepEqual(
    catchlight.stops.map((stop) => [stop.at, stop.colour]),
    [[0, "rgba(255, 255, 255, 0.533)"], [0.16, "rgba(255, 255, 255, 0.533)"], [0.44, "rgba(0, 0, 0, 0)"]],
    "#fff8 is white at a half and a bit, to 16%, out by 44%",
  );
});

test("the region that contains a point is the 2D component's own read", () => {
  assert.ok(map.includes("if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;"), "the ray of regionAt, as the 2D component casts it");
  const regions = [
    { points: [[0, 0], [100, 0], [100, 100], [0, 100]] },
    { points: [[50, 50], [150, 50], [150, 150], [50, 150]] },
  ];
  assert.equal(mapRegionAt(regions, 20, 20), regions[0]);
  assert.equal(mapRegionAt(regions, 120, 120), regions[1]);
  assert.equal(mapRegionAt(regions, 80, 80), regions[1], "the last one wins where they overlap");
  assert.equal(mapRegionAt(regions, 200, 200), undefined, "nothing contains a point outside them all");
  assert.equal(mapRegionAt(undefined, 1, 1), undefined);
});

test("a pin under the clouds shows nothing, and one hidden or of a hidden kind does not either", () => {
  assert.ok(map.includes("!(fogged.length && regionAt(fogged, m.x, m.y))"), "the 2D component hides what the clouds stand over");
  const regions = [
    { id: "open", name: "Open", points: [[0, 0], [100, 0], [100, 100], [0, 100]] },
    { id: "fogged", name: "Fogged", points: [[100, 0], [200, 0], [200, 100], [100, 100]], discovered: false },
  ];
  const markers = [
    { id: "a", x: 50, y: 50, label: "A" },
    { id: "b", x: 150, y: 50, label: "B" },
    { id: "c", x: 120, y: 20, label: "C", hidden: true },
    { id: "d", x: 50, y: 20, label: "D", kind: "shop" },
  ];
  const shown = visibleMarkers(markers, regions, new Set(["shop"]));
  assert.deepEqual(
    shown.map((marker) => marker.id),
    ["a"],
    "B stands under clouds, C is hidden, D is of a hidden kind",
  );
  // With the clouds lifted, B stands out again.
  const open = visibleMarkers(markers, regions.map((r) => (r.id === "fogged" ? { ...r, discovered: true } : r)));
  assert.deepEqual(
    open.map((marker) => marker.id),
    ["a", "b", "d"],
    "with the clouds lifted, B stands out again; D is back but for its kind",
  );
});

test("the pins gather, their labels take a free side, and the chosen one always shows on the right", () => {
  // The layout of useLayout: pins nearer than 34 screen px gather; a label takes the side that touches nothing.
  assert.ok(map.includes("Math.hypot((g.x - m.x) * zoom, (g.y - m.y) * zoom) < cluster"), "the 2D component gathers by screen distance");
  assert.ok(map.includes("const w = textWidth(m.label, LABEL_PX, family) + 6, h = 20;"), "a label's box is its measured width + 6, 20 tall");
  const measure = (text) => text.length * 10;
  const markers = [
    { id: "chosen", x: 100, y: 100, label: "Chosen", priority: 2 },
    { id: "far", x: 150, y: 300, label: "Far" },
    { id: "harbour", x: 310, y: 300, label: "Harbour quay" },
    { id: "east", x: 270, y: 300, label: "East" },
  ];
  const layout = mapMarkerLayout(markers, 1, measure, "chosen", 34);
  assert.deepEqual(
    layout.singles.map((marker) => marker.id),
    ["chosen", "far", "harbour", "east"],
    "none of them stands within 34px of another",
  );
  assert.deepEqual(layout.clusters, [], "nothing gathers");
  // The chosen label is on the right whatever the room; Harbour quay's long label is free on the right; East's
  // right box runs into Harbour's pin, so East takes the left, where nothing stands.
  assert.deepEqual([...layout.labels.entries()].sort(), [["chosen", "right"], ["east", "left"], ["far", "right"], ["harbour", "right"]]);
  // What the marks have taken is room the region names come after.
  assert.ok(layout.taken.length >= 7, `pins and labels have taken ${layout.taken.length} boxes`);
  // Near pins gather into one bubble at the average of their places, the chosen pin never joining.
  const crowded = [
    { id: "chosen", x: 100, y: 100, label: "Chosen" },
    { id: "near", x: 110, y: 105, label: "Near" },
    { id: "also", x: 116, y: 110, label: "Also near" },
  ];
  const gathered = mapMarkerLayout(crowded, 1, measure, "chosen", 34);
  assert.deepEqual(
    gathered.singles.map((marker) => marker.id),
    ["chosen"],
    "the chosen pin never gathers",
  );
  assert.deepEqual(gathered.clusters.map((c) => c.members.map((m) => m.id)), [["near", "also"]]);
  assert.deepEqual([gathered.clusters[0].x, gathered.clusters[0].y], [113, 107.5], "a bubble stands at the average of its pins");
  assert.match(gathered.clusters[0].id, /^cluster-near-also$/, "a bubble is named by its pins, as the 2D one is");
  // Without gathering every pin stands alone, and an alert one sorts ahead of a plain neighbour.
  const loose = mapMarkerLayout(
    [
      { id: "plain", x: 300, y: 100, label: "Plain" },
      { id: "urgent", x: 200, y: 100, label: "Urgent", alert: true },
    ],
    1,
    measure,
    null,
    0,
  );
  assert.deepEqual(
    loose.singles.map((marker) => marker.id),
    ["urgent", "plain"],
    "an alert pin sorts ahead of a plain one",
  );
});

test("the painter paints a pin as the rule draws it: shadow, rings, catchlight, outline and alert", () => {
  const { ctx, calls } = recorder();
  paintPin(ctx, {
    box: { x: 8, y: 8, w: 60, h: 76 },
    colour: "#e9a23b",
    catchlight: mapLook(theme).pinCatchlight,
    outline: palette.outline,
    selected: true,
    focus: true,
    alert: true,
    ring: palette.ring,
    danger: palette.danger,
    reward: palette.reward,
    scale: 2,
  });
  // The turned pieces: the chosen ring, the focus ring and the pin itself turn about the pin's centre at (38, 38);
  // the shadow turns about where its offset throws the pin.
  const turned = calls.filter(([call, x, y]) => call === "translate" && x === 38 && y === 38).length;
  assert.equal(turned, 3, "chosen ring, focus ring and pin turn about the pin's centre");
  assert.ok(calls.some(([call, x, y]) => call === "translate" && x === 35 && y === 43), "the shadow is the pin 1.5px back and 2.5px down (3 and 5 canvas px)");
  assert.ok(calls.every(([call, angle]) => call !== "rotate" || angle === -Math.PI / 4), "each of them is the pin turned -45 degrees");
  // The corner radii, at 2 canvas px to a design px: three of 28 and the tip of 8; the rings grow by their width.
  const corners = calls.filter(([call]) => call === "arcTo").map(([, , , , , r]) => r);
  assert.ok(corners.includes(28), "a round corner of the pin is 14px, 28 canvas px");
  assert.ok(corners.includes(8), "the tip is 4px, 8 canvas px");
  assert.ok(corners.includes(34), "the chosen ring's corner is grown by its 3px (6 canvas px)");
  assert.ok(corners.includes(38), "the focus ring's corner is grown by its 2px offset and 3px width (10 canvas px)");
  assert.ok(calls.some(([call, value]) => call === "= fillStyle" && value === palette.outline), "the shadow takes the outline");
  assert.ok(calls.some(([call, value]) => call === "= fillStyle" && value === palette.reward), "the chosen ring takes --gz-reward");
  assert.ok(calls.some(([call, value]) => call === "= fillStyle" && value === palette.ring), "the focus ring takes --gz-ring");
  assert.ok(calls.some(([call, value]) => call === "= fillStyle" && value === "#e9a23b"), "the pin takes --kc");
  assert.ok(calls.some(([call, value]) => call === "= lineWidth" && value === 5), "the outline is 2.5px wide");
  // The catchlight sits where the rule puts it: 35% 30% of the turned pin, running to its farthest corner.
  const near = (a, b) => Math.abs(a - b) < 1e-9;
  const light = calls.find(([call, x, y, r0]) => call === "createRadialGradient" && near(x, -8.4) && near(y, -11.2) && r0 === 0);
  assert.ok(light, "the catchlight starts at 35% 30% of the 28px pin, from nothing");
  const reach = light ? light[6] : 0;
  assert.ok(reach > 50, `and runs to the farthest corner (${reach})`);
  // The alert: a 12px disc of danger on a 2px outline, at right -5px top -5px of the marker's box.
  assert.ok(calls.some(([call, x, y, r]) => call === "arc" && x === 66 && y === 10 && r === 12), "the alert disc sits at right -5px top -5px");
  assert.ok(calls.some(([call, value]) => call === "= fillStyle" && value === palette.danger), "the alert takes --gz-danger");
  assert.ok(calls.some(([call, value]) => call === "= lineWidth" && value === 4), "its outline is 2px wide");
});

test("the painter paints a bubble, the flag, the arrow and the ring as their rules draw them", () => {
  // A bubble: shadow, 4px halo of --kc, the pill of --kc, the count, and its alert unturned at -3px.
  const cluster = recorder();
  paintCluster(cluster.ctx, {
    box: { x: 14, y: 14, w: 68, h: 68 },
    colour: "#7fc4e0",
    halo: "rgba(127, 196, 224, 0.35)",
    outline: palette.outline,
    danger: palette.danger,
    alert: true,
    scale: 2,
    count: "3",
    countColour: palette.text,
    countSize: 15,
    countWeight: tokens.font.weightRegular,
    countFamily: tokens.font.family,
  });
  assert.ok(cluster.calls.some(([call, value]) => call === "= fillStyle" && value === palette.outline), "the shadow takes the outline");
  assert.ok(cluster.calls.some(([call, value]) => call === "= fillStyle" && value === "rgba(127, 196, 224, 0.35)"), "the halo is --kc at its 35%");
  assert.ok(cluster.calls.some(([call, value]) => call === "= fillStyle" && value === "#7fc4e0"), "the pill is --kc");
  assert.ok(cluster.calls.some(([call, value]) => call === "= fillStyle" && value === palette.text), "the count is --gz-text");
  assert.ok(cluster.calls.some(([call, x, y, r]) => call === "arc" && x === 76 && y === 20 && r === 12), "the alert stands at right -3px top -3px, unturned");
  assert.ok(cluster.calls.some(([call, value]) => call === "= lineWidth" && value === 5), "the pill's outline is 2.5px wide");

  // The flag: its tint filled in --gz-danger, its line over it in the outline (2 units of its grid, round), in the
  // icon's grid framed as the <svg> frames it, and the whole of it again 2px down in the shadow's own colour.
  const flag = recorder();
  paintFlag(flag.ctx, { fill: palette.danger, stroke: palette.outline, shadow: "rgba(0, 0, 0, 0.2)", scale: 2, side: 32 });
  assert.ok(flag.calls.some(([call, x, y]) => call === "translate" && x === 0 && y === 4), "the shadow is the flag 2px down");
  assert.ok(flag.calls.some(([call, value]) => call === "= strokeStyle" && value === "rgba(0, 0, 0, 0.2)"), "the shadow is in its own colour");
  assert.ok(flag.calls.some(([call, x, y]) => call === "scale" && x === 64 / 18 && y === 64 / 18), "18 units of the grid across the 32px box, at 2 canvas px to one");
  assert.ok(flag.calls.some(([call, x, y]) => call === "translate" && x === -0.5 && y === 0.6), "framed from 0.5, -0.6");
  assert.ok(flag.calls.some(([call, value]) => call === "= fillStyle" && value === palette.danger), "the tint takes --gz-danger");
  assert.ok(flag.calls.some(([call, path]) => call === "fill" && path.d === MAP_SHAPES.flag.icon.tint[0].path), "the pennant's tint is filled");
  assert.deepEqual(flag.calls.filter(([call, path]) => call === "stroke" && path.d).map(([, path]) => path.d).slice(-2), MAP_SHAPES.flag.icon.line.map((l) => l.path), "then its line, pennant and pole");
  assert.ok(flag.calls.some(([call, value]) => call === "= lineWidth" && value === 2), "the line is 2 units of its grid");
  assert.ok(!flag.calls.some(([call, path]) => call === "fill" && path && MAP_SHAPES.flag.icon.line.some((l) => l.path === path.d)), "the line is never filled");

  // The arrow: NavigationVertical, --gz-reward under its outline line (2.4 units of its grid), with the shadow of its rule before it.
  const arrow = recorder();
  paintPlayerArrow(arrow.ctx, { fill: palette.reward, stroke: palette.outline, shadow: "rgba(0, 0, 0, 0.25)", scale: 2, side: 34 });
  assert.ok(arrow.calls.some(([call, x, y]) => call === "translate" && x === 0 && y === 4), "the shadow is the arrow 2px down");
  assert.ok(arrow.calls.some(([call, x, y]) => call === "scale" && x === 68 / 24 && y === 68 / 24), "the 24 grid across its 34px box");
  assert.ok(arrow.calls.some(([call, value]) => call === "= fillStyle" && value === palette.reward), "it takes --gz-reward");
  assert.ok(arrow.calls.some(([call, value]) => call === "= lineWidth" && value === 2.4), "its line is 2.4 units of its grid");
  assert.ok(arrow.calls.some(([call, path]) => call === "stroke" && path.d === MAP_SHAPES.playerArrow.icon.line[0].path), "the arrow's line, from the icon");

  // The ring of gz-map-ping: a circle of --gz-reward, 3px wide, on the 54px the inset -10px gives it.
  const ring = recorder();
  paintRing(ring.ctx, { colour: palette.reward, border: 3, side: 54, scale: 2 });
  assert.ok(ring.calls.some(([call, x, y, r]) => call === "arc" && x === 54 && y === 54 && r === 51), "the ring runs about the 54px box, 3px in from its edge");
  assert.ok(ring.calls.some(([call, value]) => call === "= lineWidth" && value === 6), "3px wide");
});

test("the ring plays gz-map-ping, the one animation of the marks a pose carries", () => {
  // .gz-map__player-ring: opacity 0.9 and scale 0.4 at the start of a round, gone and grown at its end.
  const ping = kitPlays(MARK_ANIMATION.ping);
  assert.deepEqual([ping.durationMs, ping.ease], [2000, [0, 0, 0.58, 1]], "2s ease-out");
  assert.deepEqual([spatialPoseAt(ping, 0).opacity, spatialPoseAt(ping, 0).scaleX], [0.9, 0.4]);
  assert.deepEqual([spatialPoseAt(ping, 2000).opacity, spatialPoseAt(ping, 2000).scaleX, spatialPoseAt(ping, 2000).scaleY], [0, 1.4, 1.4]);
  // The board plays it through a SpatialLoop, and reads no shorthand of its own but the state module's.
  const spatial = source("../src/spatial/components/spatial-game-map.tsx");
  assert.ok(spatial.includes("<SpatialLoop animation={MARK_ANIMATION.ping}"), "the ring loops through a SpatialLoop of the rule's own shorthand");
  assert.ok(!/useKitAnimation\(|kitAnimation\(/.test(spatial), "no shorthand is read but the state module's, once");
});

test("the pins and the bubbles speak on the mirror, and the player and the flag are pictures there", () => {
  // A pin is the 2D component's own button with aria-pressed; a bubble is its button; a picture is role="img".
  const mirror = source("../src/spatial/input.tsx");
  assert.ok(mirror.includes("{...mirrorMarks(m)}") && mirrorMarks({ kind: "toggle", checked: true })["aria-pressed"] === "true", "the mirror presses a toggle as the 2D pin is pressed");
  assert.ok(mirror.includes('kind: "image"'), "the mirror carries pictures of a kind of its own");
  assert.ok(mirror.includes('role="img"'), "drawn role=\"img\", as the 2D component writes the player and the flag");
  const spatial = source("../src/spatial/components/spatial-game-map.tsx");
  assert.ok(spatial.includes('role: "toggle"'), "a pin registers as a toggle of its own");
  assert.ok(spatial.includes("label: `${marker.label}${kindLabel ? `, ${kindLabel}` : \"\"}`"), "a pin is named as the 2D component's aria-label is");
  assert.ok(spatial.includes("Zoom in`"), "a bubble keeps the 2D component's own name");
  assert.ok(spatial.includes('kind: "image", label: label ?? "You"'), "the player is a picture named as the 2D component names it");
  assert.ok(spatial.includes('kind: "image", label: "Waypoint"'), "the flag is a picture named Waypoint");
});

/* ------------------------------------------------- the sheet the map opens */

test("the place panel is the rule's sheet, and the rule plays it gz-map-sheet-in", () => {
  plastic.declares(
    ".gz-map__panel",
    "gap: 10px",
    "padding: 16px",
    "border: 2.5px solid var(--gz-outline)",
    "background: var(--gz-surface-top)",
    "box-shadow: 0 4px 0 var(--gz-outline), 0 14px 24px -10px var(--gz-contact)",
    "transition: translate 260ms var(--gz-motion-ease-out)",
  );
  plastic.declares(
    '.gz-map[data-layout="narrow"] .gz-map__panel',
    "max-height: min(50%, 230px)",
    "padding-top: 6px",
    "border-radius: 22px 22px 0 0",
    "animation: gz-map-sheet-in 280ms var(--gz-motion-ease-out)",
  );
  plastic.declares(
    '.gz-map[data-layout="wide"] .gz-map__panel',
    "width: min(340px, 45%)",
    "border-radius: 22px",
    "animation: gz-map-panel-in 260ms var(--gz-motion-ease-out)",
  );
  assert.equal(plastic.keyframe("gz-map-sheet-in"), "@keyframes gz-map-sheet-in { from { translate: 0 100%; } }");
  assert.equal(plastic.keyframe("gz-map-panel-in"), "@keyframes gz-map-panel-in { from { translate: -24px 0; opacity: 0; } }");
  assert.deepEqual([MAP_PANEL.padding, MAP_PANEL.gap, MAP_PANEL.width], [16, 10, 340], "16px of padding, a 10px gap, min(340px, 45%) wide");
  // A narrow map's sheet grows to half the map and no further, and never past 230px.
  assert.equal(MAP_PANEL.maxHeight, 230, "max-height: min(50%, 230px)");
  assert.deepEqual([mapSheetHeight(258), mapSheetHeight(600)], [129, 230], "half the map while that is the smaller, then 230px");
  // The sheet slides in from below its own height, on the kit's ease-out; the wide panel from 24px to the left.
  const box = { width: MAP_PANEL.width, height: 200 };
  const sheet = kitPlays("gz-map-sheet-in 280ms var(--gz-motion-ease-out)");
  assert.deepEqual(sheet.keys.map((key) => [key.at, key.x, key.yShare]), [[0, 0, -1], [1, undefined, undefined]]);
  assert.deepEqual([sheet.durationMs, sheet.ease], [280, [0.2, 0.8, 0.2, 1]]);
  assert.deepEqual(spatialPoseAt(sheet, 0, box).y, -200, "the sheet stands one height of itself below, and slides up");
  const wide = kitPlays("gz-map-panel-in 260ms var(--gz-motion-ease-out)");
  assert.deepEqual(wide.keys.map((key) => [key.at, key.x, key.opacity]), [[0, -24, 0], [1, undefined, undefined]]);
  assert.equal(wide.durationMs, 260);
});

test("the sheet's own lines are the rule's: chip, title, small, second line, description and close", () => {
  plastic.declares(".gz-map__panel-image", "height: 140px", "margin: -16px -16px 0", "border-bottom: 2.5px solid var(--gz-outline)", "background: var(--gz-surface-sunken)");
  plastic.declares(".gz-map__panel-head", "gap: 12px", "padding-right: 36px");
  plastic.declares(
    ".gz-map__panel-icon",
    "width: 46px",
    "height: 46px",
    "padding: 6px",
    "border: 2.5px solid var(--gz-outline)",
    "border-radius: 14px",
    "background: var(--kc)",
    "box-shadow: 0 2.5px 0 var(--gz-outline)",
  );
  plastic.declares(".gz-map__panel-title h3", "font-size: 20px");
  plastic.declares(".gz-map__panel-title small", "color: var(--gz-text-muted)", "font-size: 13.5px");
  plastic.declares(".gz-map__panel-sub", "color: var(--gz-text-muted)", "font-size: 14px");
  plastic.declares(".gz-map__panel-desc", "padding-top: 10px", "border-top: 2px dashed color-mix(in srgb, var(--gz-outline) 25%, transparent)", "font-size: 14.5px", "line-height: 1.45");
  plastic.declares(
    ".gz-map__panel-close",
    "right: 10px",
    "top: 10px",
    "width: 32px",
    "height: 32px",
    "border: 2px solid var(--gz-outline)",
    "border-radius: 50%",
    "background: var(--gz-surface-top)",
    "font-size: 20px",
    "box-shadow: 0 2px 0 var(--gz-outline)",
  );
  plastic.declares('.gz-map[data-layout="narrow"] .gz-map__panel-close', "top: 14px");
  plastic.declares(".gz-map__panel-close:focus-visible", "outline: 3px solid var(--gz-ring)", "outline-offset: 2px");
  glass.declares(".gz-map__panel", "border-color: transparent", "box-shadow: var(--gz-glass-rim), 0 18px 36px -16px rgb(0 0 0 / 0.35)");
  assert.deepEqual(
    [MAP_PANEL.imageHeight, MAP_PANEL.imageBorder, MAP_PANEL.iconSide, MAP_PANEL.iconPad, MAP_PANEL.iconRadius, MAP_PANEL.iconBorder, [...MAP_PANEL.iconShadow], MAP_PANEL.headGap, MAP_PANEL.headRoom, MAP_PANEL.titleSize, MAP_PANEL.titleLineHeight, MAP_PANEL.subtitleSize, MAP_PANEL.subSize, MAP_PANEL.descSize, MAP_PANEL.descLineHeight, MAP_PANEL.descEdge, MAP_PANEL.descGapTop, MAP_PANEL.closeSide, MAP_PANEL.closeBorder, MAP_PANEL.closeGlyph, MAP_PANEL.closeTop, MAP_PANEL.closeRight, [...MAP_PANEL.closeShadow]],
    [140, 2.5, 46, 6, 14, 2.5, [0, 2.5], 12, 36, 20, 1.2, 13.5, 14, 14.5, 1.45, 2, 10, 32, 2, 20, 14, 10, [0, 2]],
  );
  // The dashed edge and the panel's own surface, as the rule writes them.
  assert.equal(plastic.declaration(".gz-map__panel", "background"), PANEL_LOOK.panelBackground);
  assert.equal(plastic.declaration(".gz-map__panel-desc", "border-top"), `2px dashed ${PANEL_LOOK.descDivider}`);
  assert.equal(mapPanelDivider(theme), cssColorString(cssColor("color-mix(in srgb, var(--gz-outline) 25%, transparent)", theme)));
  // The panel's blocks are the ones that exist (game-map.tsx: `selected.subtitle != null && ...`, `selected.description != null && ...`): a place with a
  // description and no second line has its description in the row after the head, and a row that is not there is not read.
  const sheet = source("../src/spatial/components/spatial-game-map.tsx");
  // The place's action row (markerActions) comes after the heading, so the description's row moves down by one when it is there.
  assert.ok(sheet.includes("const descBox = rows[firstAfterHead + (actions.length ? 1 : 0) + (line ? 1 : 0)];"), "the description's row follows the second line only when there is one");
  assert.ok(map.includes("selected.subtitle != null &&") && map.includes("selected.description != null &&"), "the 2D panel draws each block only when the marker has it");
});

test("the sheet opens as a layer of the kind the rule matches, and closes as the 2D panel closes", () => {
  const mirror = source("../src/spatial/input.tsx");
  const layer = source("../src/spatial/layer.tsx");
  // The place panel of the 2D component is role="dialog" named by the place.
  assert.ok(map.includes('role="dialog"'), "the 2D panel is a dialog");
  assert.ok(map.includes("aria-label={selected.label}"), "named by the chosen place");
  // The layer kind carries the sheet: its role is the dialog of the rule, and a press outside closes it, as a
  // press on the 2D map clears the chosen pin. The 2D panel takes no veil, so the sheet is not modal.
  assert.equal(LAYER_RULE.sheet.role, "dialog");
  assert.equal(LAYER_RULE.sheet.scrolls, true, "the sheet's rule scrolls what does not fit");
  assert.ok(layer.includes("role, label: label ?? kind, modal: isModal"), "the layer registers as its rule's role");
  const spatial = source("../src/spatial/components/spatial-game-map.tsx");
  assert.ok(spatial.includes('kind="sheet"'), "the map opens a sheet");
  assert.ok(spatial.includes('side="bottom"'), "at the foot of the board, where the 2D sheet rises from");
  assert.ok(spatial.includes("modal={false}"), "no veil, as the 2D panel takes none");
  assert.ok(spatial.includes("label={marker.label}"), "named by the chosen place");
  assert.ok(spatial.includes("onOpenChange={(next) => {"), "the layer closing itself is the map deselecting");
  assert.ok(spatial.includes("anchor={boardAnchor}"), "anchored to the board, at the board's own scale");
  assert.ok(spatial.includes("</SpatialSurface>\n      {selected && (\n        <PlaceSheet"), "declared inside the board's own group, the group it is anchored to");
  assert.ok(spatial.includes("mapHeight={faceHeight}") && spatial.includes("maxHeight={mapSheetHeight(mapHeight)}"), "it grows to half the map, and no further, as the rule's max-height says");
  // The board of the sheet is the layer's child, where the room a layer gives and the frame of its board are read.
  // Read in the component that holds the layer they were always null, and the sheet never mounted.
  const sheet = spatial.slice(spatial.indexOf("function PlaceSheet("), spatial.indexOf("function PlaceSheetBoard("));
  assert.ok(sheet.indexOf("<SpatialLayer") < sheet.indexOf("<PlaceSheetBoard") && sheet.indexOf("<PlaceSheetBoard") < sheet.indexOf("</SpatialLayer>"), "the board is what the layer holds");
  assert.ok(!sheet.includes("useSpatialLayerSpace()") && !sheet.includes("useSpatialFrame()"), "the layer itself asks for no room");
  const sheetBoard = spatial.slice(spatial.indexOf("function PlaceSheetBoard("));
  assert.ok(sheetBoard.includes("const space = useSpatialLayerSpace();") && sheetBoard.includes("const frame = useSpatialFrame();"), "the board reads both where they are");
  // What the sheet holds draws by the layer's own order, as the paint and the text of any layer do. Numbers of
  // their own stood under the face of the sheet (drawn at the layer's order): the picture, the edge under it, the
  // face of the close disc; and a disc above its own ×.
  assert.ok(spatial.includes("const DISC_ORDER = 1.5;") && spatial.includes("renderOrder={order + DISC_ORDER}"), "the close disc over its cast and under its ×");
  assert.ok(spatial.includes("renderOrder={order + 4}>"), "the edge under the picture over the picture");
  // The disc is placed in the frame of the content, which starts inside the sheet's padding: by the room's width
  // it stood 20px too far right, under the scrollbar.
  assert.ok(spatial.includes("x: innerW - panel.closeRight - panel.closeSide, y: panel.closeTop - pad.top"), "the close disc 10px in from the edge the padding keeps");
  // The close disc speaks to the mirror as the 2D button does.
  assert.ok(spatial.includes("label: `Close ${marker.label}`"), "the close button is named Close and the place");
  // The lines of the place: title in the kit's 20px type, the rest painted at the rule's own sizes.
  assert.ok(spatial.includes('<SpatialText variant="title"'), "the title is the kit's 20px type");
  assert.ok(spatial.includes("paintTextBlock(ctx, small,"), "the small of the head is painted at its rule's 13.5px");
  assert.ok(spatial.includes("paintTextBlock(ctx, line,"), "the place's second line at its rule's 14px");
  assert.ok(spatial.includes("paintTextBlock(ctx, description,"), "the description at its rule's 14.5px");
  assert.ok(spatial.includes('<SpatialGlyph glyph="close"'), "the × of the close disc is the kit's own glyph");
  assert.ok(spatial.includes("paintPanelIcon(ctx,"), "the chip of --kc is the painter's");
  assert.ok(spatial.includes('<SpatialImage src={marker.image as string}'), "a picture given as a URL draws through the foundation's image");
});

test("the demo shows the 2D demo's map: the same places where it has them, its art, and the quest's place chosen", () => {
  const demo = source("../src/docs/examples/spatial-game-map-demo.tsx");
  // A place of the demo's own stood on the 2D demo's festival pin, at the same point of the map.
  assert.ok(
    demo.includes('MARKERS.map((marker) => (marker.id === "home" ? { ...marker, image: homePicture } : marker))'),
    "the places are the 2D demo's; the one it gives a picture has it in the form a face draws",
  );
  assert.ok(demo.includes("markers={places}"), "and no other");
  assert.ok(demo.includes('React.useState<string | null>("festival")'), "the quest's place is chosen at first");
  // The map of the 2D demo is a React node (terrain SVG plus painted pieces). A face draws an image, so the demo puts
  // the same map together on a canvas (the terrain through iconMarkup, the pieces drawn over it) for the docs' material.
  assert.ok(demo.includes("villageMapImage(material, iconMarkup)"), "the map as an image, in the docs' material");
  assert.ok(demo.includes("background={mapArt}"), "given to the board");
});

test("the painter paints the chip of --kc and the close disc as their rules draw them", () => {
  const chip = recorder();
  paintPanelIcon(chip.ctx, { box: { x: 6, y: 8, w: 92, h: 92 }, colour: "#7fc4e0", outline: palette.outline, scale: 2 });
  // The shadow is the chip again, 2.5px down (5 canvas px) and no further right: the same path drawn twice.
  const tops = chip.calls.filter(([call, x, y]) => call === "moveTo").map(([, x, y]) => [x, y]);
  assert.deepEqual(tops, [[34, 13], [34, 8]], "shadow first at +2.5px, then the chip itself");
  assert.ok(chip.calls.some(([call, value]) => call === "= fillStyle" && value === palette.outline), "the shadow takes the outline");
  assert.ok(chip.calls.some(([call, value]) => call === "= fillStyle" && value === "#7fc4e0"), "the chip takes --kc");
  assert.ok(chip.calls.some(([call, value]) => call === "= lineWidth" && value === 5), "its outline is 2.5px wide");
  const rounded = chip.calls.filter(([call, , , , , r]) => call === "arcTo").map(([, , , , , r]) => r);
  assert.ok(rounded.includes(28), "the chip's corner is the rule's 14px, 28 canvas px");

  const close = recorder();
  paintCloseDisc(close.ctx, { side: 32, border: 2, background: palette.surfaceTop, outline: palette.outline, ring: palette.ring, focused: true, focusRing: 3, focusOffset: 2, shadow: [0, 2], scale: 2 });
  assert.ok(close.calls.some(([call, value]) => call === "= fillStyle" && value === palette.outline), "the shadow takes the outline");
  const discs = close.calls.filter(([call, x, y]) => call === "moveTo").map(([, x, y]) => [x, y]);
  assert.deepEqual(discs, [[32, 4], [32, -4], [32, 0]], "the shadow 2px down, the ring 2px out, then the disc itself");
  assert.ok(close.calls.some(([call, value]) => call === "= fillStyle" && value === palette.ring), "with the keyboard on it, the rule's ring of --gz-ring");
  assert.ok(close.calls.some(([call, value]) => call === "= fillStyle" && value === palette.surfaceTop), "the disc takes --gz-surface-top");
  assert.ok(close.calls.some(([call, value]) => call === "= lineWidth" && value === 4), "its outline is 2px wide");
  const closeRadius = close.calls.filter(([call]) => call === "arcTo").map(([, , , , , r]) => r);
  assert.ok(closeRadius.includes(32), "a disc: as round as its 32px side");
  assert.ok(closeRadius.includes(36), "the ring's corner grows by its 2px offset");
});
