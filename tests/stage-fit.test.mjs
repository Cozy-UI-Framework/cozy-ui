// The one rule that frames a board in the Spatial docs demos (src/docs/spatial/stage-fit.ts): the board fills
// the stage across or from top to bottom, the camera stands where the board keeps its depth, and the frame is
// the one StageLens keeps on every canvas.
// Run: pnpm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fitStage, fitStageUnderTrigger, lookAtWall, rowPlaces, rowSize, stageDistance, STAGE_DESK_TOP, STAGE_FOV, STAGE_WALL, STAGE_WALL_TOP, wallFloor } from "../src/docs/spatial/stage-fit.ts";
import { LAYER_RULE } from "../src/spatial/layer-rule.ts";
import { SPATIAL_METERS_PER_PX } from "../src/spatial/units.ts";

const source = (path) => readFileSync(new URL(path, import.meta.url), "utf8");

test("a board fills the stage across or from top to bottom, whichever binds, and never leaves it", () => {
  // A bag, a row of cards, a character sheet, a table, a small panel, a very wide board.
  for (const [width, height] of [
    [456, 372],
    [948, 250],
    [460, 519],
    [640, 250],
    [300, 200],
    [1200, 400],
  ]) {
    const fit = fitStage(width, height);
    const [x, y, z] = fit.camera.position;
    const distance = Math.hypot(x - fit.position[0], y - fit.position[1], z - fit.position[2]);
    assert.ok(Math.abs(distance - fit.distance) < 1e-9, `${width}x${height}: the camera stands where the fit says`);
    const half = Math.tan((STAGE_FOV * Math.PI) / 360);
    const view = { height: 2 * half * distance, width: 2 * half * 1.7 * distance };
    const board = { height: height * SPATIAL_METERS_PER_PX * fit.scale, width: width * SPATIAL_METERS_PER_PX * fit.scale };
    const filled = Math.max(board.height / view.height, board.width / view.width);
    assert.ok(filled <= 0.94 + 1e-9, `${width}x${height}: inside the frame, with the room a tooltip takes`);
    if (fit.scale < 1) assert.ok(Math.abs(filled - 0.94) < 1e-9, `${width}x${height}: a board that is shrunk fills the stage exactly`);
    else assert.ok(filled > 0.8, `${width}x${height}: a board at its own size still fills the stage`);
    // Never enlarged, and the camera never so far that the board is small on purpose, nor inside a dialog's distance.
    assert.ok(fit.scale <= 1 && fit.scale > 0);
    assert.ok(distance >= 1.3 - 1e-9 && distance <= 2.2 + 1e-9);
  }
});

test("a wide board fills the stage across, a tall one from top to bottom", () => {
  const wide = fitStage(1200, 200);
  const tall = fitStage(300, 900);
  assert.ok(Math.abs(wide.screenPx - (0.94 * 514 * 1.7) / 1200) < 1e-6, "a 1200px row shows its design px at about 0.68 screen px: the stage across, over its width");
  assert.ok(Math.abs(tall.screenPx - (0.94 * 514) / 900) < 1e-6, "a 300 x 900 sheet shows its design px at about 0.54 screen px: the stage's height, over its own");
  // Standing back is what a shrunk board is owed: the widest board has the camera as far as it goes.
  assert.equal(wide.distance, 2.2);
  assert.equal(tall.distance, 2.2);
  // A board the stage holds at its own size keeps its size, and the camera comes to it.
  const small = fitStage(300, 200);
  assert.equal(small.scale, 1);
  assert.equal(small.distance, 1.3);
});

test("the camera stands straight in front of the board, or turned aside as asked", () => {
  // 640 x 200 design px is 0.75 m at its own size: inside the wall's height, so the board stands on the wall's centre.
  const straight = fitStage(640, 200);
  const wall = [...STAGE_WALL];
  assert.deepEqual(straight.target, wall);
  assert.equal(straight.camera.position[0], STAGE_WALL[0]);
  assert.equal(straight.camera.position[1], STAGE_WALL[1]);
  assert.ok(Math.abs(straight.camera.position[2] - STAGE_WALL[2] - straight.distance) < 1e-9);
  assert.deepEqual(straight.position, wall);
  const turned = fitStage(640, 200, { yaw: 90, pitch: 0, centre: [1, 2, 3] });
  assert.ok(turned.camera.position[0] > 1 && turned.camera.position[1] === 2 && turned.camera.position[2] === 3, "yawed, the camera stands to the right");
  const above = fitStage(640, 200, { pitch: 90, centre: [1, 2, 3] });
  assert.ok(above.camera.position[1] > 2 && above.camera.position[0] === 1 && above.camera.position[2] === 3, "pitched, it stands above");
  // A point of the board stands where the board's scale puts it, from the board's centre and up.
  const placed = fitStage(640, 200);
  const [px, py, pz] = placed.at(200, -40);
  assert.ok(Math.abs(px - 200 * SPATIAL_METERS_PER_PX * placed.scale) < 1e-12 && Math.abs(py - (0.25 - 40 * SPATIAL_METERS_PER_PX * placed.scale)) < 1e-12 && pz === 0.03);
  // The board may orbit closer and further, but not into the board.
  assert.ok(straight.orbit.minDistance < straight.distance && straight.orbit.maxDistance > straight.distance);
  assert.ok(straight.orbit.minDistance >= 0.5);
});

test("no board stands behind the desk, as the camera sees it", () => {
  // The desk's top is -0.21 m up and reaches 0.35 m behind a board on the wall. The camera, at the board's
  // centre `distance` in front of it, sees the desk's far edge on the wall at a line of its own: a board's foot
  // is above that line, or the desk hides its last rows.
  for (const [width, height] of [
    [456, 490],
    [720, 486],
    [460, 519],
    [300, 900],
    [640, 250],
    [640, 389],
    [312, 399],
    [300, 200],
    [1200, 400],
  ]) {
    const fit = fitStage(width, height);
    const tall = height * SPATIAL_METERS_PER_PX * fit.scale;
    const foot = fit.position[1] - tall / 2;
    const centre = fit.position[1];
    const hiddenFrom = centre - ((centre - STAGE_DESK_TOP) * fit.distance) / (fit.distance + 0.35);
    assert.ok(foot >= hiddenFrom - 1e-9, `${width}x${height}: its foot (${foot.toFixed(3)} m) is above what the desk hides (from ${hiddenFrom.toFixed(3)} m)`);
    // The top of the board is where its centre says, and the camera and the target stand at that centre.
    assert.equal(fit.target[1], centre);
    assert.equal(fit.camera.position[1], centre);
  }
  // A small board keeps the wall's centre (at most a finger's width above it, where the desk's line asks that
  // much); the inventory's board, taller than the wall, is lifted well above the desk.
  const small = fitStage(300, 200).position[1];
  assert.ok(small >= STAGE_WALL[1] && small < STAGE_WALL[1] + 0.05, `${small}`);
  assert.ok(fitStage(456, 490).position[1] > STAGE_WALL[1] + 0.2);
});

test("the rule frames the stage StageLens keeps, and the demos frame with it", () => {
  // The lens and the rule each name the narrowest stage; they must name the same one.
  const lens = source("../src/docs/spatial/stage-lens.tsx");
  const rule = source("../src/docs/spatial/stage-fit.ts");
  assert.match(lens, /const FRAMED_ASPECT = 1\.7;/);
  assert.match(rule, /const FRAMED_ASPECT = 1\.7;/);
  assert.equal(STAGE_FOV, 38);
  // The console's wall: its centre is where a board stands.
  const stage = source("../src/docs/spatial/demo-stage.tsx");
  assert.ok(stage.includes("<mesh position={[0, 0.25, -0.06]} receiveShadow castShadow>"), "the console's wall is where the rule puts a board");
  // Its top, and the desk's, are the console's own numbers: 0.92 m of wall from the desk's top, 0.92 m up from its centre.
  assert.ok(stage.includes("<boxGeometry args={[2.15, 0.92, 0.14]} />") && stage.includes("<boxGeometry args={[2.4, 0.1, 0.72]} />") && stage.includes("<mesh position={[0, -0.26, 0.04]} receiveShadow>"), "the console is the wall and the desk the rule reads");
  assert.ok(Math.abs(STAGE_WALL_TOP - (STAGE_WALL[1] + 0.92 / 2)) < 1e-12 && Math.abs(STAGE_DESK_TOP - (-0.26 + 0.1 / 2)) < 1e-12, "the wall ends 0.46 m above its centre, the desk's top is 0.05 m above its own");
});

test("the camera of loose pieces shows the wall from the desk's line to its top, and no page beyond the wall", () => {
  // The demos' orbit (xr.tsx SpatialOrbitControls) holds the camera no lower than 0.49 of a half-turn round its
  // target: 1.8 degrees short of a level look. The rule's camera is the orbit's own number, read from its source.
  assert.ok(source("../src/spatial/xr.tsx").includes("controls.maxPolarAngle = Math.PI * 0.49;"), "the orbit's least pitch is the number the rule stands its camera at");
  const maxPolar = Math.PI * 0.49;
  const half = (STAGE_FOV / 2) * (Math.PI / 180);
  // Where the demos stand their loose pieces: 0.02 m out from the wall's board plane.
  const z = 0.02;
  // The desk's far edge is 0.34 m behind that plane (0.35 m behind a board's, at 0.03).
  for (const [distance, aside] of [
    [1.45, 0.1],
    [1.5, 0],
    [1.55, 0.02],
    [1.6, 0.1],
  ]) {
    const loose = lookAtWall(distance, aside);
    const [x, cameraY, cameraZ] = loose.camera.position;
    assert.ok(x === aside && Math.abs(cameraZ - (z + distance)) < 1e-12, `${distance} m: the camera stands that far in front of the pieces, aside as asked`);
    assert.ok(loose.target[0] === 0 && loose.target[2] === z, "and looks at the console's centre, on the pieces' plane");
    assert.equal(loose.camera.fov, STAGE_FOV);
    // As low round its target as the orbit lets it come: nothing lifts it again once it is set.
    const drop = cameraY - loose.target[1];
    const polar = Math.atan2(Math.hypot(x - loose.target[0], cameraZ - loose.target[2]), drop);
    assert.ok(Math.abs(polar - maxPolar) < 1e-12, `${distance} m: ${(90 - (polar * 180) / Math.PI).toFixed(2)} degrees short of level, the orbit's own least pitch`);
    // Over that pitch the top of the view ends at the wall's top where the pieces stand: nothing of the page
    // beyond the wall is in it.
    const rise = Math.hypot(distance, aside) * Math.tan(half - (Math.PI / 2 - polar));
    assert.ok(Math.abs(cameraY + rise - STAGE_WALL_TOP) < 1e-12, `${distance} m: the top of the view is the wall's top (${(cameraY + rise).toFixed(5)} m)`);
    assert.equal(loose.top, STAGE_WALL_TOP);
    // The desk hides the wall below the line the camera sees its far edge at.
    const hiddenFrom = cameraY - (cameraY - STAGE_DESK_TOP) * (distance / (distance + 0.34));
    assert.ok(Math.abs(loose.floor - hiddenFrom) < 1e-12, `${distance} m: the desk's line is ${hiddenFrom.toFixed(4)} m`);
    assert.ok(loose.floor < -0.1 && loose.floor > -0.2, `${distance} m: a band of wall to show pieces in, from ${loose.floor.toFixed(3)} m`);
  }
  // Read so in the scene (2026-12-12): for each page's then camera, `y` metres up and `distance` in front of its
  // pieces' plane, the desk's line stood where the scene showed it, to within a millimetre.
  for (const [y, distance, shown] of [
    [0.28, 1.43, -0.117],
    [0.35, 1.58, -0.111],
    [0.52, 1.48, -0.073],
  ]) {
    assert.ok(Math.abs(wallFloor(y, distance) - shown) < 0.0015, `a camera ${y} m up, ${distance} m in front: the desk's line at ${shown} m in the scene, ${wallFloor(y, distance).toFixed(4)} m by the rule`);
  }
});

test("a measured row stands its pieces side by side, on one head line or on one foot line", () => {
  // The knob demo's four, as the scene drew them (2026-12-12): 108, 68, 86 and 108px wide, a --gz-space-6 apart.
  const knobs = [
    [108, 153],
    [68, 113],
    [86, 131],
    [108, 153],
  ];
  assert.deepEqual(rowSize(knobs, 24), [442, 153], "as wide as its pieces and the gaps between, as tall as its tallest");
  // Each centred where its own width puts it from the row's left edge, a gap between two: the row is about its centre.
  const across = [-221 + 54, -221 + 108 + 24 + 34, -221 + 108 + 24 + 68 + 24 + 43, 221 - 54];
  // On a head line every piece's top is the row's top: the shorter stand lower, by half what they lack.
  const head = rowPlaces(knobs, 24, "head");
  assert.deepEqual(head.map((place) => place.x), across);
  assert.deepEqual(head.map((place) => place.y), [0, 20, 11, 0]);
  assert.ok(head.every((place, i) => Math.abs(place.y + knobs[i][1] / 2 - 153 / 2) < 1e-12), "one head line");
  // On a foot line (the 2D demo's items-end) every piece's foot is the row's foot: the shorter stand higher.
  const foot = rowPlaces(knobs, 24, "foot");
  assert.deepEqual(foot.map((place) => place.x), across, "the same places across");
  assert.deepEqual(foot.map((place) => place.y), [0, -20, -11, 0]);
  assert.ok(foot.every((place, i) => Math.abs(place.y - knobs[i][1] / 2 + 153 / 2) < 1e-12), "one foot line");
  // One piece is the row; none is nothing.
  assert.deepEqual(rowPlaces([[86, 127]], 24, "foot"), [{ x: 0, y: 0 }]);
  assert.deepEqual(rowPlaces([], 24, "foot"), []);
  assert.deepEqual(rowSize([], 24), [0, 0]);
  // The measured rows are placed by it: a row of boards on one head line, loose pieces on one foot line, and
  // neither shown until every piece of it is measured.
  const measure = source("../src/docs/spatial/stage-measure.tsx");
  assert.ok(measure.includes('<RowPieces row={row} line="head" />') && measure.includes('<RowPieces row={row} line="foot" />'), "a row of boards on one head line, a row of loose pieces on one foot line");
  assert.ok(measure.includes("size: measured ? rowSize(sizes as DesignSize[], gap) : null"), "the row is as wide and as tall as rowSize says");
  assert.ok(measure.includes("rowPlaces(row.sizes as DesignSize[], row.gap, line)"), "and its pieces stand where rowPlaces puts them");
  assert.ok(measure.includes('<group ref={stand} position={[...centre]} visible={row.size !== null}>'), "a measured row stands on the centre it is given, and shows nothing until every piece is measured");
});

test("the demos of loose pieces look at the wall as the rule says, and the row of knobs is measured, not placed", () => {
  for (const name of ["spatial-knob-demo", "spatial-separator-demo", "spatial-tabs-demo", "spatial-progress-demo", "spatial-status-indicator-demo"]) {
    const demo = source(`../src/docs/examples/${name}.tsx`);
    assert.ok(demo.includes("const STAGE = lookAtWall("), `${name}: its camera is the rule's for loose pieces`);
    assert.ok(demo.includes("camera={STAGE.camera}") && demo.includes("target={STAGE.target}"), `${name}: the frame is given that camera`);
    assert.ok(demo.includes("(STAGE.floor + STAGE.top) / 2"), `${name}: what it shows stands about the middle of the wall the camera shows`);
  }
  // The knobs stand where what each draws puts it: a measured row on one foot line, as the 2D demo's items-end.
  const knobs = source("../src/docs/examples/spatial-knob-demo.tsx");
  assert.ok(knobs.includes('<MeasuredRow centre={ROW} gap={tokens.space["6"]}>'), "the row is a gap of --gz-space-6 apart, as the 2D demo's gap-6");
  assert.ok(!knobs.includes("position={["), "no knob of it is placed by hand");
  // The knob demo's dial is the 2D demo's own, the middle size: no size is given to it.
  assert.match(knobs, /id="demo-knob-speed"(?:(?!size=)[^>])*?\/>/);
});

/** What a view of the stage's field of view is, in metres, at a distance: its height, and its width (1.7 : 1). */
const viewAt = (distance) => ({ height: 2 * Math.tan((STAGE_FOV * Math.PI) / 360) * distance, width: 2 * Math.tan((STAGE_FOV * Math.PI) / 360) * 1.7 * distance });
/** The line on the wall, in metres, below which the desk hides what stands there, seen from `distance` in front of `centre`. */
const deskLine = (centre, distance) => centre - ((centre - STAGE_DESK_TOP) * distance) / (distance + 0.35);

test("a board measured only where it stands takes the rule's place and scale at the distance the camera already stands", () => {
  // A stack of alerts: its height is known only once it stands, so the camera is set first and the stack asks for
  // the place and the scale that fill the stage at that distance.
  const centre = [0, 0.55, 0.01];
  const stack = fitStage(448, 320, { centre, distance: 1.5 });
  const own = fitStage(448, 320, { centre });
  assert.equal(stack.distance, 1.5, "the distance is the one given, not the one the board's size asks");
  assert.notEqual(own.distance, stack.distance, "without it the camera is set by the board's size");
  assert.deepEqual([stack.target, stack.position], [centre, [centre[0], centre[1], centre[2]]], "a board inside the wall's height keeps the centre it was given");
  const view = viewAt(1.5);
  const scale = Math.min(1, (0.94 * view.height) / (320 * SPATIAL_METERS_PER_PX), (0.94 * view.width) / (448 * SPATIAL_METERS_PER_PX));
  assert.ok(Math.abs(stack.scale - scale) < 1e-12, "and the scale is what fills 94% of the frame at that distance");
  // The camera stands straight in front of that centre, at that distance.
  const [x, y, z] = stack.camera.position;
  assert.ok(x === centre[0] && y === centre[1] && Math.abs(z - centre[2] - 1.5) < 1e-12);
  // A stack centred low is lifted, as a board is: its foot stays above the desk's line at that distance.
  const tall = fitStage(448, 700, { centre: [-0.6, -0.1, 0.01], distance: 1.5 });
  const foot = tall.position[1] - (700 * SPATIAL_METERS_PER_PX * tall.scale) / 2;
  assert.ok(foot >= deskLine(tall.position[1], 1.5) - 1e-9, `its foot (${foot.toFixed(3)} m) is above what the desk hides (from ${deskLine(tall.position[1], 1.5).toFixed(3)} m)`);
  assert.ok(tall.position[1] > -0.1 && tall.position[0] === -0.6, "lifted off the centre it was given, and no further aside");
});

test("a board that opens under its trigger is framed with it, as one column", () => {
  // A menu: a 112 x 48 trigger, the 6px the layer keeps between them, and a 240 x 531 board. Framed as a board
  // 240 x 585 is, and the trigger stands at the head of that column, its left edge on the board's.
  const offset = LAYER_RULE.menu.offset;
  assert.equal(offset, 6);
  const column = fitStageUnderTrigger({ width: 112, height: 48 }, { width: 240, height: 531 }, offset);
  const board = fitStage(240, 585);
  assert.deepEqual([column.camera, column.target, column.orbit, column.scale, column.distance, column.screenPx], [board.camera, board.target, board.orbit, board.scale, board.distance, board.screenPx], "the column is framed as a board is");
  const k = SPATIAL_METERS_PER_PX * column.scale;
  const [x, y, z] = column.trigger;
  assert.ok(Math.abs(x - (-120 + 56) * k) < 1e-12 && z === column.position[2], "the trigger's centre: 120px in from the column's left edge, its left edge on the board's");
  assert.ok(Math.abs(y - (column.position[1] + (292.5 - 24) * k)) < 1e-12, "and 24px below the column's head");
  // What the layer then finds, in design px at the board's depth: the trigger's foot, the offset and the board
  // inside the frame with the layer's collision padding (8px) to spare at the foot — so it neither flips above the
  // trigger nor slides over it.
  const frame = { height: viewAt(column.distance).height / k, width: viewAt(column.distance).width / k };
  const spare = (frame.height - 585) / 2;
  assert.ok(spare >= 8, `the column leaves ${spare.toFixed(1)}px below the board`);
  // A trigger row wider than its board (two selects, 278px, over a 180px list) is what the column is as wide as.
  const row = fitStageUnderTrigger({ width: 278, height: 48 }, { width: 180, height: 335 }, offset);
  const same = fitStage(278, 389);
  assert.deepEqual([row.camera, row.scale], [same.camera, same.scale]);
  assert.ok(Math.abs(row.trigger[0] - (-139 + 139) * SPATIAL_METERS_PER_PX * row.scale) < 1e-12, "the row's centre is the column's");
  // And the board's last row stays above the desk, as any board's does.
  for (const fit of [column, row]) {
    const foot = fit.position[1] - (531 * k) / 2;
    assert.ok(foot >= deskLine(fit.position[1], fit.distance) - 1e-9, `${fit.trigger[1].toFixed(3)}: the column's foot is above what the desk hides`);
  }
  // The demos of a menu and of a select frame with it.
  assert.ok(source("../src/docs/examples/spatial-dropdown-menu-demo.tsx").includes("fitStageUnderTrigger(TRIGGER, { width: WIDTH, height: BOARD }, LAYER_RULE.menu.offset)"));
  const selectDemo = source("../src/docs/examples/spatial-select-demo.tsx");
  assert.ok(selectDemo.includes("fitStageUnderTrigger("), "the select demo frames its two triggers with it");
  assert.ok(selectDemo.includes("const TRIGGER = 123;") && selectDemo.includes("width={0.46}"), "at the width of their 0.46 m triggers: 123 design px, as wide as their board");
  assert.ok(source("../src/docs/examples/spatial-alert-demo.tsx").includes("distance: CAMERA.distance"), "the alert stack asks for the rule's place and scale at the distance its camera stands");
});

test("a board the camera carries stands where its size fills the stage: the distance a board asks, before the rule's limits", () => {
  // The gallery's viewer: a floating board the layer sets in front of the camera at a distance of its own. At
  // the dialog's own 1.2 m the view is 220px tall, and the viewer's board — a 220px stage over its rows — was
  // cut short and scrolled inside, its stage and nav under the fold.
  assert.ok(Math.abs(stageDistance(520, 300) - fitStage(520, 300).distance) < 1e-9, "a board the rule reaches at its own distance stands there");
  assert.ok(stageDistance(300, 200) < 1.3 && fitStage(300, 200).distance === 1.3, "a small board asks nearer than the rule stands");
  assert.ok(stageDistance(1200, 200) > 2.2 && fitStage(1200, 200).distance === 2.2, "a wide one farther");
  // At the distance it asks, a board fills the stage by the rule's share, at its own size.
  const view = (distance) => 2 * Math.tan((STAGE_FOV * Math.PI) / 360) * distance;
  assert.ok(Math.abs((480 * SPATIAL_METERS_PER_PX) / view(stageDistance(460, 480)) - 0.94) < 1e-9, "a tall one from top to bottom");
  assert.ok(Math.abs((1200 * SPATIAL_METERS_PER_PX) / (view(stageDistance(1200, 200)) * 1.7) - 0.94) < 1e-9, "a wide one across");
  // The gallery's demo stands the viewer there, for the tallest board its entries make and the dialog's margins,
  // and the board of the collection takes the rule's place and scale where it stands, measured.
  const demo = source("../src/docs/examples/spatial-gallery-demo.tsx");
  assert.ok(demo.includes("return stageDistance(GALLERY.viewerWidth, tallest + LAYER_RULE.dialog.margin.top + LAYER_RULE.dialog.margin.bottom);"), "the viewer stands where its board, margins and all, fills the stage");
  assert.ok(demo.includes("viewerDistance={viewerDistance}"), "and the demo tells the gallery so");
});

test("a board measured only where it stands is fitted where its camera was set for it", () => {
  // stage-measure.tsx carries the camera and the scene, so it is read as source: the measured row asks for the
  // rule's place and scale at the distance its camera already stands.
  const measure = source("../src/docs/spatial/stage-measure.tsx");
  assert.ok(measure.includes("const stage = row.size ? fitStage(row.size[0], row.size[1], { centre, distance }) : null;"), "the measured row takes the rule's place and scale at the distance its camera stands");
  const STAND = "[STAGE_WALL[0], 0.65, STAGE_WALL[2]]";
  assert.ok(measure.includes(`export const MEASURED_STAND: [number, number, number] = ${STAND};`), "the centre a measured board's camera is set for");
  const [x, y, z] = [STAGE_WALL[0], 0.65, STAGE_WALL[2]];
  // Wherever the rule lets a camera stand, it lifts no board above that centre: a camera set for it, whatever
  // size it was set for, and a board fitted for what it draws stand on the same centre.
  for (const distance of [1.3, 1.5, 1.8, 2.2]) {
    for (const [width, height] of [[1, 1], [300, 200], [460, 519], [760, 420], [784, 600], [2000, 2000], [300, 5000]]) {
      const stage = fitStage(width, height, { centre: [x, y, z], distance });
      assert.equal(stage.position[1], y, `${width}x${height} at ${distance} m stands where its camera looks`);
      assert.deepEqual(stage.target, [x, y, z]);
    }
  }
  // A taller lift is the rule's own: a board it lifts stands higher than the wall's centre.
  assert.ok(fitStage(300, 5000, { distance: 2.2 }).position[1] > STAGE_WALL[1], "the rule lifts a tall board off the wall's centre");
  // The demos that measure stand their cameras there, and fit their boards for what they draw at that distance.
  for (const name of ["spatial-gallery-demo", "spatial-character-info-demo"]) {
    const demo = source(`../src/docs/examples/${name}.tsx`);
    assert.ok(demo.includes("centre: MEASURED_STAND, distance: CAMERA.distance"), `${name}: the camera is set for the centre a measured board keeps`);
    assert.ok(demo.includes("<MeasuredBoard distance={CAMERA.distance}"), `${name}: the board takes the rule's place and scale for what it draws`);
    assert.ok(!demo.includes("position={["), `${name}: nothing of it is hand-placed`);
  }
});
