// Paper painter: binds the canvas painter to the DOM. Every DOM access stays inside a function, so importing this
// module on the server is safe (prerender): nothing is painted until initPaperPencil runs in the browser.
import { clamp, jitterColor, mix, rng, shade, toRGB } from "./color";
import { CTA_CONTRAST, labelSafe, relL, sheetFor } from "./contrast";
import { paintPencil, type PaintOptions, type PaperMotionData } from "./grain";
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
  solid?: boolean;   // a strong colour that is not a button (a checked box, the selected toggle...): its outline and wall are the button's, from its own colour
  light?: number;    // mix the colour toward white first: a sunken field's own colour is darker than the sheet around it, and the pencil on it must stay light
  bg?: boolean;      // the element cannot hold a ::before (input, textarea): the art is its own background, with no room for a lift or a pad
  frame?: boolean;   // a form control's frame (an unticked box, a switch or slider track, a select): on a dark sheet it is drawn in a lighter pencil, as a field's is
};

// [selector, options]: which components are painted, and how. The first entry that matches wins, so a state (selected, checked,
// highlighted) is listed before the component it belongs to. Each entry is a kind of surface:
//   sheet   a big pale sheet on a clay wall         tile   a card, row or tile in a list      field  a sunken input, tray or track
//   strong  a colour (button, badge, checked box, selected tab) with a label or mark on it      bar    the fill of a gauge, bar or range
const sel = (...c: string[]) => c.join(", ");
const SHEET: Readonly<TargetOptions> = { lift: 6, pale: true, tint: 0.42, ink: 0.55 };
const TILE: Readonly<TargetOptions> = { lift: 4, pale: true, tint: 0.2, ink: 0.6 };
const FIELD: Readonly<TargetOptions> = { lift: 0, pale: true, tint: 0.1, ink: 0.35, light: 0.4, pad: 3 };
const STRONG: Readonly<TargetOptions> = { lift: 2, ink: 0.7, label: true, under: 0.55, solid: true };
const MARK: Readonly<TargetOptions> = { lift: 2, ink: 0.75, under: 0.55, solid: true, pad: 3 };   // a strong colour without a label: a checked box, a dot, a thumb
const SKEL: Readonly<TargetOptions> = { lift: 0, pale: true, ink: 0.45, pad: 2 };   // a loading placeholder: sunken, quiet
const BAR: Readonly<TargetOptions> = { lift: 0, pad: 2 };
export const TARGETS: ReadonlyArray<readonly [string, Readonly<TargetOptions>]> = [
  [".gz-button:not(.gz-button--ghost)", { lift: 6, kind: "button", ink: 0.9, pressure: 1.9, under: 0.55 }],
  // ---- states: the colour the kit gives them is the colour they are drawn in
  [sel(".gz-toggle[data-state=\"on\"]", ".gz-checkbox[data-state=\"checked\"]", ".gz-switch[data-state=\"checked\"]", ".gz-calendar__day[data-selected]", ".gz-calendar__day[data-today]",
    ".gz-inventory__tab[aria-selected=\"true\"]", ".gz-shop__tab[aria-selected=\"true\"]", ".gz-craft__tab[aria-selected=\"true\"]", ".gz-ranks__tab[aria-selected=\"true\"]", ".gz-radio-card:has([data-state=\"checked\"])"), STRONG],
  [sel(".gz-menu__item[data-highlighted]", ".gz-accordion__trigger[data-state=\"open\"]"), { lift: 0, pale: true, tint: 0.4, ink: 0.6, pad: 2 }],
  // ---- sheets and containers
  [".gz-card, .gz-dialog, .gz-popover, .gz-toast, .gz-iteminfo, .gz-daily, .gz-menu, .gz-sheet, .gz-alert, .gz-gauge", SHEET],
  [sel(".gz-accordion__item", ".gz-table-wrap", ".gz-inventory", ".gz-character", ".gz-gallery", ".gz-calendar", ".gz-cal", ".gz-dialogue", ".gz-gamemenu__panel", ".gz-map__panel",
    ".gz-skill__panel", ".gz-skill__sheet", ".gz-skill__stage", ".gz-dt__board", ".gz-craft__bench", ".gz-quests__detail", ".gz-rwd", ".gz-clock", ".gz-ranks__spot", ".gz-chart", ".gz-scoreboard", ".gz-gameshell__panel", ".gz-tcard__front", ".gz-tcard__back"), { ...SHEET, lift: 5 }],
  [sel(".gz-craft__recipe", ".gz-quests__row", ".gz-ach__badge", ".gz-daily__tile", ".gz-dialogue__choice", ".gz-orders__note", ".gz-reward__item", ".gz-gallery__card", ".gz-perks__card", ".gz-shop__item",
    ".gz-buffs__buff", ".gz-gamemenu__row", ".gz-radio-card", ".gz-cal__item", ".gz-character__attr", ".gz-purchase__item", ".gz-purchase__need", ".gz-purchase__total", ".gz-ranks__step",
    ".gz-ranks__row", ".gz-map__chip", ".gz-map__fab", ".gz-map__results", ".gz-map__panel-close", ".gz-map__zoom", ".gz-minimap__zoom", ".gz-craft__job", ".gz-dialogue__next",
    ".gz-dialogue__portrait", ".gz-orders__portrait", ".gz-orders__refresh", ".gz-quests__back", ".gz-calendar__nav", ".gz-inventory__sort", ".gz-clock__tag", ".gz-dt__facet",
    ".gz-dt__select-bar", ".gz-character__portrait", ".gz-ach__detail", ".gz-chart__tooltip", ".gz-skill__node", ".gz-skill__face", ".gz-skill__points", ".gz-skill__zoom", ".gz-skill__name", ".gz-cal__day", ".gz-craft__recipe-icon", ".gz-craft__title-icon", ".gz-perks__icon", ".gz-currency__add", ".gz-shop__refresh", ".gz-ranks__avatar", ".gz-timer", ".gz-timer__dial", ".gz-iteminfo__icon", ".gz-portrait--framed", ".gz-minimap__view", ".gz-iteminfo__kbd", ".gz-toggle", ".gz-avatar", ".gz-switch__thumb"), TILE],
  [sel(".gz-radio", ".gz-checkbox"), { ...TILE, frame: true }],
  [".gz-slot, .gz-currency", { lift: 0, pale: true, tint: 0.28, ink: 0.6 }],
  // ---- fields, trays and tracks: sunken, no wall
  [sel(".gz-input", ".gz-textarea"), { ...FIELD, bg: true, frame: true }],
  [sel(".gz-select", ".gz-switch", ".gz-slider__track"), { ...FIELD, frame: true }],
  [sel(".gz-menu__search", ".gz-map__search", ".gz-toggle-group", ".gz-tabs__list", ".gz-ranks__tabs", ".gz-shop__tabs", ".gz-inventory__tabs", ".gz-gamemenu__tabs", ".gz-craft__tabs",
    ".gz-progress", ".gz-statbar__track", ".gz-timer__bar", ".gz-ach__meter", ".gz-qtrack", ".gz-tcard__head",
    ".gz-tcard__body", ".gz-tcard__art", ".gz-tcard__type", ".gz-iteminfo__stats", ".gz-slot__meter", ".gz-chart__plot", ".gz-currency__cap", ".gz-gauge__bar", ".gz-quests__row-bar"), FIELD],
  [sel(".gz-skeleton", ".gz-ranks__skeleton"), SKEL],
  // ---- colour
  // the tooltip keeps its own dark face: its text is --gz-tooltip-text, light on light palettes
  [".gz-badge, .gz-status--pill, .gz-character__level, .gz-dialogue__name, .gz-tooltip", STRONG],
  [sel(".gz-slider__thumb", ".gz-radio__dot", ".gz-chart__swatch", ".gz-status__lamp", ".gz-knob__pointer", ".gz-gauge__bar-marker", ".gz-skill__dot"), MARK],
  [sel(".gz-tabs__indicator", ".gz-knob__cap", ".gz-tcard__badge", ".gz-tcard__cost", ".gz-tcard__element", ".gz-map__cluster", ".gz-plot__tile", ".gz-ach__medal",
    ".gz-ach-toast__medal", ".gz-orders__pin", ".gz-orders__stamp", ".gz-ranks__crown", ".gz-ranks__pin", ".gz-ranks__you", ".gz-shop__badge", ".gz-shop__ribbon", ".gz-quests__tag", ".gz-daily__pill",
    ".gz-daily__streak", ".gz-daily__done", ".gz-craft__ready", ".gz-qtrack__ready", ".gz-gallery__badge", ".gz-quests__check", ".gz-rarity", ".gz-slot__corner", ".gz-inventory__cap", ".gz-buffs__mark", ".gz-buffs__stacks", ".gz-buffs__time", ".gz-cal__mark", ".gz-chart__pill", ".gz-craft__time", ".gz-dialogue__key",
    ".gz-orders__time", ".gz-perks__check", ".gz-perks__level", ".gz-perks__tag", ".gz-quests__count-pill", ".gz-quests__giver", ".gz-shop__bonus", ".gz-shop__deal", ".gz-shop__discount", ".gz-shop__state",
    ".gz-skill__badge", ".gz-skill__lock"), STRONG],
  [sel(".gz-timer__fill", ".gz-gauge__bar-fill", ".gz-progress__fill", ".gz-statbar__fill", ".gz-slider__range", ".gz-craft__job-bar", ".gz-quests__bar", ".gz-quests__bar-fill", ".gz-currency__cap-fill", ".gz-gauge__zone-bar", ".gz-ach__prog", ".gz-clock__sky"), BAR],
];
export const ALL = TARGETS.map((t) => t[0]).join(",");
/** Finished drawings, most recently used last. A drawing is a PNG data URL (tens of kB): a few hundred stay in memory. */
const ART_CACHE_MAX = 240;
const artCache = new Map<string, { pad: number; lift: number; art: string }>();
const r1 = (v: number) => Math.round(v * 10) / 10;
function artKey(w: number, h: number, o: Record<string, unknown>): string {
  return `${w}x${h}|` + JSON.stringify(o, (_k, v) => (typeof v === "number" ? r1(v) : v));
}

function optionsFor(el: Element): Readonly<TargetOptions> | null {
  for (const [sel, o] of TARGETS) if (el.matches(sel)) return o;
  return null;
}
function inPaper(el: Element): boolean {
  const m = el.closest("[data-material]");
  return !!m && m.getAttribute("data-material") === "paper";
}
const rgb3 = (c: RGBA): RGB => [c[0], c[1], c[2]];
/** The colour an element is painted in: its background-color, or when that is clear (plastic paints a gradient) the mean of the solid
 *  stops of its gradient, so a sheet keeps its own hue and a selected state keeps its own colour. */
function faceColor(cs: CSSStyleDeclaration): RGBA {
  const bg = toRGB(cs.backgroundColor);
  if (bg[3] > 0.2) return bg;
  const stops: RGBA[] = [];
  for (const m of cs.backgroundImage.matchAll(/rgba?\([^)]*\)|color\([^)]*\)/g)) { const c = toRGB(m[0]); if (c[3] > 0.6) stops.push(c); }
  if (stops.length) return [stops.reduce((a, c) => a + c[0], 0) / stops.length, stops.reduce((a, c) => a + c[1], 0) / stops.length, stops.reduce((a, c) => a + c[2], 0) / stops.length, 1];
  return bg;
}
/** Tokens already resolved, by what the token holds where it is read (its computed value, var() already substituted) and the
 *  colour scheme (system colours and light-dark() follow it). null = transparent: the caller's fallback. */
const tokenCache = new Map<string, RGB | null>();
/** A CSS colour token read through the browser (so var() and color-mix() resolve); the fallback when it is transparent.
 *  cs: the computed style of el, when the caller has it. */
function resolveVar(el: HTMLElement, name: string, fallback: RGB, cs?: CSSStyleDeclaration): RGB {
  const host = el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement ? el.parentElement ?? el : el;   // an input holds no children: a probe inside it has no style
  // A probe element costs a style recalculation to insert and one more to read, for every token of every piece. The same
  // token text resolves to the same colour, so the probe only runs for text not seen yet. currentColor depends on the
  // element's own text colour: never shared.
  const hs = host === el && cs ? cs : getComputedStyle(host);
  const raw = hs.getPropertyValue(name).trim();
  const key = /currentcolor/i.test(raw) ? "" : `${name}|${hs.getPropertyValue("color-scheme")}|${raw}`;
  if (key) { const hit = tokenCache.get(key); if (hit !== undefined) return hit ? [hit[0], hit[1], hit[2]] : fallback; }
  const p = document.createElement("i"); p.style.cssText = `position:absolute;visibility:hidden;color:var(${name}, transparent)`;
  host.appendChild(p);
  const c = getComputedStyle(p).color; p.remove(); const rgba = toRGB(c), rgb = rgba[3] > 0.05 ? rgb3(rgba) : null;
  if (key) { if (tokenCache.size >= 256) tokenCache.clear(); tokenCache.set(key, rgb); }
  return rgb ? [rgb[0], rgb[1], rgb[2]] : fallback;
}

// ---------------------------------------------------------------- where a drawing is shown
// A drawing is a PNG data URL of tens of kB. Held in an inline custom property (--pp-art, read by the piece's ::before through
// var()), the browser substitutes and parses that text again every time it computes the piece's style: a palette switch
// re-parsed megabytes of data URLs and spent most of its click in style. So a drawing is a style rule instead, in a
// constructed stylesheet: parsed once when it is added, and the piece points at it with a short attribute (data-pp-a).
// A rule is shared by every piece showing the same drawing and dropped when the last one lets go. Without constructed
// stylesheets (older browsers) the inline --pp-art is used, as before.
type ArtRule = { id: string; rule: CSSRule; users: Set<PaperEl> };
type ArtSheet = { sheet: CSSStyleSheet; rules: Map<string, ArtRule> };
const artSheets = new WeakMap<Node, ArtSheet>();
let artIds = 0;
function artSheetFor(el: Element): ArtSheet | null {
  if (typeof CSSStyleSheet !== "function" || !("replaceSync" in CSSStyleSheet.prototype)) return null;
  const root = el.getRootNode?.() as (Document | ShadowRoot | undefined);
  if (!root || !("adoptedStyleSheets" in root)) return null;
  let s = artSheets.get(root);
  if (!s) {
    try { const sheet = new CSSStyleSheet(); root.adoptedStyleSheets = [...root.adoptedStyleSheets, sheet]; s = { sheet, rules: new Map() }; } catch { return null; }
    artSheets.set(root, s);
  }
  return s;
}
/** Shows art (a CSS url(...)) on the piece. */
function showArt(el: PaperEl, art: string): void {
  const s = artSheetFor(el);
  if (!s) { dropArt(el); el.__ppArt = art; el.style.setProperty("--pp-art", art); return; }
  const cur = el.__ppRule;
  if (cur && cur.users.has(el) && el.__ppArt === art) return;
  let r = s.rules.get(art);
  if (!r) {
    const id = String(++artIds), sel = `[data-material="paper"] [data-paper-art][data-pp-a="${id}"]`;
    // the ::before of a piece (not while a motion plays its own drawing), or the background of an input
    const i = s.sheet.insertRule(`${sel}:not([data-pp-drawing])::before, ${sel}[data-pp-bg]:not([data-paper-raw]) { background-image: ${art} !important; }`, s.sheet.cssRules.length);
    r = { id, rule: s.sheet.cssRules[i], users: new Set() }; s.rules.set(art, r);
  }
  dropArt(el);
  r.users.add(el); el.__ppRule = r; el.__ppArt = art; el.__ppSheet = s;
  el.setAttribute("data-pp-a", r.id);
}
/** Takes the piece's drawing away (and the rule with it, when no other piece shows it). */
function dropArt(el: PaperEl): void {
  const r = el.__ppRule, s = el.__ppSheet;
  if (r && s) {
    r.users.delete(el);
    if (!r.users.size) { const i = Array.prototype.indexOf.call(s.sheet.cssRules, r.rule); if (i >= 0) s.sheet.deleteRule(i); for (const [k, v] of s.rules) if (v === r) { s.rules.delete(k); break; } }
  }
  el.__ppRule = undefined; el.__ppSheet = undefined; el.__ppArt = undefined;
  if (el.hasAttribute("data-pp-a")) el.removeAttribute("data-pp-a");
  if (el.style.getPropertyValue("--pp-art")) el.style.removeProperty("--pp-art");
}
/** Pieces gone from the page without a word (a tab's content unmounted) still hold their rules: let go of them. A piece that
 *  comes back is drawn again (from the cache). */
function sweepArt(el: Element): void {
  const s = artSheets.get(el.getRootNode?.() ?? el); if (!s) return;
  for (const r of [...s.rules.values()]) for (const u of [...r.users]) if (!u.isConnected) forgetArt(u);
}
function forgetArt(el: PaperEl): void {
  dropArt(el); el.removeAttribute("data-paper-art"); delete el.dataset.paperKey; el.__ppDrawn = false;
}

/** Takes the drawing off a piece that no longer matches a target. */
function clearArt(el: PaperEl, motionCtl?: MotionController): void {
  if (!el.hasAttribute("data-paper-art") && !el.__ppDrawn) return;
  motionCtl?.cancel(el);
  el.removeAttribute("data-paper-art"); el.removeAttribute("data-pp-bg"); dropArt(el);
  delete el.dataset.paperKey; el.__ppDrawn = false;
}

/** What one piece is drawn with: its size, its cache key and the options for paintPencil (not timed). null when it is too small. */
function measure(el: PaperEl, o: Readonly<TargetOptions>, motionDefault: PaperMotion = "none"): { w: number; h: number; key: string; size: string; cs: CSSStyleDeclaration; opts: PaintOptions; motion: PaperMotion; position: string } | null {
  const r = el.getBoundingClientRect(); const w = el.offsetWidth, h = el.offsetHeight; if (w < 4 || h < 4) return null;
  // (a % radius, 50% for a circle, is a share of the smaller side)
  // Every read below happens while data-paper-raw is on (it only takes off the drawn look: no token, position or text colour
  // changes with it), so the piece's style is computed once here, not again after each step.
  el.setAttribute("data-paper-raw", "");
  try {
  const cs = getComputedStyle(el); const bg = faceColor(cs); const rr = cs.borderTopLeftRadius.endsWith("%") ? (parseFloat(cs.borderTopLeftRadius) / 100) * Math.min(w, h) : parseFloat(cs.borderTopLeftRadius) || 12;
  const surface = resolveVar(el, "--gz-surface", [250, 240, 232], cs);
  let fill: RGB = bg[3] > 0.2 ? mix(surface, rgb3(bg), Math.min(1, bg[3] * 1.15)) : surface;   // a translucent patch (a highlighted row) is that colour over the sheet
  if (o.tint) { const tone = resolveVar(el, "--gz-secondary", [244, 195, 207], cs); fill = mix(fill, tone, o.tint); }
  const strong = o.kind === "button" || !!o.solid;
  if (o.kind === "button") fill = mix(fill, [255, 255, 255], 0.06);
  if (o.light && relL(surface) >= 0.2) fill = mix(fill, [255, 255, 255], o.light);   // (light palettes only: on a dark sheet a field stays dark)
  const pencil = resolveVar(el, "--gz-outline", [140, 90, 104], cs);
  let line = strong ? mix(fill, [60, 24, 36], 0.65) : mix(shade(fill, -0.66), pencil, 0.35);   // border: darker, so it reads clearly
  // on a dark sheet "darker" vanishes into the fill: a form control's frame is a lighter pencil, so it can still be seen (Lantern)
  if (o.frame && !strong && relL(surface) < 0.2) line = mix(fill, resolveVar(el, "--gz-text-muted", [190, 180, 200], cs), 0.55);
  // an invalid field is told by its frame: the pencil takes the danger colour (one frame, not a second line around it)
  if (o.bg && el.getAttribute("aria-invalid") === "true") line = mix(line, resolveVar(el, "--gz-danger", [168, 52, 40], cs), 0.9);
  const wallVar = resolveVar(el, strong ? "--wall" : "--gz-surface-wall", mix(fill, [120, 60, 70], 0.3), cs);
  const wall = strong ? mix(wallVar, shade(fill, -0.3), 0.55) : mix(shade(wallVar, -0.06), surface, 0.35);
  // a big sheet (a panel, a table, a board) is drawn at 1x: four times the pixels cost four times the freeze, and a very large
  // canvas is what a phone's browser fails to encode (the sheet then came out blank)
  const dpr = w * h > BIG_SHEET ? 1 : Math.min(2, window.devicePixelRatio || 1);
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
  // the drawing's seed comes from the element's place in the four cycles (and --pp-seed), not from a running count: the same
  // piece at the same size and colour draws the same, so it can come from the cache (a page visited again, a list re-rendered)
  const seed = Number(el.dataset.paperSeed || (el.dataset.paperSeed = String(1 + c1 * 13 + c2 * 101 + c3 * 1009 + c4 * 10007 + (num("--pp-seed") | 0) * 7919)));
  const key = `${w}x${h}|${fill.map((x) => x | 0)}|${o.kind}|${o.solid}|${o.pale}|${ink}`, size = `${w}x${h}`;
  let focus: { x: number; y: number; w: number; h: number } | null = null;
  const labelled = o.kind === "button" || !!o.label;
  if (labelled) {   // what the CTA wraps: its label / icon, measured where they actually sit
    const rg = document.createRange(); rg.selectNodeContents(el); const cr = rg.getBoundingClientRect();
    if (cr.width > 2 && cr.height > 2) focus = { x: (cr.left - r.left) * (w / r.width), y: (cr.top - r.top) * (h / r.height), w: cr.width * (w / r.width), h: cr.height * (h / r.height) };
  }
  // the label's contrast target: the CSS token, or the 6:1 default
  const ctaTarget = parseFloat(cs.getPropertyValue("--gz-paper-cta-contrast")) || CTA_CONTRAST;
  const opts = { fill, line, wall, radius: Math.min(rr, h / 2), lift: o.bg ? 0 : o.lift ?? 0, pale: !!o.pale, dpr, seed, pad: o.bg ? 0 : o.pad ?? 5, hatch, pressure, ink, under: o.under, paper: sheetFor(fill, surface), focus, focusFill: focus ? labelSafe(fill, rgb3(toRGB(cs.color)), ctaTarget) : null, timed: false };
  const motion = motionOf(el, cs, motionDefault), position = cs.position;
  // The piece is drawn again when anything its drawing is made from changes, not only its size and fill: a label that moves
  // (the web font arrives), a wall or outline token that settles later. Otherwise what it shows would depend on when it was
  // first drawn, and the painter now draws in a different order (what is on screen first).
  return { w, h, key: `${key}|${artKey(w, h, opts)}`, size, cs, opts, motion, position };
  } finally { el.removeAttribute("data-paper-raw"); }
}

/**
 * The size and paintPencil options the painter would draw this element with, or null when it is not a painted target (or too
 * small). For tools that play a drawing back themselves, frame by frame (the marketing video): pass { ...opts, timed: true }
 * to paintPencil and step motionFrame through 0..1.
 */
export function paperDrawOptions(el: HTMLElement): { w: number; h: number; opts: PaintOptions } | null {
  const o = optionsFor(el);
  const m = o ? measure(el as PaperEl, o) : null;
  return m ? { w: m.w, h: m.h, opts: m.opts } : null;
}

/**
 * Draws one piece. Reads and draws now; returns what must be written to the page (the drawing, its pad and lift, the
 * attributes). null: nothing to write.
 */
function paint(el: PaperEl, ctx: InitState): (() => void) | null {
  const motionCtl = ctx.motionCtl;
  const o = optionsFor(el);
  if (!o) return () => clearArt(el, motionCtl);   // a state that was drawn has ended (unselected, unchecked, no longer highlighted)
  const m = measure(el, o, ctx.motionDefault); if (!m) return null;
  const { w, h, key, size } = m;
  if (el.dataset.paperKey === key && (el.hasAttribute("data-paper-art") || el.__ppPending)) return null;
  // motion: the first time a component shows up it is drawn in front of you; a new colour at the same size is drawn over the old one
  const mode: "enter" | "redraw" | null = m.motion === "none" ? null : !el.__ppDrawn ? "enter" : el.__ppSize === size ? "redraw" : null;
  const opts = { ...m.opts, timed: !!mode };
  // A drawing that is not played back is the same for the same options: take it from the cache (an accordion closing back to
  // its old size, a page visited again) instead of drawing it once more.
  const cacheKey = mode ? "" : artKey(w, h, opts);
  const hit = cacheKey ? artCache.get(cacheKey) : undefined;
  let pad = 0, lift = 0, motion: PaperMotionData | null = null, art: string;
  if (hit) { artCache.delete(cacheKey); artCache.set(cacheKey, hit); ({ pad, lift, art } = hit); }   // (re-inserted: most recently used last)
  else {
    let url = "";
    try {
      const res = paintPencil(w, h, opts); pad = res.pad; lift = res.lift; motion = res.motion;
      url = res.canvas.toDataURL("image/png");
      res.canvas.width = res.canvas.height = 0;   // hand its memory back now (iOS Safari caps what all canvases may hold), see scratch2d in grain.ts
    } catch { url = ""; }
    // A browser out of canvas memory hands back no image ("data:,") or throws: keep the piece's own CSS look (a plain sheet,
    // never a see-through one) and try again a little later.
    if (url.length < 64) return () => { clearArt(el, motionCtl); setTimeout(() => el.__ppSchedule?.(el), 1500); };
    art = `url(${url})`;
    if (cacheKey) { artCache.set(cacheKey, { pad, lift, art }); if (artCache.size > ART_CACHE_MAX) artCache.delete(artCache.keys().next().value as string); }
  }
  const staticPos = m.position === "static";
  return () => {
    if (motionCtl) motionCtl.cancel(el);
    setVar(el, "--pp-pad", pad + "px"); setVar(el, "--pp-lift", lift + "px");
    if (!o.bg && staticPos) el.style.position = "relative";   // (an input stays as it is: positioned, it would paint over its icon)
    el.dataset.paperKey = key; el.__ppDrawn = true; el.__ppSize = size;
    if (o.bg) el.setAttribute("data-pp-bg", ""); else el.removeAttribute("data-pp-bg");
    if (mode && motion) motionCtl?.add(el, { mode, art, motion, pad, cssW: w + pad * 2, cssH: h + pad * 2 + lift, area: w * h });
    else { showArt(el, art); el.setAttribute("data-paper-art", ""); el.removeAttribute("data-pp-wait"); }
  };
}
/** Sets a short inline custom property only when it changes: they are inherited, so every write restyles the whole piece. */
function setVar(el: HTMLElement, name: string, v: string): void {
  if (el.style.getPropertyValue(name) !== v) el.style.setProperty(name, v);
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
 *  Always off with prefers-reduced-motion, and off when the kit's own motion is switched off (--gz-motion-base: 0ms). */
function motionOf(el: Element, cs: CSSStyleDeclaration, pageDefault: PaperMotion): PaperMotion {
  const reduced = typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
  return resolveMotionMode({
    canDraw: can().draw,
    reduced,
    kitScale: kitMotionScale(cs.getPropertyValue("--gz-motion-base")),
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
/** CSS px² above which a piece is drawn at 1x (a panel, a table, a board). */
const BIG_SHEET = 150000;
/** Whether the piece or anything in it is in a running animation or transition (sizes are moving). */
function animating(el: Element): boolean {
  try { return (el.getAnimations?.({ subtree: true }) ?? []).some((a) => a.playState === "running"); } catch { return false; }
}
/** How long a drawn piece must keep its size before it is drawn again (ms). */
export const RESIZE_SETTLE_MS = 140;
/** How long a piece drawn mid-animation is watched for the end of it before it is looked at again anyway (ms). */
const RECHECK_MAX_MS = 2000;
export function initPaperPencil(root?: Document | Element, options: PaperOptions = {}): () => void {
  if (typeof document === "undefined") return () => {};
  const r: Document | Element = root ?? document;
  const top: Element = "documentElement" in r ? r.documentElement : r;
  const state = {} as InitState;
  state.pencilDefault = options.pencil !== false;
  state.motionDefault = normalizeMotion(options.motion);   // per element: data-pp-motion / --pp-motion
  const queue = new Set<Element>(); let raf = 0, later: ReturnType<typeof setTimeout> | 0 = 0, disposed = false, swept = 0;
  const watched = new Set<PaperEl>();   // this init's elements (not a flag on the node: a second init must see them again)
  const parentOf = (el: PaperEl): PaperEl | null => { const p = el.parentElement?.closest<PaperEl>(ALL) ?? null; return p && inPaper(p) ? p : null; };
  state.motionCtl = makeMotion(parentOf, { motionOf: (el, cs) => motionOf(el, cs, state.motionDefault), pencilOf: (el, cs) => pencilOf(el, cs, state.pencilDefault), can, show: showArt });   // always there: a page can default to none and opt elements in
  const motionCtl = state.motionCtl;
  activeInits++;
  // .pp-motion hides unpainted pieces so they can be drawn in: only when motion is on. Off (the default), nothing is ever held hidden,
  // and the head snippet's class (PAPER_BOOT) is taken off again.
  if (state.motionDefault === "none") document.documentElement.classList.remove("pp-motion"); else document.documentElement.classList.add("pp-motion");
  (window as Window & { __ppReady?: boolean }).__ppReady = true;   // see the <head> snippet (PAPER_BOOT)
  // What one queued piece needs: null when it is far from the viewport (left for later, see `deferred`), else the writes to make.
  const work = (el: Element, now: boolean): (() => void) | null | "later" => {
    const pe = el as PaperEl;
    if (!el.isConnected) { if (watched.delete(pe)) { ro.unobserve(el); io?.unobserve(el); } deferred.delete(el); forgetArt(pe); return null; }   // gone from the page: let go of it
    if (!inPaper(el)) return () => { el.removeAttribute("data-paper-art"); dropArt(pe); };
    // drawn, mid-animation and at a new size (an accordion item opening): draw it once, at the end, not at every step
    if (pe.__ppSize && pe.hasAttribute("data-paper-art") && pe.__ppSize !== `${pe.offsetWidth}x${pe.offsetHeight}` && animating(pe)) { settleThen(pe); return null; }
    if (!now && io && !nearView(pe)) return "later";
    const w = paint(pe, state);
    // drawn while it (or its label) is still moving in, an entrance or a press: look again once that is over, so what it
    // shows never depends on the moment it happened to be drawn (nothing is redrawn if nothing changed, see the key)
    if (w && animating(pe)) recheck(pe);
    return w;
  };
  const flush = () => {   // a few elements per frame, so the page never freezes while the pencils work
    later = 0; const t0 = performance.now();
    for (const el of queue) {
      queue.delete(el);
      const w = work(el, false);
      if (w === "later") { deferred.add(el); continue; }
      // written at once, before the next piece is measured: a piece's size can follow its container's drawing (a drawn track
      // drops its border, and the fill inside it grows), so it must be measured after the container is drawn, as before
      if (w) w();
      if (performance.now() - t0 > 24) break;
    }
    if (t0 - swept > 2000) { swept = t0; sweepArt(top); }
    if (queue.size) kick();
    if (deferred.size) idleSoon();
  };
  // Pieces far from the viewport (the rest of a long page) are drawn when the browser is idle, or as soon as they come near
  // (IntersectionObserver), whichever is first: a palette or material switch redraws what is on screen first, and the page
  // answers the next click instead of drawing pieces nobody can see yet.
  const deferred = new Set<Element>();
  const NEAR = "50% 25% 50% 25%";   // half a screen above and below, a quarter to the sides
  const nearView = (el: Element): boolean => {
    const b = el.getBoundingClientRect(), vw = window.innerWidth, vh = window.innerHeight;
    return b.bottom >= -vh / 2 && b.top <= vh * 1.5 && b.right >= -vw / 4 && b.left <= vw * 1.25;
  };
  const io = typeof IntersectionObserver === "function"
    ? new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting && deferred.delete(e.target)) schedule(e.target); }), { rootMargin: NEAR })
    : null;
  let idle = 0;
  const ric = typeof requestIdleCallback === "function" ? requestIdleCallback : null;   // (not in Safari: a short timeout instead)
  const idleSoon = () => {
    if (idle || disposed) return;
    const run = (d: { timeRemaining(): number }) => {
      idle = 0; let n = 0;
      for (const el of deferred) {
        if (n++ && d.timeRemaining() < 4) break;
        deferred.delete(el);
        if (queue.has(el)) continue;   // already on its way (it came into view)
        const w = work(el, true); if (typeof w === "function") w();
      }
      if (deferred.size) idleSoon();
    };
    idle = ric ? ric(run) : (setTimeout(() => { const end = performance.now() + 8; run({ timeRemaining: () => end - performance.now() }); }, 60) as unknown as number);
  };
  // The pencils work right after a frame is shown, not in the frame itself: what was clicked (a palette, a material, a tab)
  // shows its new state at once, and its drawings follow one frame later.
  const kick = () => { if (!raf && !later) raf = requestAnimationFrame(() => { raf = 0; later = setTimeout(flush, 0); }); };
  const schedule = (el: Element) => { queue.add(el); kick(); };
  // A drawn piece that is resizing (an accordion opening, a panel sliding) keeps its drawing, stretched, and is drawn again
  // once its size has settled: drawing it on every frame of the animation made the page lag.
  const settling = new Map<Element, ReturnType<typeof setTimeout>>();
  const settleThen = (el: Element) => {
    clearTimeout(settling.get(el));
    settling.set(el, setTimeout(function settle() {
      // still animating (an accordion's content growing)? wait for the end: a slow frame must not pass for a settled size
      if (el.isConnected && animating(el)) { settling.set(el, setTimeout(settle, RESIZE_SETTLE_MS)); return; }
      settling.delete(el); schedule(el);
    }, RESIZE_SETTLE_MS));
  };
  const rechecks = new Map<Element, ReturnType<typeof setTimeout>>();
  const recheck = (el: Element) => {
    if (rechecks.has(el)) return;
    const t0 = performance.now();
    rechecks.set(el, setTimeout(function again() {
      // an endless animation (a spinner, a loading bar) is not waited for: one more look after RECHECK_MAX_MS
      if (el.isConnected && animating(el) && performance.now() - t0 < RECHECK_MAX_MS) { rechecks.set(el, setTimeout(again, RESIZE_SETTLE_MS)); return; }
      rechecks.delete(el); schedule(el);
    }, RESIZE_SETTLE_MS));
  };
  const ro = new ResizeObserver((es) => es.forEach((e) => (e.target.hasAttribute("data-paper-art") ? settleThen(e.target) : schedule(e.target))));
  const watch = (node: Element) => {
    const el = node as PaperEl;
    if (!watched.has(el)) { watched.add(el); el.__ppInit = state; ro.observe(el); io?.observe(el); el.__ppSchedule = schedule; if (inPaper(el)) motionCtl.hold(el); }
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
        const own = m.target as PaperEl;
        if (watched.has(own)) schedule(own);   // it may have stopped matching (a state ended): paint() takes the drawing off
        else if (own.matches(ALL)) watch(own);   // ... or started to (highlighted, selected)
        const t = own.closest(ALL); if (t && t !== own) schedule(t);
      }
    }
  });
  mo.observe(top, {
    subtree: true, childList: true, attributes: true,
    attributeFilter: ["class", "data-state", "data-selected", "aria-selected", "aria-pressed", "disabled", "data-rarity", "data-material", "data-palette", "data-today", "data-big", "data-highlighted", "aria-checked", "aria-expanded", "aria-current", "data-locked", "data-unowned", "data-complete", "data-error", "data-disabled", "data-marked", "data-active"],
  });
  document.fonts?.ready.then(() => document.querySelectorAll(ALL).forEach((x) => schedule(x)));
  return () => {
    if (disposed) return; disposed = true;
    mo.disconnect(); ro.disconnect(); io?.disconnect(); cancelAnimationFrame(raf); clearTimeout(later); queue.clear(); deferred.clear();
    if (idle) { if (ric) cancelIdleCallback(idle); else clearTimeout(idle); idle = 0; }
    settling.forEach((t) => clearTimeout(t)); settling.clear(); rechecks.forEach((t) => clearTimeout(t)); rechecks.clear();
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
    el.__ppDrawn = false; delete el.dataset.paperKey; el.removeAttribute("data-paper-art"); dropArt(el);
    motionCtl?.hold(el); el.__ppSchedule?.(el);
  }
}
