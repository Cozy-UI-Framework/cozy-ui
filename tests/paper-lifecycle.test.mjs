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
    const off1 = initPaperPencil(undefined, { motion: "draw" }), c1 = watchedEls[0].__ppInit;
    const off2 = initPaperPencil(undefined, { motion: "draw" }), c2 = watchedEls[0].__ppInit;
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

test("makeMotion: a portalled overlay is drawn although the IntersectionObserver never sees it (sheet sliding in from off-screen)", () => {
  // The deadlock: the piece is held (data-pp-wait, hidden; its slide-in paused), tick() waited for __ppVis, the sheet sat at
  // x = 1312 in a 1280 px viewport and never intersected. Overlays must not wait for the observer.
  const frames = [], el = fakeEl({ closest: (sel) => (sel.includes("role=dialog") ? {} : null), animate: undefined });
  const lazy = fakeEl();   // a card below the fold: still waits for the observer
  const canvas = () => ({ width: 0, height: 0, getContext: () => ({ createImageData: (W, H) => ({ data: new Uint8ClampedArray(W * H * 4) }), putImageData() {} }), toDataURL: () => "data:image/png;base64,AA==" });
  const saved = {};
  const set = (k, v) => { saved[k] = Object.getOwnPropertyDescriptor(globalThis, k); Object.defineProperty(globalThis, k, { value: v, configurable: true, writable: true }); };
  set("IntersectionObserver", class { observe() {} disconnect() {} });   // never reports anything
  set("requestAnimationFrame", (f) => frames.push(f)); set("cancelAnimationFrame", () => {});
  set("getComputedStyle", () => ({ getPropertyValue: () => "", position: "static" }));
  set("document", { createElement: canvas });
  const objectUrl = URL.createObjectURL; URL.createObjectURL = () => "blob:x"; URL.revokeObjectURL = () => {};
  try {
    const ctl = makeMotion(() => null, { motionOf: () => "cartoon", pencilOf: () => false, can: () => ({}) });
    const art = { W: 2, H: 2, dpr: 1, rgba: new Uint8Array(16), d: new Float32Array(4), sf: new Float32Array(4), sb: new Float32Array(4), line: [0, 0, 0], pencil: [0, 0, 0] };
    const handle = { mode: "enter", art: "url(x)", motion: art, pad: 5, cssW: 12, cssH: 12, area: 4 };
    ctl.hold(el); ctl.add(el, handle); ctl.hold(lazy); ctl.add(lazy, handle);
    assert.ok(el.hasAttribute("data-pp-wait"), "held while it waits");
    const t0 = performance.now(); while (performance.now() - t0 < 120) { /* past the stagger window */ }
    for (let i = 0; i < 3 && frames.length; i++) frames.shift()();
    assert.ok(!el.hasAttribute("data-pp-wait"), "the overlay is shown and drawing");
    assert.equal(el.__ppPending, false);
    assert.ok(lazy.hasAttribute("data-pp-wait") && lazy.__ppPending, "below the fold still waits for the observer");
    ctl.disconnect();
  } finally {
    URL.createObjectURL = objectUrl;
    for (const [k, d] of Object.entries(saved)) { if (d) Object.defineProperty(globalThis, k, d); else delete globalThis[k]; }
  }
});

test("initPaperPencil: motion is off by default, nothing is held hidden and the head snippet's .pp-motion is taken off", () => {
  withGlobals(({ classes, watchedEls }) => {
    classes.add("pp-motion");   // PAPER_BOOT put it there before first paint
    const off = initPaperPencil();
    assert.ok(!classes.has("pp-motion"), "default: no hide rule");
    for (const el of watchedEls) assert.ok(!el.hasAttribute("data-pp-wait"), "default: nothing waits for a drawing");
    off();
    const on = initPaperPencil(undefined, { motion: "draw", pencil: false });
    assert.ok(classes.has("pp-motion"), "opt in: pieces may wait for their drawing");
    on();
    assert.ok(!classes.has("pp-motion"));
  });
});

test("the docs' Paper motion choice maps to painter options, off by default", async () => {
  const { paperOptionsFor, isPaperMotionChoice } = await import("../src/docs/site/paper-motion.ts");
  assert.deepEqual(paperOptionsFor("off"), { motion: "none", pencil: false });
  assert.deepEqual(paperOptionsFor("draw"), { motion: "draw", pencil: false });
  assert.deepEqual(paperOptionsFor("pencil"), { motion: "cartoon", pencil: true });
  assert.ok(!isPaperMotionChoice("cartoon") && isPaperMotionChoice("off"));
  const menu = (await import("node:fs")).readFileSync(new URL("../src/docs/site/MaterialMenu.tsx", import.meta.url), "utf8");
  assert.match(menu, /hasMotionChoice &&/, "the choice is shown only while Paper is the material");
  assert.match(menu, /Paper motion/);
  const rt = (await import("node:fs")).readFileSync(new URL("../src/docs/site/PaperRuntime.tsx", import.meta.url), "utf8");
  assert.match(rt, /prefers-reduced-motion/);
  assert.match(rt, /\[choice\]/, "the painter is started again when the choice changes");
});
