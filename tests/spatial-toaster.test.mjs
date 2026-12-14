// The kit's toast and toaster (toast-state.ts, components/spatial-toaster.tsx) held against the 2D one
// (src/components/ui/sonner.tsx: an unstyled sonner wearing the .gz-toast skin) and the rule that draws the
// board: the four faces --tone is set to, the room and the lip of the board, the entrance of the rule, the
// stacking and the timers sonner keeps (the kit's rule styles only the board itself), and the way a board is
// let go here, where a swipe has no drag.
// Run: pnpm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { glass, kitPlays, plastic, theme } from "./kit-css.mjs";
import { LAYER_LOOK, LAYER_RULE } from "../src/spatial/layer-rule.ts";
import { resolveSpatialLayerMotion, resolveSpatialSurface } from "../src/spatial/material.ts";
import { resolveTextStyle } from "../src/spatial/text-style.ts";
import { reduceToasts, toastPlaces, TOAST, TOAST_EMPTY_STACK } from "../src/spatial/toast-state.ts";
import { SPATIAL_DEFAULT_PALETTE as palette, SPATIAL_TOKEN_DEFAULTS as tokens } from "../src/spatial/tokens.ts";

const source = (path) => readFileSync(new URL(path, import.meta.url), "utf8");
const twoD = source("../src/components/ui/sonner.tsx");
const glyphs2D = source("../src/components/ui/glyphs.tsx");
const spatial = source("../src/spatial/components/spatial-toaster.tsx");
const entry = source("../src/docs/entries/spatial-toaster.ts");
const demo = source("../src/docs/examples/spatial-toaster-demo.tsx");
/** A component's source without its comments: what it says is what it does. */
const code = (text) => text.replace(/\/\/.*$/gm, "").replace(/\/\*[^]*?\*\//g, "");

/** sonner's own source, where the lockfile has it: the stacking and the timers are its, not the kit rule's. */
const sonnerPath = new URL("../node_modules/sonner/dist/index.mjs", import.meta.url);
const sonner = existsSync(sonnerPath) ? readFileSync(sonnerPath, "utf8") : null;

const add = (title, over = {}) => ({ type: "add", id: "t1", title, variant: "default", ...over });
const awake = (over = {}) => ({ ...TOAST_EMPTY_STACK, toasts: [{ id: "t1", title: "Ripe", description: null, variant: "default", duration: TOAST.lifetime, remaining: TOAST.lifetime, leaving: false, left: 0 }], ...over });

test("the numbers are the ones the 2D toaster and .gz-toast are drawn with, in plastic and under Liquid Glass", () => {
  // The 2D toaster hangs the stack at the top centre, a gap between its boards, in the four skins.
  assert.ok(twoD.includes('position="top-center"'), "the stack hangs at the top centre");
  assert.ok(twoD.includes("gap={10}"), "the boards stand a gap of 10px apart");
  assert.ok(twoD.includes("toast: \"gz-toast\"") && twoD.includes("success: \"gz-toast--success\""), "the boards wear the kit's classes");
  // The board: the rule's room, its thick outline, its radius, the satin dome over --tone, and its shadow with the dark lip and the drop.
  plastic.declares(
    ".gz-toast",
    "display: flex",
    "align-items: center",
    "gap: var(--gz-space-3)",
    "width: min(360px, calc(100vw - 32px))",
    "padding: var(--gz-space-3) var(--gz-space-4)",
    "border: var(--gz-border-thick) solid var(--gz-outline)",
    "border-radius: var(--gz-radius-lg)",
    "background: var(--gz-shadow-plastic), var(--tone, var(--gz-surface))",
    "color: var(--gz-text)",
    "font-size: var(--gz-font-size-sm)",
    "box-shadow: var(--gz-shadow-rim), inset 0 -4px 0 rgb(0 0 0 / 0.07), 0 6px 0 var(--gz-outline), 0 16px 16px -8px var(--gz-contact)",
  );
  // What the floating layer makes of it: the room round the content, the edges kept free, and the drop.
  assert.deepEqual(
    [LAYER_RULE.toast.padding.top, LAYER_RULE.toast.padding.right, LAYER_RULE.toast.padding.bottom, LAYER_RULE.toast.padding.left],
    [tokens.space["3"], tokens.space["4"], tokens.space["3"], tokens.space["4"]],
  );
  assert.deepEqual([LAYER_RULE.toast.width, LAYER_RULE.toast.margin.top, LAYER_RULE.toast.margin.left], [360, 16, 16]);
  assert.deepEqual([LAYER_LOOK.toast.finish, LAYER_LOOK.toast.depth, LAYER_LOOK.toast.shade], ["toast", 6, null], "the solid drop is 6px of --gz-outline, and the face keeps the shade to itself");
  // The words, the second line and the glyph's box, as the rule sets them.
  plastic.declares(".gz-toast [data-title]", "font-size: var(--gz-font-size-md)");
  plastic.declares(".gz-toast [data-description]", "color: var(--gz-text-muted)");
  plastic.declares(".gz-toast [data-icon]", "width: 32px", "height: 32px");
  assert.deepEqual(resolveTextStyle(tokens, "body"), { size: tokens.font.sizeMd, weight: tokens.font.weightRegular, lineHeight: tokens.font.lineHeight }, "the title is size-md on the toast's own line");
  assert.deepEqual(resolveTextStyle(tokens, "small").size, tokens.font.sizeSm, "the description is size-sm");
  assert.ok(spatial.includes("const ICON_PX = 32;"), "the glyph's box is the rule's 32px");
  // The four faces --tone is set to, and the plain board that sets none.
  plastic.declares(".gz-toast--success", "--tone: var(--gz-tint-success)");
  plastic.declares(".gz-toast--warning", "--tone: var(--gz-tint-info)");
  plastic.declares(".gz-toast--error", "--tone: var(--gz-tint-danger)");
  assert.ok(spatial.includes('success: "tint-success"') && spatial.includes('info: "tint-info"') && spatial.includes('warning: "tint-info"') && spatial.includes('error: "tint-danger"') && spatial.includes('default: "surface"'), "the kinds are cut from the tints the classes set, the plain board from --gz-surface");
  const skin = resolveSpatialSurface({ ...palette, isGlass: false, material: "plastic", scheme: "light", reducedTransparency: false }, "tint-success", "rest");
  assert.equal(skin.face, palette.tintSuccess, "a tint tone is the pale face --tone names, not the status colour itself");
  assert.equal(skin.fg, palette.text, "and the words stay --gz-text on it");
  // Under Liquid Glass the board is glass that keeps --tone at --gz-glass-board.
  glass.declares(".gz-toast", "border-width: 0", "background: var(--gz-glass-sheen), color-mix(in srgb, var(--tone, var(--gz-surface)) var(--gz-glass-board), transparent)");
  const tinted = resolveSpatialSurface({ ...palette, isGlass: true, material: "glass", scheme: "light", reducedTransparency: false }, "tint-info", "rest");
  assert.equal(tinted.face, palette.tintInfo, "glass keeps the tint itself");
  assert.equal(tinted.fillAlpha, tokens.glass.board, "at the share the glass board keeps");
});

test("the boards of the stack stand where sonner stands them, and show themselves as many as sonner shows", () => {
  assert.equal(TOAST.gap, 10, "the gap the 2D Toaster sets");
  assert.equal(TOAST.visible, 3, "sonner shows three");
  assert.equal(TOAST.lifetime, 4000, "sonner's lifetime");
  assert.equal(TOAST.unmount, 200, "sonner keeps a board on stage for its exit");
  const height = (id) => 60 + Number(id.slice(1)) * 10;
  const stackOf = (...ids) => ({ ...TOAST_EMPTY_STACK, toasts: ids.map((id) => ({ id, title: id, description: null, variant: "default", duration: TOAST.lifetime, remaining: 1000, leaving: false, left: 0 })) });
  // Expanded: the heights of the toasts before it, and a gap each (sonner: heightIndex * gap + toastsHeightBefore).
  const places = toastPlaces(stackOf("t0", "t1", "t2", "t3"), (toast) => height(toast.id));
  assert.deepEqual(places.map((place) => place.expandedOffset), [0, 70, 150, 240], "each board stands past the heights and the gaps before it");
  // Collapsed: a gap per board before it; the front's board hides the rest.
  assert.deepEqual(places.map((place) => place.collapsedOffset), [0, TOAST.gap, 2 * TOAST.gap, 3 * TOAST.gap]);
  // sonner's data-front and data-visible: index 0 is the front; three are shown, the rest wait.
  assert.deepEqual(places.map((place) => place.front), [true, false, false, false]);
  assert.deepEqual(places.map((place) => place.visible), [true, true, true, false]);
  // A toast that has left takes no room from the stack: the boards behind close up over it at once.
  const leaving = stackOf("t0", "t1", "t2").toasts.map((toast) => (toast.id === "t0" ? { ...toast, leaving: true } : toast));
  assert.deepEqual(toastPlaces({ ...stackOf(), toasts: leaving }, (toast) => (toast.leaving ? 0 : height(toast.id)))[2].expandedOffset, 90, "the gap and the heights before it, the leaver's height gone");
});

test("the boards come in on the rule's timing, and the layer plays it: the toaster names no animation but the spinner's", () => {
  // 2D squashes only the width (sonner measures a toast as it mounts); the 3D board has no such measure and pops whole.
  plastic.declares('[data-sonner-toast][data-mounted="true"].gz-toast', "animation: gz-toast-in var(--gz-motion-slow) var(--gz-motion-ease-out)");
  const in_ = kitPlays("gz-pop var(--gz-motion-slow) var(--gz-motion-ease-out)");
  assert.equal(in_.durationMs, tokens.motion.slow, "the toast's entrance is timed on --gz-motion-slow, where a popover's is on --gz-motion-base");
  assert.equal(resolveSpatialLayerMotion("toast").enter.durationMs, tokens.motion.slow);
  // sonner closes a toast its own way; the kit styles no exit for it, and the layer plays the kit's fade-out.
  assert.equal(resolveSpatialLayerMotion("toast").exit.fill, "forwards");
  // The only animation the component names itself is the loading glyph's, as the 2D SpinnerGlyph spins it: by the
  // class gz-icon-spin, which reduced motion holds still.
  assert.match(glyphs2D, /"gz-icon-spin"/, "the 2D glyph spins by its class");
  plastic.declares(".gz-icon-spin", "animation: gz-spin 0.9s linear infinite");
  assert.equal(kitPlays("gz-spin 0.9s linear infinite").durationMs, 900);
  assert.deepEqual(code(spatial).match(/gz-[a-z-]+/g), ["gz-spin"], "gz-spin 0.9s linear infinite is the one shorthand the toaster names; the entrance is the layer's");
  assert.ok(code(spatial).includes('useSpatialLoop(kitAnimation("gz-spin 0.9s linear infinite"), undefined, item.variant === "loading")'), "only the loading glyph turns");
});

test("a toast is made at the front with its full run, ages only while its timer runs, and closes itself when the run is over", () => {
  // A new toast stands in front of the stack, whatever was there.
  let stack = reduceToasts(TOAST_EMPTY_STACK, add("Rice is ripe"));
  assert.equal(stack.toasts.length, 1);
  assert.equal(stack.toasts[0].remaining, TOAST.lifetime, "its full run before it");
  stack = reduceToasts(stack, add("Rain coming", { variant: "warning", duration: 2000 }));
  assert.deepEqual(stack.toasts.map((toast) => toast.title), ["Rain coming", "Rice is ripe"]);
  assert.equal(stack.toasts[0].remaining, 2000);
  // The clock moves it: a beat off the run of every toast that is awake.
  const aged = reduceToasts(stack, { type: "tick", ms: TOAST.beat });
  assert.deepEqual(aged.toasts.map((toast) => toast.remaining), [2000 - TOAST.beat, TOAST.lifetime - TOAST.beat]);
  // Expanding changes only the pause: the toasts it held are the ones it was given.
  const settled = reduceToasts(aged, { type: "hover", on: true });
  assert.equal(settled.toasts, aged.toasts, "the toasts are not touched by the pause");
  assert.equal(settled.expanded, true);
  assert.equal(reduceToasts(aged, { type: "tick", ms: 0 }), aged);
  // sonner pauses every timer while the stack is expanded, and while the document is hidden.
  const held = reduceToasts(aged, { type: "hide", on: true });
  assert.equal(reduceToasts(held, { type: "tick", ms: 1000 }), held, "a hidden document holds every run");
  const open = reduceToasts(aged, { type: "hover", on: true });
  assert.equal(reduceToasts(open, { type: "tick", ms: 1000 }).toasts[1].remaining, aged.toasts[1].remaining, "a pointer resting on the stack holds every run");
  // Past its run the toast closes itself, exactly as a dismissed one does.
  let dying = awake();
  dying = reduceToasts(dying, { type: "tick", ms: TOAST.lifetime - 1 });
  assert.equal(dying.toasts[0].leaving, false, "not a beat before");
  dying = reduceToasts(dying, { type: "tick", ms: 1 });
  assert.equal(dying.toasts[0].leaving, true, "at the beat its run ends on");
  assert.equal(dying.toasts.length, 1, "and it stays on stage for its exit");
  // The exit is not a timer: it runs its unmount whatever the pauses do.
  const exiting = reduceToasts(dying, { type: "hover", on: true });
  const gone = reduceToasts(exiting, { type: "tick", ms: TOAST.unmount });
  assert.deepEqual(gone.toasts, [], "dropped once the exit has had its time");
  // A loading toast, and one given duration Infinity, never time out (sonner keeps both).
  const forever = reduceToasts(TOAST_EMPTY_STACK, add("Working", { variant: "loading" }));
  assert.equal(reduceToasts(forever, { type: "tick", ms: 60000 }), forever);
  const endless = reduceToasts(TOAST_EMPTY_STACK, add("Stays", { duration: Infinity }));
  assert.equal(reduceToasts(endless, { type: "tick", ms: 60000 }), endless);
});

test("a toast is let go by id or all at once, and the stack closes up over it while it plays its exit", () => {
  let stack = { ...TOAST_EMPTY_STACK, toasts: [awake().toasts[0], { ...awake({}).toasts[0], id: "t2", remaining: 500, duration: 500 }] };
  // One id: that toast leaves, the other keeps its run.
  const one = reduceToasts(stack, { type: "dismiss", id: "t1" });
  assert.deepEqual(one.toasts.map((toast) => [toast.id, toast.leaving]), [["t1", true], ["t2", false]]);
  // With no id, every toast leaves (sonner's toast.dismiss()).
  const all = reduceToasts(stack, { type: "dismiss" });
  assert.deepEqual(all.toasts.map((toast) => toast.leaving), [true, true]);
  assert.equal(reduceToasts(one, { type: "dismiss", id: "missing" }), one, "a dismissal of nobody changes nothing");
  // An already leaving toast is left as it is.
  assert.equal(reduceToasts(one, { type: "dismiss", id: "t1" }), one);
});

test("the board is the floating layer's, hung where the 2D Toaster hangs the stack, and the pointer reads it as sonner does", () => {
  // One board for every kind of floating layer: the toaster's board is a SpatialLayer of kind toast.
  assert.ok(spatial.includes('<SpatialLayer') && spatial.includes('kind="toast"'), "the board is a SpatialLayer of kind toast");
  assert.ok(spatial.includes("tone={FACE[item.variant]}"), "the kind is the face the layer is cut from");
  assert.ok(spatial.includes('size={{ width, height }}'), "as wide as the rule cuts it, as tall as its words");
  assert.ok(spatial.includes('side="top"') && spatial.includes('align="center"'), "at the top centre, as position=\"top-center\" stands the stack");
  assert.ok(spatial.includes("margin={{ top: rule.margin.top + at.offset }}"), "the rule's edge room beneath, the stack's place above it");
  assert.ok(spatial.includes("const width = rule.width;"), "the width is the rule's 360px, not a number of its own");
  // Collapsed, a board behind the front is drawn the front's height (sonner: height: var(--front-toast-height)).
  assert.ok(spatial.includes("const height = place.front || at.expanded ? ownHeight : frontHeight > 0 ? frontHeight : ownHeight;"), "the front board and an expanded one are their own height");
  // The pointer: resting on a board expands the stack, pressing one lets it go.
  assert.ok(code(spatial).includes("onPointerDown: (event) => {"), "the board takes the pointer");
  assert.ok(code(spatial).includes("onClose(item.id);"), "a press lets the toast go — the stand-in here for sonner's swipe");
  assert.ok(code(spatial).includes("onPointerOver: () => onHover(true)") && code(spatial).includes("onPointerOut: () => onHover(false)"), "resting on a board expands the stack");
  // The glyphs of the kinds, as the 2D Toaster's icons are: rice, info, rain (never red), close, spinner.
  for (const [kind, glyph] of [["success", "rice"], ["info", "info"], ["warning", "rain"], ["error", "close"], ["loading", "spinner"]]) {
    assert.ok(spatial.includes(`${kind}: { glyph: "${glyph}"`), `${kind} is the ${glyph} glyph`);
  }
  assert.ok(spatial.includes('glyph={glyph.glyph} tone={glyph.tone} size={ICON_PX}'), "the glyph is drawn in the rule's 32px box");
  // The words are SpatialText's, in the rule's type: the title size-md, the second line --gz-text-muted.
  assert.ok(spatial.includes('<SpatialText variant="body"'), "the title is the size-md line");
  assert.ok(spatial.includes('<SpatialText variant="small" tone="muted"'), "the description is size-sm in --gz-text-muted");
  // The one stack the app's toasts share, as sonner keeps one: toast() says a thing, the toaster mounted once says it.
  assert.ok(code(spatial).includes("Object.assign((title: string, options?: SpatialToastOptions) => show(\"default\", title, options)"), "toast() itself, and a kind for each");
  for (const kind of ["success", "info", "warning", "error", "loading"]) {
    assert.ok(spatial.includes(`${kind}: (title: string, options?: SpatialToastOptions) => show("${kind}", title, options)`), `toast.${kind} is the 2D one's`);
  }
  assert.ok(spatial.includes("dismiss: (id?: string) => dispatch({ type: \"dismiss\", id })"), "toast.dismiss(id), or every toast with none");
  assert.ok(spatial.includes("React.useSyncExternalStore(subscribe, () => stack, () => TOAST_EMPTY_STACK)"), "the toaster reads the one stack");
  assert.ok(spatial.includes("window.setInterval(() => dispatch({ type: \"tick\", ms: TOAST.beat }), TOAST.beat)"), "its clock moves in whole beats");
  assert.ok(spatial.includes('dispatch({ type: "hide", on: document.hidden })'), "sonner's pause on a hidden document is kept");
  // The arithmetic is the state module's; the component keeps no number of the stack of its own.
  assert.ok(!/heightIndex|\btoastsBefore\b|0\.05/.test(code(spatial)), "the offsets are toast-state.ts's");
  // The look is typed nowhere here: no colour, no shadow, no mesh of the board.
  assert.ok(!/<mesh\b|<planeGeometry|new THREE\.|createFace|extrudeShape/.test(code(spatial)), "the toaster builds nothing of its own: SpatialLayer does");
  assert.ok(code(spatial).includes("dispatch({ type: \"add\", id, title, description: options?.description, variant, duration: options?.duration })"), "what toast() is given is what the stack is told");
});

test("a board is laid out on the row the layer really cuts, as wide as .gz-toast is on the view it stands in", () => {
  // .gz-toast: width min(360px, calc(100vw - 32px)). On a view narrower than its 360px the board is what the view
  // has left inside its own margins, and the words wrap in what is left of that.
  plastic.declares(".gz-toast", "width: min(360px, calc(100vw - 32px))");
  assert.equal(LAYER_RULE.toast.margin.left + LAYER_RULE.toast.margin.right, 32, "the 32px the rule keeps is the view's two margins of 16px");
  const face = spatial.slice(spatial.indexOf("function Face("), spatial.indexOf("/** One board of the stack"));
  const lay = code(spatial.slice(spatial.indexOf("function layOut("), spatial.indexOf("/** The board a row makes")));
  // The bug this holds: the words were placed in the board's own coordinates, on a face that stands in the row
  // the rule pads — 16px in from the board's edge — so they began 16px past where the rule puts them and ran
  // 16px past the board's padding, cut off by the window. And they were measured for the rule's 360px on a board
  // the layer had cut narrower.
  assert.ok(face.includes("const frame = useSpatialFrame();"), "the face reads the row the layer gives it");
  assert.ok(face.includes("layOut(frame.width, item, glyph, tokens, measure)"), "and lays its words out on that width");
  assert.ok(!code(face).includes("rule.width"), "never on the rule's own width, which the board does not always have");
  assert.ok(lay.includes('const wordsX = glyph ? ICON_PX + tokens.space["3"] : 0;'), "the words begin a glyph and the rule's gap in from the row's edge (.gz-toast: display flex, gap var(--gz-space-3))");
  assert.ok(lay.includes("const wordsWidth = Math.max(0, width - wordsX);"), "and have the rest of the row to wrap in");
  assert.ok(lay.includes("const row = Math.max(glyph ? ICON_PX : 0, title.height + (description?.height ?? 0));"), "the row is the taller of its glyph and its words (.gz-toast: align-items: center)");
  assert.ok(face.includes("boardHeight(laid.row, spatialBorderPx(\"toast\", colors.isGlass, tokens))"), "the board is the row, the rule's room round it and its border");
  // The face is placed by the row's frame, whole, as every other piece the window holds is: a scroller's frame counts
  // from the top-left corner of what it holds, so a bare surface on it stands on that corner, off the board.
  assert.ok(face.includes("position={frame.place({ x: 0, y: 0, width: frame.width, height: frame.height })}"), "the face covers the row the layer cut, from its corner");
  // The boards are mounted oldest first: a layer opened later stands over the ones before it, so the newest board
  // is the one in front, as sonner's z-index has it (toasts.length - index), and each keeps its place in the stack.
  const mount = code(spatial.slice(spatial.indexOf("{stackState.toasts"), spatial.indexOf("export { SpatialToaster, toast };")));
  assert.ok(mount.includes(".reverse()") && mount.includes("const place = places[index];"), "the newest board opens last and stands in front");
  // The face tells the stack how tall that made the board, as sonner takes a toast's height once it is measured;
  // until then the board stands on what the rule's own width makes.
  assert.ok(face.includes("if (laid) onMeasure(item.id, ownHeight);"), "the board's height is the one its face measured");
  assert.ok(spatial.includes("const ownHeight = measured ?? estimate;"), "and an estimate on the rule's width until then");
  // How far the boards stand from the camera is the app's to say, as a dialog's and a sheet's is.
  assert.ok(spatial.includes("distance?: number;") && spatial.includes("distance={distance}"), "the toaster stands as far in front of the camera as it is told");
  // The demo stands the stack where the console stands: the page shows a toast the size it keeps beside what the scene shows.
  assert.match(demo, /<SpatialToaster distance=\{2\.1\} \/>/);
});

test("sonner's own numbers are the ones the lockfile pins", (t) => {
  if (!sonner) {
    t.skip("sonner is not installed here: the pinned constants are asserted in the test above");
    return;
  }
  assert.match(sonner, /TOAST_LIFETIME = 4000/, "the lifetime TOAST keeps");
  assert.match(sonner, /VISIBLE_TOASTS_AMOUNT = 3/, "the toasts the stack shows");
  assert.match(sonner, /TIME_BEFORE_UNMOUNT = 200/, "the exit TOAST.unmount gives a board");
  assert.match(sonner, /const isFront = index === 0/, "the front board is index 0");
  assert.match(sonner, /const isVisible = index \+ 1 <= visibleToasts/, "as many show as TOAST.visible keeps");
});

test("the docs page says what the toaster is and what it is still missing", () => {
  assert.match(entry, /section: "Feedback"/);
  assert.match(entry, /slug: "spatial-toaster"/);
  assert.match(demo, /SpatialDemoFrame/, "the demo stands on the frame every Spatial demo shares");
  assert.match(demo, /<SpatialToaster/, "the demo mounts the toaster once");
  // Said plainly: the flips, the swipe, the reading and the easing the 2D stack has that this one has not.
  for (const gap of [
    "The stack is eased nowhere",
    "A collapsed board behind the front is drawn the front's height, and stands right way up",
    "no swipe",
    "The mirror gives a toast no node",
  ]) {
    assert.ok(entry.includes(gap), `the page says: ${gap}`);
  }
  assert.ok(entry.includes("--achievement"), "the page says the achievement toast of the game kit is not carried");
});
