// The store's game layer: collecting, achievements, ranks and the saved state. Dependency-free.
// Run: pnpm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { ACHIEVEMENT_RULES, collect, emptyState, evaluate, isComplete, parseState, points, rankFor, serializeState, toggleStep, tryLook } from "../src/play/data/progress.ts";

const ctx = { total: 4, stepIds: ["a", "b"], groups: { games: ["g1", "g2"], spatial: ["s1"], films: [], apps: ["x"] }, materials: ["plastic", "glass", "paper"], palettes: ["village", "lantern"] };
const valid = { items: ["g1", "g2", "s1", "x"], steps: ["a", "b"], looks: ["material:plastic", "material:glass", "material:paper", "palette:village", "palette:lantern"] };
const ids = (r) => r.newly.join(",");

test("collecting is idempotent and never loses what is held", () => {
  let s = collect(emptyState(), "g1");
  assert.deepEqual(collect(s, "g1"), s);
  s = collect(s, "g2");
  assert.deepEqual(s.collected, ["g1", "g2"]);
});

test("achievements unlock once, in rule order, with the time given", () => {
  let r = evaluate(collect(emptyState(), "g1"), ctx, 1000);
  assert.equal(ids(r), "first-find");
  assert.equal(r.state.unlocked["first-find"], 1000);
  r = evaluate(collect(r.state, "g2"), ctx, 2000);
  assert.equal(ids(r), "collector,all-games", "half of four is two; a group completes when all its ids are held");
  assert.equal(r.state.unlocked["first-find"], 1000, "an unlocked one keeps its time");
  assert.equal(ids(evaluate(r.state, ctx, 3000)), "", "nothing twice");
});

test("an empty group never unlocks (films has no ids here)", () => {
  let s = emptyState();
  for (const id of valid.items) s = collect(s, id);
  const r = evaluate(s, ctx);
  assert.ok(!r.newly.includes("all-films"));
  assert.ok(r.newly.includes("completionist") && r.newly.includes("collector") && r.newly.includes("explorer") === false, "five cards are needed for Explorer, and there are four");
  assert.equal(isComplete(r.state, ctx), true);
});

test("trying every material and every palette unlocks their achievements, once each", () => {
  let s = emptyState();
  for (const m of ["plastic", "glass"]) s = tryLook(s, "material", m);
  assert.ok(!evaluate(s, ctx).newly.includes("all-materials"));
  s = tryLook(tryLook(s, "material", "paper"), "material", "paper");
  assert.equal(s.tried.length, 3, "a look is held once");
  assert.ok(evaluate(s, ctx).newly.includes("all-materials"));
  s = tryLook(tryLook(s, "palette", "village"), "palette", "lantern");
  assert.ok(evaluate(s, ctx).newly.includes("all-palettes"));
});

test("the quest, the video and the points", () => {
  let s = toggleStep(emptyState(), "a");
  assert.equal(ids(evaluate(s, ctx)), "quest-started");
  s = toggleStep(s, "b");
  const r = evaluate({ ...s, video: true }, ctx, 5);
  assert.ok(r.newly.includes("quest-complete") && r.newly.includes("film-buff"));
  assert.equal(points(r.state), ["quest-started", "quest-complete", "film-buff"].reduce((n, id) => n + ACHIEVEMENT_RULES.find((x) => x.id === id).points, 0));
  assert.equal(toggleStep(toggleStep(emptyState(), "a"), "a").steps.length, 0, "a step can be unticked");
});

test("every rule reports progress that matches its test", () => {
  for (const r of ACHIEVEMENT_RULES) {
    const p = r.progress(emptyState(), ctx);
    assert.ok(p.current >= 0 && p.current <= p.target, r.id);
    assert.equal(r.test(emptyState(), ctx), false, `${r.id} is locked at the start`);
  }
  assert.equal(new Set(ACHIEVEMENT_RULES.map((r) => r.id)).size, ACHIEVEMENT_RULES.length);
});

test("ranks climb with the share collected", () => {
  assert.deepEqual([0, 0.1, 0.3, 0.6, 0.8, 1].map(rankFor), ["Visitor", "Wanderer", "Explorer", "Collector", "Curator", "Goozz Master"]);
});

test("saved state round-trips and a malformed or stale value is dropped, never thrown", () => {
  const s = { ...collect(toggleStep(emptyState(), "a"), "g1"), video: true, chestSeen: true, tried: ["material:glass"], unlocked: { "first-find": 7 } };
  assert.deepEqual(parseState(serializeState(s), valid), s);
  assert.deepEqual(parseState(null, valid), emptyState());
  assert.deepEqual(parseState("{not json", valid), emptyState());
  const stale = parseState(JSON.stringify({ collected: ["g1", "gone", "g1"], steps: ["zzz"], unlocked: { nope: 1, "first-find": "x" }, video: "yes" }), valid);
  assert.deepEqual(stale, { collected: ["g1"], steps: [], video: false, tried: [], unlocked: {}, chestSeen: false });
});
