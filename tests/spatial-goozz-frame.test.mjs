// The goozz frame is the kit's SpatialClock under the 2D name: the component file re-exports it and names nothing else,
// its entry is in "Motion & video" and its title names the component it exports. Run:
// node --import ./tests/resolve-ts.mjs --test tests/spatial-goozz-frame.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const component = readFileSync(new URL("../src/spatial/components/spatial-goozz-frame.tsx", import.meta.url), "utf8");
const entry = readFileSync(new URL("../src/docs/entries/spatial-goozz-frame.ts", import.meta.url), "utf8");

test("the component is the SpatialClock, under the frame's name, and nothing else", () => {
  assert.match(component, /import \{ SpatialClock \} from "\.\.\/clock";/);
  assert.match(component, /const SpatialGoozzFrame = SpatialClock;/);
  assert.deepEqual(component.match(/export \{[^}]*\};/g), ["export { SpatialGoozzFrame };"], "one export statement, last");
  assert.equal(component.trimEnd().split("\n").at(-1), "export { SpatialGoozzFrame };");
});

test("the entry is in Motion & video, third from the top of the section, and its title names the component", () => {
  assert.match(entry, /title: "Spatial Goozz Frame"/);
  assert.match(entry, /section: "Motion & video"/);
  assert.match(entry, /order: 20/);
  assert.match(entry, /props: \[[\s\S]*name: "time"[\s\S]*name: "children"/);
});

test("the entry says what a frame does not reach across the canvas", () => {
  assert.match(entry, /React context does not cross an R3F `<Canvas>`/);
});
