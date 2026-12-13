// The scoreboard: the rule words of .gz-scoreboard (components.css 405-428) held to the stylesheet; the sizes in the rule's
// ems; the arithmetic of the score block; the component's wiring by source. Run:
// node --import ./tests/resolve-ts.mjs --test tests/spatial-scoreboard.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { plastic } from "./kit-css.mjs";
import { SCOREBOARD, SCOREBOARD_TONE, scoreWidth } from "../src/spatial/scoreboard-state.ts";

const component = readFileSync(new URL("../src/spatial/components/spatial-scoreboard.tsx", import.meta.url), "utf8");

test("the card is the rule's padding, border and radius", () => {
  plastic.declares(".gz-scoreboard", "padding: var(--gz-space-2) var(--gz-space-4)", "border: var(--gz-border-thick) solid var(--gz-outline)", "border-radius: var(--gz-radius-lg)");
  plastic.declares(".gz-scoreboard", "font-weight: 900", "color: var(--gz-text)");
  plastic.declares(".gz-scoreboard__row", "gap: var(--gz-space-3)");
});

test("the names and the scores are the rule's ems, the score block at least 3.2em, 0.15em apart", () => {
  plastic.declares(".gz-scoreboard__name", "font-size: 1.1em", "text-transform: uppercase");
  plastic.declares(".gz-scoreboard__score", "font-size: 1.5em", "min-width: 3.2em", "gap: 0.15em");
  assert.deepEqual({ ...SCOREBOARD }, { nameEm: 1.1, scoreEm: 1.5, scoreMinEm: 3.2, scoreGapEm: 0.15 });
});

test("the names' tones: primary for home, info for away", () => {
  plastic.declares(".gz-scoreboard__name", "color: var(--gz-primary)");
  plastic.declares('.gz-scoreboard__name[data-tone="info"]', "color: var(--gz-info)");
  assert.deepEqual({ ...SCOREBOARD_TONE }, { home: "primary", away: "info" });
});

test("a score block is never narrower than 3.2em of its font, and wider when its content is", () => {
  assert.equal(scoreWidth(40, 24), 3.2 * 24, "a short score: the minimum");
  assert.equal(scoreWidth(120, 24), 120, "a long score: its own width");
});

test("the component is wired to the bump of each score, the card face and a live status, and is a world piece", () => {
  assert.match(component, /const homeBump = reduced \? 1 : bumpScale\(t, homeChangedAt\);/);
  assert.match(component, /useSpatialChangedAt\(home\.score, \{ t, frame, given: home\.changedAt \}\)/);
  assert.match(component, /<SpatialSurface size=\{\[faceW \* px\(1\), faceH \* px\(1\)\]\} tone="surface" finish="card" relief="raised" radius=\{tokens\.radius\.lg\}/);
  assert.match(component, /useSpatialNote\(id \?\? "scoreboard", live && !frame \? "status" : "text"/);
  assert.match(component, /useSpatialPlacement\(box, lift, position, px\(1\)\)/);
});

test("the component writes no colour literal and exports one name", () => {
  assert.doesNotMatch(component, /#[0-9a-fA-F]{3,8}\b|rgba?\(|getContext\(|linear-gradient|radial-gradient/);
  assert.deepEqual(component.match(/export \{[^}]*\};/g), ["export { SpatialScoreboard };"]);
});
