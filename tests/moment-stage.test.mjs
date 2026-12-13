// The docs' live moment previews (cut-in, skill charge, banner, confetti, flash) are one-shot: a moment's clock starts at
// mount and the moment leaves an empty stage when it ends. A stage that mounted it at page load was already empty when it
// scrolled into view (in every material), until Replay was pressed. The stage must mount the moment only while it is on
// screen, and play it again by itself. Dependency-free: the stage is a React file, so it is read as text.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

const stage = readFileSync(new URL("../src/docs/examples/moment-stage.tsx", import.meta.url), "utf8");
const replay = stage.slice(stage.indexOf("export function ReplayStage"), stage.indexOf("export function ScrubStage"));

test("a live moment preview is mounted only while its stage is on screen", () => {
  assert.match(replay, /new IntersectionObserver\(/, "the stage watches itself");
  assert.match(replay, /\{live && <React\.Fragment key=\{run\}>\{children\}<\/React\.Fragment>\}/, "children mount only while live, keyed by the run");
  assert.match(replay, /typeof IntersectionObserver === "undefined"/, "without an observer the moment simply plays");
});

test("the preview plays again after it has ended, and Replay still restarts it", () => {
  assert.match(replay, /setTimeout\(\(\) => setRun\(\(r\) => r \+ 1\), \(duration \+ LOOP_REST\) \* 1000\)/, "a timer remounts the moment after its duration plus a rest");
  assert.match(replay, /prefers-reduced-motion: reduce/, "reduced motion shows the end state and does not loop");
  assert.match(replay, /onClick=\{\(\) => setRun\(\(r\) => r \+ 1\)\}/, "the Replay button bumps the run");
});
