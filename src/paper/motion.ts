// Paper motion: the drawing is played back by the browser (SMIL + Web Animations); script only decides WHEN each piece
// starts. No module state here: the page's decisions (motion mode, pencil, features) come in through the context.
import { mix, rng } from "./color";
import { MOTION } from "./grain";
import { durationFor, kitMotionScale } from "./modes";
import type { PaperFeatures, PaperMotion, RGB } from "./types";

/** An element the painter has touched: extra fields live on the node itself, as in the prototype. */
export type PaperEl = HTMLElement & {
  __ppDrawn?: boolean;
  __ppSize?: string;
  __ppPending?: boolean;
  __ppKit?: Animation[] | null;
  __ppVis?: boolean;
  __ppSchedule?: (el: Element) => void;
  __pp?: boolean;
  __ppInit?: { motionCtl: { cancel(el: PaperEl): void; hold(el: PaperEl): void } };
  __ppArt?: string;   // the drawing it shows (a CSS url(...)), see showArt in painter.ts
  __ppRule?: { id: string; rule: CSSRule; users: Set<PaperEl> };
  __ppSheet?: { sheet: CSSStyleSheet; rules: Map<string, { id: string; rule: CSSRule; users: Set<PaperEl> }> };
};

/** What the painter hands over for one piece: its canvas motion data plus where it sits. */
export type PaintMotion = {
  W: number;
  H: number;
  dpr: number;
  rgba: ArrayLike<number>;
  d: ArrayLike<number>;
  sf: ArrayLike<number>;
  sb: ArrayLike<number>;
  line: RGB;
  pencil: RGB;
  hatch?: number;
};
export type PaintHandle = {
  mode: "enter" | "redraw";
  art: string;
  motion: PaintMotion;
  pad: number;
  cssW: number;
  cssH: number;
  area: number;
};

export type MotionContext = {
  motionOf(el: Element, cs: CSSStyleDeclaration): PaperMotion;
  pencilOf(el: Element, cs: CSSStyleDeclaration): boolean;
  can(): PaperFeatures;
  /** Shows a finished drawing (a CSS url(...)) on the piece. Default: the inline --pp-art. */
  show?(el: PaperEl, art: string): void;
};

const CHILD_AFTER = 0.8, STAGGER = 90;
/** Portalled / fixed pieces (sheet, dialog, popover, menu, toast, tooltip, select content): they slide in from off-screen, and the
 *  kit's entrance is held while they wait, so the IntersectionObserver would never see them: they are drawn at once, never made to wait. */
const OVERLAY = "[role=dialog],[role=alertdialog],[role=menu],[role=listbox],[role=tooltip],[data-radix-popper-content-wrapper],[data-radix-portal],[data-sonner-toast],[data-side]";
const overlayMemo = new WeakMap<Element, boolean>();   // decided once per element: the ancestor walk reads computed styles
export function isOverlay(el: Element): boolean {
  if (el.closest?.(OVERLAY)) return true;
  let v = overlayMemo.get(el);
  if (v === undefined) {
    v = false;
    if (typeof getComputedStyle === "function") for (let n: Element | null = el; n && n.nodeType === 1; n = n.parentElement) if (getComputedStyle(n)?.position === "fixed") { v = true; break; }
    overlayMemo.set(el, v);
  }
  return v;
}
const MARGIN = 48;   // room around the sheet for the pencil while it draws (CSS px)
const easeInOut = (t: number) => (1 - Math.cos(Math.PI * Math.min(1, Math.max(0, t)))) / 2;

function png(W: number, H: number, fill: (D: Uint8ClampedArray) => void): string {
  const c = document.createElement("canvas"); c.width = W; c.height = H;
  const g = c.getContext("2d")!; const im = g.createImageData(W, H); fill(im.data); g.putImageData(im, 0, 0);
  const url = c.toDataURL("image/png");
  c.width = c.height = 0;   // hand its memory back now (iOS Safari caps what all canvases may hold), see scratch2d in grain.ts
  return url;
}

function pencilSVG(color: RGB, line: RGB, k: number): string {   // a coloured pencil, tip at 0,0, lying up and to the right; k = device px per CSS px
  const c = `rgb(${color.map((v) => v | 0)})`, l = `rgb(${line.map((v) => v | 0)})`, ink = "rgb(59,42,46)";
  return `<g transform="scale(${k}) rotate(-48)" stroke="${ink}" stroke-width="0.9" stroke-linejoin="round">` +
    `<path d="M0 0 L11 -4.2 L11 4.2 Z" fill="#f2d2a2"/><path d="M0 0 L3.8 -1.45 L3.8 1.45 Z" fill="${l}" stroke="none"/>` +
    `<path d="M11 -4.2 H50 V4.2 H11 Z" fill="${c}"/><path d="M11 -1.4 H50" stroke="rgba(255,255,255,.45)" stroke-width="1.2"/>` +
    `<path d="M50 -4.2 H53.5 V4.2 H50 Z" fill="#c9c3c4"/><path d="M53.5 -4.2 H58 Q60 -4.2 60 -2 V2 Q60 4.2 58 4.2 H53.5 Z" fill="#f4a3b0"/></g>`;
}

/** The SVG that plays one drawing back (sheet, outline, pencil), as in the prototype. Returns an object URL. */
export function motionSVG(h: PaintHandle, dur: number, under: string | null = null, cartoon = true, withPencil = cartoon): string {
  const m = h.motion, { W, H } = m, n = W * H, r = MOTION.ramp, k = m.dpr, M = MARGIN * k;
  const N = cartoon ? Math.max(6, Math.round((dur / 1000) * MOTION.fps)) : Math.max(24, Math.round((dur / 1000) * 60));
  const S = Array.from({ length: N + 1 }, (_, i) => easeInOut(i / N) * (1 + r));
  const sheet = png(W, H, (D) => D.set(m.rgba));
  const outline = png(W, H, (D) => { for (let i = 0; i < n; i++) { const j = i * 4; D[j] = m.line[0]; D[j + 1] = m.line[1]; D[j + 2] = m.line[2]; D[j + 3] = Math.min(255, m.d[i] * 255); } });
  const time = png(W, H, (D) => { for (let i = 0; i < n; i++) { const j = i * 4; D[j] = m.sf[i] * 255; D[j + 1] = m.sb[i] * 255; D[j + 3] = 255; } });
  // where the pencil is at each step: the centre of what that step adds (outline first, then the colouring)
  const o1 = MOTION.outline[1], f1 = MOTION.fill[1];
  const sx = new Float64Array(N + 1), sy = new Float64Array(N + 1), sc = new Float64Array(N + 1);
  const binOf = (t: number) => { let lo = 1, hi = N; while (lo < hi) { const mid = (lo + hi) >> 1; if (S[mid] < t) lo = mid + 1; else hi = mid; } return lo; };
  for (let i = 0; i < n; i += 3) {
    const t = m.d[i] > 0.3 && m.sb[i] < o1 ? m.sb[i] : m.rgba[i * 4 + 3] > 40 ? m.sf[i] : Infinity; if (t === Infinity) continue;
    const b = binOf(t); sx[b] += i % W; sy[b] += (i / W) | 0; sc[b]++;
  }
  const th = ((m.hatch ?? 145) * Math.PI) / 180, zx = Math.cos(th) * 7 * k, zy = Math.sin(th) * 7 * k;
  const first = sc.findIndex((c) => c > 0);   // the pencil starts where the first stroke goes
  const pos: [number, number][] = [], which: number[] = [];
  let px = first > 0 ? sx[first] / sc[first] : W * 0.5, py = first > 0 ? sy[first] / sc[first] : 0;
  for (let i = 0; i <= N; i++) {
    const drawing = i > 0 && S[i - 1] < f1 + r;
    if (sc[i]) { px = sx[i] / sc[i]; py = sy[i] / sc[i]; }
    const fill = S[i] > o1 + r * 0.5, z = fill && drawing ? (i % 2 ? 1 : -1) : 0;   // scribbling back and forth along the strokes
    pos.push(drawing || i === 0 ? [px + z * zx, py + z * zy] : [px + 40 * k, py - 46 * k]);   // done: the pencil lifts off
    which.push(fill ? 1 : 0);
  }
  const keyT = Array.from({ length: N + 1 }, (_, i) => (i / N).toFixed(4)).join(";");
  const step = (vals: string[]) => `values="${vals.join(";")}" keyTimes="${keyT}" calcMode="discrete" dur="${dur}ms" fill="freeze"`;
  const R = rng(W * 7 + H);
  const boil = (amp: number) => !cartoon ? step(Array(N + 1).fill("0,0")) : step(Array.from({ length: N + 1 }, (_, i) => (i === N || S[i] > f1 ? "0,0" : `${((R() - 0.5) * amp * k).toFixed(2)},${((R() - 0.5) * amp * k).toFixed(2)}`)));
  const gate = (id: string, row: string) => `<filter id="${id}" x="0" y="0" width="1" height="1" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  ${row} 0 0 0"/><feComponentTransfer><feFuncA type="linear" slope="${-1 / r}" intercept="0"><animate attributeName="intercept" ${step(S.map((v) => (v / r).toFixed(3)))}/></feFuncA></feComponentTransfer></filter>`;
  const img = (href: string, extra = "") => `<image href="${href}" x="0" y="0" width="${W}" height="${H}" preserveAspectRatio="none" ${extra}/>`;
  const pencil = (i: number, col: RGB) => `<g opacity="0">${pencilSVG(col, m.line, k)}<animate attributeName="opacity" ${step(which.map((w, j) => (w === i && j < N && (j === 0 || S[j - 1] < f1 + r) ? "1" : "0")))}/>` +
    `<animateTransform attributeName="transform" type="translate" ${step(pos.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`))}/></g>`;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${h.cssW + MARGIN * 2}" height="${h.cssH + MARGIN * 2}" viewBox="${-M} ${-M} ${W + 2 * M} ${H + 2 * M}"><!--${Math.random()}--><defs>${gate("gf", "1 0")}${gate("gb", "0 1")}` +
    `<mask id="mf" maskUnits="userSpaceOnUse" x="0" y="0" width="${W}" height="${H}" style="mask-type:alpha">${img(time, 'filter="url(#gf)"')}</mask>` +
    `<mask id="mb" maskUnits="userSpaceOnUse" x="0" y="0" width="${W}" height="${H}" style="mask-type:alpha">${img(time, 'filter="url(#gb)"')}</mask></defs>` +
    (under ? img(under) : "") + `<g><animateTransform attributeName="transform" type="translate" ${boil(0.5)}/>${img(sheet, 'mask="url(#mf)"')}</g>` +
    `<g><animateTransform attributeName="transform" type="translate" ${boil(1.3)}/>${img(outline, 'mask="url(#mb)"')}</g>` +
    (withPencil ? `${pencil(0, mix(m.line, [40, 20, 30], 0.2))}${pencil(1, m.pencil)}` : "") + "</svg>";
  return URL.createObjectURL(new Blob([svg], { type: "image/svg+xml" }));
}

/* The kit's own entrance (a toast's pop, a dialog's bounce-in...) would otherwise play while the piece is still hidden,
   waiting for its turn: hold it, and let it play when the drawing starts, so both are seen together. Endless loops are left alone. */
function holdKit(el: PaperEl): void {   // called while the piece waits, every frame: an entrance can start late (e.g. on data-mounted)
  if (!el.getAnimations) return;
  const held = el.__ppKit || (el.__ppKit = []);
  for (const a of el.getAnimations()) {
    const eff = a.effect as KeyframeEffect | null;
    if (eff?.target === el && a.playState === "running" && !held.includes(a) && eff.getTiming().iterations !== Infinity) { a.pause(); held.push(a); }
  }
}
function releaseKit(el: PaperEl): void {
  el.__ppKit?.forEach((a) => { try { a.play(); } catch (e) { /* removed meanwhile */ } });
  el.__ppKit = null;
}

type Running = { h: PaintHandle; t0: number; dur: number; url: string; anims: Animation[]; timer: ReturnType<typeof setTimeout> };

/** Plays the queued drawings: one start per STAGGER per parent, a child waits until its container is mostly drawn. */
export function makeMotion(parentOf: (el: PaperEl) => PaperEl | null, ctx: MotionContext) {
  const pending = new Map<PaperEl, PaintHandle>(), running = new Map<PaperEl, Running>();
  const held = new Set<PaperEl>();   // hidden (data-pp-wait) before they have a drawing: disconnect() must show them again
  const lastStart = new WeakMap<object, number>();
  let raf = 0;
  const showArt = (el: PaperEl, art: string) => { if (ctx.show) ctx.show(el, art); else el.style.setProperty("--pp-art", art); };
  const motionWanted = (el: Element) => ctx.motionOf(el, getComputedStyle(el)) !== "none";
  const io = typeof IntersectionObserver === "function" ? new IntersectionObserver((es) => { es.forEach((e) => { (e.target as PaperEl).__ppVis = e.isIntersecting; }); kick(); }, { rootMargin: "0px 0px -6% 0px" }) : null;
  const progress = (el: PaperEl): number => { const a = running.get(el); if (a) return (performance.now() - a.t0) / a.dur; return pending.has(el) || el.hasAttribute("data-pp-wait") ? 0 : 1; };
  const finish = (el: PaperEl) => {
    const a = running.get(el); if (!a) return;
    running.delete(el); clearTimeout(a.timer); a.anims.forEach((x) => x.cancel());
    showArt(el, a.h.art); el.style.setProperty("--pp-pad", a.h.pad + "px"); el.removeAttribute("data-pp-drawing"); el.style.removeProperty("--pp-dur");
    setTimeout(() => URL.revokeObjectURL(a.url), 100);
  };
  const start = (el: PaperEl, h: PaintHandle, now: number) => {
    pending.delete(el); held.delete(el); el.__ppPending = false;
    const cs = getComputedStyle(el), style = ctx.motionOf(el, cs);
    const speed = (parseFloat(cs.getPropertyValue("--pp-speed")) || 1) * kitMotionScale(cs.getPropertyValue("--cz-motion-base"));   // --pp-speed: 2 = twice as slow (for reviewing motion)
    const old = h.mode === "redraw" ? /url\("?([^")]+)"?\)/.exec(el.__ppArt ?? el.style.getPropertyValue("--pp-art")) : null;   // the old drawing stays under the new one
    const dur = durationFor(h.area, h.mode) * speed;
    const url = motionSVG(h, dur, old ? old[1] : null, style === "cartoon", style === "cartoon" && ctx.pencilOf(el, cs));
    el.style.setProperty("--pp-dur", dur + "ms"); el.style.setProperty("--pp-art", `url(${url})`);
    el.style.setProperty("--pp-pad", h.pad + MARGIN + "px");   // the drawing SVG has room around it for the pencil
    // the kit's own transitions (its plastic shadow fading out) must not play in front of the drawing: off for one frame only,
    // so the kit's hover / press transitions keep working while it draws
    el.setAttribute("data-pp-snap", ""); requestAnimationFrame(() => requestAnimationFrame(() => el.removeAttribute("data-pp-snap")));
    el.setAttribute("data-paper-art", ""); el.setAttribute("data-pp-drawing", h.mode); el.removeAttribute("data-pp-wait"); releaseKit(el);
    // Web Animations, composited with whatever the kit animates (its own enter pops, hover scale, translate): never replaces them
    const anims: Animation[] = [];
    if (h.mode === "enter" && el.animate) {
      const [c0, c1] = MOTION.content;
      if (ctx.can().sweep) anims.push(el.animate([{ "--pp-c": 0 }, { "--pp-c": 1 }], { duration: dur * (c1 - c0), delay: dur * c0, easing: style === "cartoon" ? "steps(4, jump-end)" : "cubic-bezier(.3,0,.5,1)", fill: "both" }));
      if (style === "cartoon" && ctx.can().land) anims.push(el.animate([{ scale: "1", offset: 0 }, { scale: "1", offset: 0.8 }, { scale: "1.03 0.955", offset: 0.85 }, { scale: "0.985 1.025", offset: 0.91 }, { scale: "1.006 0.995", offset: 0.96 }, { scale: "1", offset: 1 }],
        { duration: dur, composite: "add", fill: "none" }));   // squash & stretch as the last stroke lands, on top of the kit's own scale
    }
    running.set(el, { h, t0: now, dur, url, anims, timer: setTimeout(() => finish(el), dur + 60) });
  };
  const tick = () => {
    raf = 0; const now = performance.now(); let waiting = false;
    for (const [el, h] of pending) {
      if (!el.isConnected) { pending.delete(el); continue; }
      if (h.mode === "enter") holdKit(el);
      if (io && !el.__ppVis && !isOverlay(el)) continue;   // below the fold: drawn when it scrolls into view
      waiting = true;
      const parent = parentOf(el); if (parent && progress(parent) < CHILD_AFTER) continue;
      const key: object = parent || document;
      if (now < (lastStart.get(key) || 0) + STAGGER) continue;
      lastStart.set(key, now); start(el, h, now);
    }
    if (waiting || running.size) raf = requestAnimationFrame(tick);
  };
  const kick = () => { if (!raf) raf = requestAnimationFrame(tick); };
  return {
    hold(el: PaperEl) {
      if (!el.__ppDrawn && !el.hasAttribute("data-paper-art") && motionWanted(el)) { el.setAttribute("data-pp-wait", ""); held.add(el); holdKit(el); }
    },
    add(el: PaperEl, h: PaintHandle) {
      pending.set(el, h); el.__ppPending = true;
      if (h.mode === "enter") { el.setAttribute("data-pp-wait", ""); held.add(el); holdKit(el); }
      if (io) io.observe(el); else el.__ppVis = true;
      kick();
    },
    cancel(el: PaperEl) {
      held.delete(el);   // the caller paints it now (or adds it again)
      if (pending.delete(el)) { el.__ppPending = false; releaseKit(el); }
      if (running.has(el)) finish(el);
    },
    disconnect() {
      io?.disconnect(); cancelAnimationFrame(raf);
      for (const el of [...running.keys()]) finish(el);
      for (const [el, h] of pending) {
        el.__ppPending = false; releaseKit(el);
        showArt(el, h.art); el.setAttribute("data-paper-art", ""); el.removeAttribute("data-pp-wait");
      }
      pending.clear();
      for (const el of held) { el.removeAttribute("data-pp-wait"); releaseKit(el); }   // held but never painted: show it, as plain paper CSS
      held.clear();
    },
  };
}
export type MotionController = ReturnType<typeof makeMotion>;

