// The painter's and the motion controller's lifecycle (src/paper/painter.ts, motion.ts), on a minimal fake DOM:
// dispose leaves nothing hidden, a second init sees the same elements again, and two inits never share state.
// Also the dark-sheet rule (sheetFor) the painter uses so grain never lights up under pale text.
import assert from "node:assert/strict";
import { test } from "node:test";
import { makeMotion } from "../src/paper/motion.ts";
import { initPaperPencil } from "../src/paper/painter.ts";
import { contrast, relL, sheetFor } from "../src/paper/contrast.ts";
import { PAPER } from "../src/paper/color.ts";

function fakeEl(extra = {}) {
  const attrs = new Map(), props = new Map();
  return {
    isConnected: true, nodeType: 1, offsetWidth: 0, offsetHeight: 0, dataset: {}, parentElement: null,
    setAttribute: (k, v) => attrs.set(k, String(v)), removeAttribute: (k) => attrs.delete(k), hasAttribute: (k) => attrs.has(k), getAttribute: (k) => attrs.get(k) ?? null,
    style: { setProperty: (k, v) => props.set(k, v), removeProperty: (k) => props.delete(k), getPropertyValue: (k) => props.get(k) ?? "" },
    matches: () => true, closest: () => null, getBoundingClientRect: () => ({ left: 0, top: 0, width: 0, height: 0 }),
    ...extra,
  };
}

function withGlobals(run) {
  const saved = {}, set = (k, v) => { saved[k] = Object.getOwnPropertyDescriptor(globalThis, k); Object.defineProperty(globalThis, k, { value: v, configurable: true, writable: true }); };
  const classes = new Set(), observed = [];
  const paperEl = fakeEl({ getAttribute: (k) => (k === "data-material" ? "paper" : null) });
  const watchedEls = [fakeEl(), fakeEl()];
  for (const e of watchedEls) e.closest = (sel) => (sel === "[data-material]" ? paperEl : null);
  const root = fakeEl({ querySelectorAll: () => watchedEls, classList: { add: (c) => classes.add(c), remove: (c) => classes.delete(c) } });
  set("document", { documentElement: root, querySelectorAll: () => watchedEls, createElement: () => fakeEl() });
  set("window", { devicePixelRatio: 1 });
  set("requestAnimationFrame", () => 1); set("cancelAnimationFrame", () => {});
  set("getComputedStyle", () => ({ getPropertyValue: () => "" }));
  set("ResizeObserver", class { observe(el) { observed.push(el); } unobserve() {} disconnect() {} });
  set("MutationObserver", class { observe() {} disconnect() {} });
  try { return run({ classes, observed, watchedEls, root }); }
  finally { for (const [k, d] of Object.entries(saved)) { if (d) Object.defineProperty(globalThis, k, d); else delete globalThis[k]; } }
}

test("makeMotion.disconnect() shows a piece that was held but never painted", () => {
  withGlobals(() => {
    const ctl = makeMotion(() => null, { motionOf: () => "cartoon", pencilOf: () => true, can: () => ({}) });
    const el = fakeEl();
    ctl.hold(el);
    assert.ok(el.hasAttribute("data-pp-wait"), "held: hidden until its turn");
    ctl.disconnect();
    assert.ok(!el.hasAttribute("data-pp-wait"), "disposed: no longer hidden");
  });
});

test("makeMotion: two controllers are independent, disconnecting one leaves the other's held pieces held", () => {
  withGlobals(() => {
    const a = makeMotion(() => null, { motionOf: () => "cartoon", pencilOf: () => true, can: () => ({}) });
    const b = makeMotion(() => null, { motionOf: () => "cartoon", pencilOf: () => true, can: () => ({}) });
    const ea = fakeEl(), eb = fakeEl();
    a.hold(ea); b.hold(eb);
    a.disconnect();
    assert.ok(!ea.hasAttribute("data-pp-wait"));
    assert.ok(eb.hasAttribute("data-pp-wait"), "b's piece is still held");
    b.disconnect();
    assert.ok(!eb.hasAttribute("data-pp-wait"));
  });
});

test("makeMotion: a piece handed to the painter (cancel) is no longer disconnect's to show", () => {
  withGlobals(() => {
    const ctl = makeMotion(() => null, { motionOf: () => "cartoon", pencilOf: () => true, can: () => ({}) });
    const el = fakeEl();
    ctl.hold(el); ctl.cancel(el); el.setAttribute("data-pp-wait", "");   // the painter re-holds it itself
    ctl.disconnect();
    assert.ok(el.hasAttribute("data-pp-wait"), "not in this controller's held set any more");
  });
});

test("initPaperPencil: a second init observes the same elements again after dispose", () => {
  withGlobals(({ observed, watchedEls }) => {
    const off1 = initPaperPencil();
    assert.equal(observed.filter((e) => e === watchedEls[0]).length, 1);
    off1();
    const off2 = initPaperPencil();
    assert.equal(observed.filter((e) => e === watchedEls[0]).length, 2, "re-observed (the old __pp flag skipped it)");
    off2();
  });
});

test("initPaperPencil: dispose clears __pp, data-pp-wait and the element's links to the init", () => {
  withGlobals(({ watchedEls }) => {
    const off = initPaperPencil();
    const el = watchedEls[0];
    el.__pp = true; el.setAttribute("data-pp-wait", "");
    assert.ok(el.__ppSchedule && el.__ppInit, "watched");
    off();
    assert.equal(el.__pp, undefined);
    assert.ok(!el.hasAttribute("data-pp-wait"));
    assert.equal(el.__ppSchedule, undefined);
    assert.equal(el.__ppInit, undefined);
    off();   // idempotent
  });
});

test("initPaperPencil: two inits do not share a controller; .pp-motion stays until the last one is disposed", () => {
  withGlobals(({ classes, watchedEls }) => {
    const off1 = initPaperPencil(), c1 = watchedEls[0].__ppInit;
    const off2 = initPaperPencil(), c2 = watchedEls[0].__ppInit;
    assert.ok(c1 && c2 && c1 !== c2 && c1.motionCtl !== c2.motionCtl, "own controller per init");
    assert.ok(classes.has("pp-motion"));
    off1();
    assert.ok(classes.has("pp-motion"), "the other init still paints");
    off2();
    assert.ok(!classes.has("pp-motion"), "nothing paints: the hide rule must not stay on");
  });
});

test("sheetFor: light palettes keep the cream paper, dark palettes get a dark sheet so grain cannot light up under pale text", () => {
  const lightFill = [250, 220, 225], lanternFill = [54, 48, 80], lanternSurface = [44, 39, 64], lightSurface = [255, 245, 232];
  assert.deepEqual(sheetFor(lightFill, lightSurface), PAPER);
  const sheet = sheetFor(lanternFill, lanternSurface), text = [243, 231, 201];
  assert.ok(relL(sheet) < relL(lanternFill), "darker than the face");
  assert.ok(contrast(sheet, text) >= contrast(lanternFill, text), "bare grain reads at least as well as the face");
  assert.ok(contrast(PAPER, text) < 4.5, "the old cream specks failed under Lantern text (this is what the dark sheet fixes)");
});
