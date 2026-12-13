// Paper painter: binds the canvas painter to the DOM. Every DOM access stays inside a function, so importing this
// module on the server is safe (prerender): nothing is painted until initPaperPencil runs in the browser.
import { clamp, jitterColor, mix, rng, shade, toRGB } from "./color";
import { CTA_CONTRAST, labelSafe, sheetFor } from "./contrast";
import { paintPencil } from "./grain";
import { detectFeatures, kitMotionScale, resolveMotionMode, resolvePencilShown } from "./modes";
import { makeMotion, type MotionController, type PaperEl } from "./motion";
import type { FeatureEnv, PaperFeatures, PaperMotion, PaperOptions, RGB, RGBA } from "./types";

type TargetOptions = {
  lift?: number;
  kind?: "button";
  label?: boolean;   // the content is a label on a strong fill: solve the label zone like a button (focus pass + labelSafe)
  ink?: number;
  pressure?: number;
  under?: number;
  pale?: boolean;
  tint?: number;
  pad?: number;
};

// [selector, options]: which components are painted, and how
export const TARGETS: ReadonlyArray<readonly [string, Readonly<TargetOptions>]> = [
  [".cz-button:not(.cz-button--ghost)", { lift: 6, kind: "button", ink: 0.9, pressure: 1.9, under: 0.55 }],
  [".cz-card, .cz-dialog, .cz-popover, .cz-toast, .cz-iteminfo, .cz-daily, .cz-menu, .cz-sheet, .cz-alert, .cz-gauge", { lift: 6, pale: true, tint: 0.42, ink: 0.55 }],
  [".cz-craft__recipe, .cz-quests__row, .cz-ach__badge, .cz-daily__tile, .cz-dialogue__choice, .cz-orders__note, .cz-reward__item", { lift: 4, pale: true, tint: 0.2, ink: 0.6 }],
  [".cz-slot, .cz-currency", { lift: 0, pale: true, tint: 0.28, ink: 0.6 }],
  [".cz-badge, .cz-status--pill, .cz-character__level, .cz-dialogue__name", { lift: 2, ink: 0.7, label: true, under: 0.55 }],
  [".cz-timer__fill, .cz-gauge__bar-fill", { lift: 0, pad: 2 }],
];
const ALL = TARGETS.map((t) => t[0]).join(",");
let uid = 1;

function optionsFor(el: Element): Readonly<TargetOptions> | null {
  for (const [sel, o] of TARGETS) if (el.matches(sel)) return o;
  return null;
}
function inPaper(el: Element): boolean {
  const m = el.closest("[data-material]");
  return !!m && m.getAttribute("data-material") === "paper";
}
const rgb3 = (c: RGBA): RGB => [c[0], c[1], c[2]];
/** A CSS colour token read through the browser (so var() and color-mix() resolve); the fallback when it is transparent. */
function resolveVar(el: HTMLElement, name: string, fallback: RGB): RGB {
  const p = document.createElement("i"); p.style.cssText = `position:absolute;visibility:hidden;color:var(${name}, transparent)`; el.appendChild(p);
  const c = getComputedStyle(p).color; p.remove(); const rgb = toRGB(c); return rgb[3] > 0.05 ? rgb3(rgb) : fallback;
}

function paint(el: PaperEl, ctx: InitState): void {
  const motionCtl = ctx.motionCtl;
  const o = optionsFor(el); if (!o) return;
  const r = el.getBoundingClientRect(); const w = el.offsetWidth, h = el.offsetHeight; if (w < 4 || h < 4) return;
  el.setAttribute("data-paper-raw", ""); const cs = getComputedStyle(el); const bg = toRGB(cs.backgroundColor); const rr = parseFloat(cs.borderTopLeftRadius) || 12; el.removeAttribute("data-paper-raw");
  const surface = resolveVar(el, "--cz-surface", [250, 240, 232]);
  let fill: RGB = bg[3] > 0.2 ? rgb3(bg) : surface;
  if (o.tint) { const tone = resolveVar(el, "--cz-secondary", [244, 195, 207]); fill = mix(fill, tone, o.tint); }
  if (o.kind === "button") fill = mix(fill, [255, 255, 255], 0.06);
  const pencil = resolveVar(el, "--cz-outline", [140, 90, 104]);
  const line = o.kind === "button" ? mix(fill, [60, 24, 36], 0.65) : mix(shade(fill, -0.66), pencil, 0.35);   // border: darker, so it reads clearly
  const wallVar = resolveVar(el, o.kind === "button" ? "--wall" : "--cz-surface-wall", mix(fill, [120, 60, 70], 0.3));
  const wall = o.kind === "button" ? mix(wallVar, shade(fill, -0.3), 0.55) : mix(shade(wallVar, -0.06), surface, 0.35);
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  // randomness: CSS hands each element a position in four co-prime cycles (2,3,5,7 -> 210 combinations, see paper.css);
  // that picks its own pencil out of the box: a slightly different hue/chroma/lightness, hand pressure and stroke angle.
  const num = (n: string) => parseFloat(cs.getPropertyValue(n)) || 0;
  const c1 = num("--pp-r2"), c2 = num("--pp-r3"), c3 = num("--pp-r5"), c4 = num("--pp-r7");
  const J = rng(1 + c1 * 1 + c2 * 2 + c3 * 6 + c4 * 30 + (num("--pp-seed") | 0) * 210);
  const sg = () => J() * 2 - 1;
  const amt = cs.getPropertyValue("--pp-random").trim() === "" ? 1 : num("--pp-random");
  fill = jitterColor(fill, sg() * 7 * amt, sg() * 0.12 * amt, sg() * 0.025 * amt);
  const ink = clamp(cs.getPropertyValue("--pp-ink").trim() ? num("--pp-ink") : (o.ink ?? 1), 0.1, 1);
  const hatch = 145 + sg() * 5 * amt, pressure = clamp((o.pressure ?? (o.pale ? 1.5 : 1.7)) + sg() * 0.08 * amt, 0.3, 2);
  const seed = Number(el.dataset.paperSeed || (el.dataset.paperSeed = String(uid++ * 7919 + c1 * 13 + c2 * 101 + c3 * 1009 + c4 * 10007)));
  const key = `${w}x${h}|${fill.map((x) => x | 0)}|${o.kind}|${ink}`, size = `${w}x${h}`;
  if (el.dataset.paperKey === key && (el.hasAttribute("data-paper-art") || el.__ppPending)) return;
  // motion: the first time a component shows up it is drawn in front of you; a new colour at the same size is drawn over the old one
  const mode: "enter" | "redraw" | null = !motionCtl || motionOf(el, cs, ctx.motionDefault) === "none" ? null : !el.__ppDrawn ? "enter" : el.__ppSize === size ? "redraw" : null;
  let focus: { x: number; y: number; w: number; h: number } | null = null;
  const labelled = o.kind === "button" || !!o.label;
  if (labelled) {   // what the CTA wraps: its label / icon, measured where they actually sit
    const rg = document.createRange(); rg.selectNodeContents(el); const cr = rg.getBoundingClientRect();
    if (cr.width > 2 && cr.height > 2) focus = { x: (cr.left - r.left) * (w / r.width), y: (cr.top - r.top) * (h / r.height), w: cr.width * (w / r.width), h: cr.height * (h / r.height) };
  }
  // the label's contrast target: the CSS token, or the 6:1 default
  const ctaTarget = parseFloat(cs.getPropertyValue("--cz-paper-cta-contrast")) || CTA_CONTRAST;
  const { canvas, pad, lift, motion } = paintPencil(w, h, { fill, line, wall, radius: Math.min(rr, h / 2), lift: o.lift ?? 0, pale: !!o.pale, dpr, seed, pad: o.pad ?? 5, hatch, pressure, ink, under: o.under, paper: sheetFor(fill, surface), focus, focusFill: focus ? labelSafe(fill, rgb3(toRGB(cs.color)), ctaTarget) : null, timed: !!mode });
  const art = `url(${canvas.toDataURL("image/png")})`;
  if (motionCtl) motionCtl.cancel(el);
  el.style.setProperty("--pp-pad", pad + "px"); el.style.setProperty("--pp-lift", lift + "px");
  if (getComputedStyle(el).position === "static") el.style.position = "relative";
  el.dataset.paperKey = key; el.__ppDrawn = true; el.__ppSize = size;
  if (mode && motion) motionCtl?.add(el, { mode, art, motion, pad, cssW: w + pad * 2, cssH: h + pad * 2 + lift, area: w * h });
  else { el.style.setProperty("--pp-art", art); el.setAttribute("data-paper-art", ""); el.removeAttribute("data-pp-wait"); }
}

// ---------------------------------------------------------------- page state and the browser's features
/** Everything one initPaperPencil call owns: disposing one init never touches another's controller or defaults. */
type InitState = { motionCtl: MotionController; motionDefault: PaperMotion; pencilDefault: boolean };
let activeInits = 0;
let features: PaperFeatures | null = null;

/** What the browser can play, detected once. A missing feature drops only that piece; the art always paints. */
function can(): PaperFeatures {
  if (features) return features;
  const env: FeatureEnv = {
    smil: typeof SVGAnimateElement !== "undefined",
    supports: typeof CSS !== "undefined" && CSS.supports ? (p, v) => CSS.supports(p, v) : undefined,
    objectUrl: typeof URL !== "undefined" && !!URL.createObjectURL,
    registerProperty: typeof CSS !== "undefined" && "registerProperty" in CSS,
    additiveAnimation: (() => { try { return typeof KeyframeEffect !== "undefined" && new KeyframeEffect(null, [], { composite: "add" }).composite === "add"; } catch (e) { return false; } })(),
  };
  features = detectFeatures(env);
  return features;
}

/** Which motion this element gets: 'cartoon' (default: on twos, a pencil draws, line boil, lands with squash & stretch),
 *  'draw' (the same drawing order, smooth, no pencil, no landing) or 'none'.
 *  Opt in / out, most specific wins: data-pp-motion on the element or an ancestor > --pp-motion in CSS (inherited)
 *  > initPaperPencil(root, { motion }) (the default for the page).
 *  Always off with prefers-reduced-motion, and off when the kit's own motion is switched off (--cz-motion-base: 0ms). */
function motionOf(el: Element, cs: CSSStyleDeclaration, pageDefault: PaperMotion): PaperMotion {
  const reduced = typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
  return resolveMotionMode({
    canDraw: can().draw,
    reduced,
    kitScale: kitMotionScale(cs.getPropertyValue("--cz-motion-base")),
    attr: el.closest("[data-pp-motion]")?.getAttribute("data-pp-motion"),
    cssVar: cs.getPropertyValue("--pp-motion").trim(),
    pageDefault,
  });
}
/** Show the pencil while it draws (cartoon only)? data-pp-pencil="show | none" on the element or an ancestor > --pp-pencil
 *  in CSS > initPaperPencil(root, { pencil }) (default: shown). Off, the drawing plays exactly the same, without the pencil. */
function pencilOf(el: Element, cs: CSSStyleDeclaration, pageDefault: boolean): boolean {
  return resolvePencilShown({
    attr: el.closest("[data-pp-pencil]")?.getAttribute("data-pp-pencil"),
    cssVar: cs.getPropertyValue("--pp-pencil").trim(),
    pageDefault,
  });
}
/** motion true = "cartoon", false = "none", undefined = the default ("none") */
function normalizeMotion(m: PaperOptions["motion"]): PaperMotion {
  if (m === undefined || m === false) return "none";   // off by default: opt in with { motion: "draw" | "cartoon" }
  if (m === true) return "cartoon";
  return m;
}

/**
 * Paints every component under `root` (default: the document) that sits in a data-material="paper" scope, and keeps
 * painting as they change. Returns dispose(). No-op on the server.
 */
export function initPaperPencil(root?: Document | Element, options: PaperOptions = {}): () => void {
  if (typeof document === "undefined") return () => {};
  const r: Document | Element = root ?? document;
  const top: Element = "documentElement" in r ? r.documentElement : r;
  const state = {} as InitState;
  state.pencilDefault = options.pencil !== false;
  state.motionDefault = normalizeMotion(options.motion);   // per element: data-pp-motion / --pp-motion
  const queue = new Set<Element>(); let raf = 0;
  const watched = new Set<PaperEl>();   // this init's elements (not a flag on the node: a second init must see them again)
  const parentOf = (el: PaperEl): PaperEl | null => { const p = el.parentElement?.closest<PaperEl>(ALL) ?? null; return p && inPaper(p) ? p : null; };
  state.motionCtl = makeMotion(parentOf, { motionOf: (el, cs) => motionOf(el, cs, state.motionDefault), pencilOf: (el, cs) => pencilOf(el, cs, state.pencilDefault), can });   // always there: a page can default to none and opt elements in
  const motionCtl = state.motionCtl;
  activeInits++;
  // .pp-motion hides unpainted pieces so they can be drawn in: only when motion is on. Off (the default), nothing is ever held hidden,
  // and the head snippet's class (PAPER_BOOT) is taken off again.
  if (state.motionDefault === "none") document.documentElement.classList.remove("pp-motion"); else document.documentElement.classList.add("pp-motion");
  (window as Window & { __ppReady?: boolean }).__ppReady = true;   // see the <head> snippet (PAPER_BOOT)
  const flush = () => {   // a few elements per frame, so the page never freezes while the pencils work
    raf = 0; const t0 = performance.now();
    for (const el of queue) {
      queue.delete(el);
      if (el.isConnected) { if (inPaper(el)) paint(el as PaperEl, state); else { el.removeAttribute("data-paper-art"); (el as HTMLElement).style.removeProperty("--pp-art"); } }
      else if (watched.delete(el as PaperEl)) ro.unobserve(el);   // gone from the page: let go of it
      if (performance.now() - t0 > 24) break;
    }
    if (queue.size) raf = requestAnimationFrame(flush);
  };
  const schedule = (el: Element) => { queue.add(el); if (!raf) raf = requestAnimationFrame(flush); };
  const ro = new ResizeObserver((es) => es.forEach((e) => schedule(e.target)));
  const watch = (node: Element) => {
    const el = node as PaperEl;
    if (!watched.has(el)) { watched.add(el); el.__ppInit = state; ro.observe(el); el.__ppSchedule = schedule; if (inPaper(el)) motionCtl.hold(el); }
    schedule(el);
  };
  const scan = (n: Node) => {
    if (n.nodeType !== 1) return;
    const e = n as Element;
    if (e.matches(ALL)) watch(e);
    e.querySelectorAll(ALL).forEach((x) => watch(x));
  };
  scan(top);
  const mo = new MutationObserver((ms) => {
    for (const m of ms) {
      if (m.type === "childList") m.addedNodes.forEach((n) => scan(n));
      else if (m.attributeName === "data-material" || m.attributeName === "data-palette") document.querySelectorAll(ALL).forEach((x) => watch(x));
      else if (m.target instanceof Element && !m.target.hasAttribute("data-paper-raw") && m.attributeName !== "data-paper-art" && m.attributeName !== "style") {
        const t = m.target.closest(ALL); if (t) schedule(t);
      }
    }
  });
  mo.observe(top, {
    subtree: true, childList: true, attributes: true,
    attributeFilter: ["class", "data-state", "data-selected", "aria-selected", "aria-pressed", "disabled", "data-rarity", "data-material", "data-palette", "data-today", "data-big"],
  });
  document.fonts?.ready.then(() => document.querySelectorAll(ALL).forEach((x) => schedule(x)));
  let disposed = false;
  return () => {
    if (disposed) return; disposed = true;
    mo.disconnect(); ro.disconnect(); cancelAnimationFrame(raf); queue.clear();
    motionCtl.disconnect();   // painted pieces keep their art; pieces still waiting for their turn are shown
    for (const el of watched) { delete el.__pp; if (el.__ppSchedule === schedule) delete el.__ppSchedule; if (el.__ppInit === state) delete el.__ppInit; el.removeAttribute("data-pp-wait"); }
    watched.clear();
    if (--activeInits <= 0) { activeInits = 0; document.documentElement.classList.remove("pp-motion"); }   // nothing paints any more: .pp-motion would hide what is left unpainted
  };
}

/** Draws these components again, in front of the viewer (every painted component under root when no element is given). */
export function replayPaper(root?: Document | Element): void {
  if (typeof document === "undefined") return;
  const r: Document | Element = root ?? document;
  const els: Element[] = "matches" in r && r.matches(ALL) ? [r] : [...r.querySelectorAll(ALL)];
  for (const node of els) {
    const el = node as PaperEl, motionCtl = el.__ppInit?.motionCtl;   // the init that watches it
    motionCtl?.cancel(el);
    el.__ppDrawn = false; delete el.dataset.paperKey; el.removeAttribute("data-paper-art"); el.style.removeProperty("--pp-art");
    motionCtl?.hold(el); el.__ppSchedule?.(el);
  }
}
