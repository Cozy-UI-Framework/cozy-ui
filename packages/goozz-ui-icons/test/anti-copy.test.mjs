// The anti-copy guard: no Goozz icon is a copy of a Lucide icon, within a tolerance, except the trivial shapes on the
// exemption list. Lucide's path data is read from the devDependency at test time and never written into this repo.
// Needs node_modules (lucide); run with pnpm test.
import { test } from "node:test";
import assert from "node:assert/strict";
import { icons as lucide } from "lucide";
import { ICONS, pascalName } from "../src/icons/index.ts";
import { findCopies, margins, nodeToPath, TOLERANCE, TRIVIAL_SHAPES } from "../src/anti-copy.ts";
import { flatten } from "../src/path.ts";

const base = { aliases: [], tags: ["test"], category: "world", style: "plain", tint: [], provenance: "test" };

test(`no icon is a copy of any of Lucide's ${Object.keys(lucide).length} icons (mean < ${TOLERANCE.mean}, max < ${TOLERANCE.max} grid units)`, () => {
  assert.deepEqual(findCopies(ICONS, lucide), []);
  for (const m of margins(ICONS, lucide, pascalName)) {
    console.log(`${m.icon} vs Lucide ${m.reference}: mean ${m.mean.toFixed(2)}, max ${m.max.toFixed(2)}${m.exempt ? " (trivial shape, exempt)" : ""}`);
  }
});

test("the exemption list holds only trivial shapes, each with its reason, and is needed", () => {
  for (const [name, reason] of Object.entries(TRIVIAL_SHAPES)) {
    assert.ok(reason.length > 10, `${name}: give the reason`);
    const icon = ICONS.find((i) => i.name === name);
    if (!icon) continue;
    assert.equal(icon.style, "plain", `${name}: only plain icons can be trivial`);
    assert.ok(icon.line.length <= 2 && icon.tint.length === 0, `${name}: a trivial shape has one or two strokes and no tint`);
  }
  // Without the list, the guard does flag them: any 24-grid x or chevron lands on Lucide's lines.
  const flagged = new Set(findCopies(ICONS, lucide, {}).map((f) => f.icon));
  assert.ok(flagged.has("x") && flagged.has("chevron-down"), `flagged without exemptions: ${[...flagged].join(", ")}`);
  for (const name of flagged) assert.ok(name in TRIVIAL_SHAPES, `${name} is flagged and not a trivial shape`);
});

test("the guard catches a traced copy, a traced copy with details added, and a path copied as written", () => {
  const house = lucide.House.map(nodeToPath);
  // Traced: every point moved by 0.15 and the curves rewritten as polylines.
  const traced = house.flatMap((d) => flatten(d).map((poly) => poly.map(([x, y], i) => `${i ? "L" : "M"}${(x + 0.15).toFixed(2)} ${(y - 0.15).toFixed(2)}`).join("")));
  const nudged = { ...base, name: "fake-house", line: traced };
  assert.deepEqual(findCopies([nudged], { House: lucide.House }).map((f) => f.kind), ["near copy"]);
  const added = { ...base, name: "fake-house-2", line: [...traced, "M15.5 6.6V3.8h2.2v4.6", "M8 14h2"] };
  assert.deepEqual(findCopies([added], { House: lucide.House }).map((f) => f.kind), ["contained"]);
  const same = { ...base, name: "fake-heart", line: lucide.Heart.map(nodeToPath) };
  assert.deepEqual(findCopies([same], { Heart: lucide.Heart }).map((f) => f.kind), ["same path"]);
});
