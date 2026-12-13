// Paper, played back frame by frame. The kit's painter (src/paper) measures each piece and draws it with paintPencil, as the
// site does; here the drawing is stepped through motionFrame at the video's frame, so every render is the same.
import React from "react";
import { useLayoutEffect, useRef, type CSSProperties, type ReactNode } from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { ALL, paperDrawOptions } from "../../../src/paper/painter";
import { MOTION, motionFrame, paintPencil, type PaperMotionData } from "../../../src/paper/grain";
import { durationFor } from "../../../src/paper/modes";

/** One look of the scope from frame `at` (local): a palette and a material. A paper phase draws its pieces in, over the
 *  last paper phase's drawing when there is one ("redraw"); `instant` shows it drawn already. */
export type Phase = { at: number; palette?: string; material?: "paper" | "plastic" | "glass"; instant?: boolean };

type Drawn = { url: string; canvas: HTMLCanvasElement; motion: PaperMotionData; pad: number; lift: number; area: number };
const ease = (t: number) => (1 - Math.cos(Math.PI * Math.min(1, Math.max(0, t)))) / 2;
const CHILD_AFTER = 0.8, STAGGER_F = 3;

/** Where the pencil is at time s: the centre of what the drawing adds around s (outline first, then the colouring). */
function pencilPath(m: PaperMotionData, N = 60) {
  const { W, d, sb, sf, rgba } = m, n = sf.length, o1 = MOTION.outline[1];
  const sx = new Float64Array(N + 1), sy = new Float64Array(N + 1), sc = new Float64Array(N + 1);
  for (let i = 0; i < n; i += 3) {
    const t = d[i] > 0.3 && sb[i] < o1 ? sb[i] : rgba[i * 4 + 3] > 40 ? sf[i] : Infinity; if (t === Infinity) continue;
    const b = Math.min(N, Math.max(0, Math.round(t * N))); sx[b] += i % W; sy[b] += (i / W) | 0; sc[b]++;
  }
  const pts: [number, number][] = []; let px = NaN, py = NaN;
  for (let b = 0; b <= N; b++) { if (sc[b]) { px = sx[b] / sc[b]; py = sy[b] / sc[b]; } pts.push([px, py]); }
  const firstOk = pts.findIndex(([x]) => !Number.isNaN(x));
  for (let b = 0; b < firstOk; b++) pts[b] = pts[firstOk];
  return pts;
}

function Pencil({ color }: { color: string }) {
  return (
    <svg width="74" height="74" viewBox="-4 -70 74 74" style={{ overflow: "visible", filter: "drop-shadow(1px 3px 2px rgb(60 30 20 / .25))" }}>
      <g transform="rotate(-48)" stroke="#3b2a2e" strokeWidth="1.1" strokeLinejoin="round">
        <path d="M0 0 L13 -5 L13 5 Z" fill="#f2d2a2" /><path d="M0 0 L4.6 -1.75 L4.6 1.75 Z" fill={color} stroke="none" />
        <path d="M13 -5 H62 V5 H13 Z" fill={color} /><path d="M13 -1.6 H62" stroke="rgba(255,255,255,.45)" strokeWidth="1.4" />
        <path d="M62 -5 H66 V5 H62 Z" fill="#c9c3c4" /><path d="M66 -5 H71 Q73.5 -5 73.5 -2.4 V2.4 Q73.5 5 71 5 H66 Z" fill="#f4a3b0" />
      </g>
    </svg>
  );
}

/**
 * A part of the page in Paper whose pieces are drawn in at set frames. Every kit piece inside (the painter's own targets) is
 * drawn in DOM order: a child starts when its container is mostly drawn, siblings a few frames apart, as on the site.
 * A piece that mounts later (a toast) can name its own start with data-draw-at (local frame).
 */
/** motion: "cartoon" (on twos, a pencil draws, the lines boil, the piece lands with a squash; the site's "pencil") or "draw"
 *  (the same drawing order, smooth, no pencil, no landing; the site's "draw"). A phase with `instant` is the site's default: no motion. */
export function DrawScope({ phases, speed = 1, motion = "cartoon", children, style, className }: { phases: Phase[]; speed?: number; motion?: "cartoon" | "draw"; children: ReactNode; style?: CSSProperties; className?: string }) {
  const ref = useRef<HTMLDivElement>(null), pens = useRef<HTMLDivElement>(null);
  const cache = useRef(new WeakMap<Element, Map<string, Drawn>>());
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const k = phases.reduce((a, p, i) => (p.at <= f ? i : a), 0);
  const phase = phases[k];
  const material = phase.material ?? "paper";

  useLayoutEffect(() => {
    const root = ref.current!, penLayer = pens.current!;
    const inScope = (el: Element) => el.closest("[data-material]") === root;
    const pieces = () => [...root.querySelectorAll<HTMLElement>(ALL)].filter(inScope);
    // measure and draw every piece as it looks in phase j (the attributes are set for the measure and put back)
    const drawnFor = (j: number, el: HTMLElement): Drawn | null => {
      let per = cache.current.get(el); if (!per) cache.current.set(el, (per = new Map()));
      // a piece is drawn again when its state or size changes (a toggle turned on, a button pressed)
      const id = `${j}|${el.className}|${el.getAttribute("data-state")}|${el.offsetWidth}x${el.offsetHeight}`;
      const hit = per.get(id); if (hit) return hit;
      const pal = root.getAttribute("data-palette"), mat = root.getAttribute("data-material");
      root.setAttribute("data-palette", phases[j].palette ?? "village"); root.setAttribute("data-material", "paper");
      const saved = { art: el.getAttribute("data-paper-art"), wait: el.hasAttribute("data-pp-wait") };
      el.removeAttribute("data-paper-art"); el.removeAttribute("data-pp-wait");
      const m = paperDrawOptions(el);
      if (saved.art !== null) el.setAttribute("data-paper-art", saved.art); if (saved.wait) el.setAttribute("data-pp-wait", "");
      root.setAttribute("data-palette", pal ?? ""); root.setAttribute("data-material", mat ?? "");
      if (!m) return null;
      const res = paintPencil(m.w, m.h, { ...m.opts, timed: true });
      const d: Drawn = { url: `url(${res.canvas.toDataURL("image/png")})`, canvas: res.canvas, motion: res.motion!, pad: res.pad, lift: res.lift, area: m.w * m.h };
      per.set(id, d); return d;
    };
    const lastPaper = (j: number) => { for (let i = j - 1; i >= 0; i--) if ((phases[i].material ?? "paper") === "paper") return i; return -1; };
    const clear = (el: HTMLElement) => {
      el.removeAttribute("data-paper-art"); el.removeAttribute("data-pp-wait"); el.removeAttribute("data-pp-drawing");
      el.style.removeProperty("--pp-art"); el.style.removeProperty("--pp-c"); el.style.removeProperty("scale");
    };
    penLayer.replaceChildren();
    const els = pieces();
    if (material !== "paper") { els.forEach(clear); return; }
    const prev = lastPaper(k);
    const mode: "enter" | "redraw" = prev >= 0 ? "redraw" : "enter";
    const timing = new Map<Element, { start: number; dur: number }>();
    const kids = new Map<Element | null, number>();
    const rootBox = root.getBoundingClientRect();
    for (const el of els) {
      const d = drawnFor(k, el); if (!d) { clear(el); continue; }
      const parent = el.parentElement?.closest(ALL) ?? null, pt = parent && timing.get(parent);
      const own = el.getAttribute("data-draw-at");
      const n = kids.get(parent) ?? 0; kids.set(parent, n + 1);
      const start = own !== null ? Number(own) : (pt ? pt.start + pt.dur * CHILD_AFTER : phase.at) + n * STAGGER_F;
      const dur = Math.max(6, Math.round((durationFor(d.area, mode) / 1000) * fps * speed));
      timing.set(el, { start, dur });
      const t = phase.instant ? (f >= phase.at ? 1 : 0) : (f - start) / dur;
      el.style.setProperty("--pp-pad", d.pad + "px"); el.style.setProperty("--pp-lift", d.lift + "px");
      if (getComputedStyle(el).position === "static") el.style.position = "relative";
      const under = prev >= 0 ? drawnFor(prev, el) : null;
      if (t <= 0) {
        el.removeAttribute("data-pp-drawing"); el.style.removeProperty("scale"); el.style.removeProperty("--pp-c");
        if (under) { el.style.setProperty("--pp-art", under.url); el.setAttribute("data-paper-art", ""); el.removeAttribute("data-pp-wait"); }
        else { el.setAttribute("data-pp-wait", ""); el.removeAttribute("data-paper-art"); }
        continue;
      }
      el.removeAttribute("data-pp-wait"); el.setAttribute("data-paper-art", "");
      if (t >= 1) { el.style.setProperty("--pp-art", d.url); el.removeAttribute("data-pp-drawing"); el.style.removeProperty("--pp-c"); el.style.removeProperty("scale"); continue; }
      // on twos: the drawing steps at 12 per second, like hand-drawn animation
      const cartoon = motion === "cartoon";
      const step = cartoon ? Math.floor(t * dur * (MOTION.fps / fps)) / (dur * (MOTION.fps / fps)) : t;
      const s = ease(step) * (1 + MOTION.ramp);
      const m = d.motion, c = document.createElement("canvas"); c.width = m.W; c.height = m.H;
      const g = c.getContext("2d")!;
      if (under && under.canvas.width === m.W && under.canvas.height === m.H) g.drawImage(under.canvas, 0, 0);
      const img = g.createImageData(m.W, m.H); motionFrame(m, s, img);
      const layer = document.createElement("canvas"); layer.width = m.W; layer.height = m.H; layer.getContext("2d")!.putImageData(img, 0, 0);
      const boil = cartoon && s < MOTION.fill[1] ? ((Math.floor(step * 97) % 3) - 1) * 0.6 * m.dpr : 0;   // line boil, a fraction of a pixel
      g.drawImage(layer, boil, -boil * 0.5);
      el.style.setProperty("--pp-art", `url(${c.toDataURL("image/png")})`);
      el.setAttribute("data-pp-drawing", mode);
      const [c0, c1] = MOTION.content;
      const sweep = Math.min(1, Math.max(0, (step - c0) / (c1 - c0)));
      el.style.setProperty("--pp-c", String(mode === "enter" ? (cartoon ? Math.floor(sweep * 4) / 4 : sweep) : 1));
      // squash and stretch as the last stroke lands
      const land = [[0.8, 1, 1], [0.85, 1.03, 0.955], [0.91, 0.985, 1.025], [0.96, 1.006, 0.995], [1, 1, 1]];
      let sx = 1, sy = 1;
      if (mode === "enter" && cartoon) for (let i = 0; i < land.length - 1; i++) { const [a, ax, ay] = land[i], [b, bx, by] = land[i + 1]; if (t >= a && t < b) { const u = (t - a) / (b - a); sx = ax + (bx - ax) * u; sy = ay + (by - ay) * u; } }
      if (sx !== 1 || sy !== 1) el.style.setProperty("scale", `${sx} ${sy}`); else el.style.removeProperty("scale");
      // the pencil, while there is something left to draw
      if (cartoon && s < MOTION.fill[1] + MOTION.ramp) {
        const path = pencilPath(m), b = Math.min(path.length - 1, Math.round(Math.min(1, s) * (path.length - 1)));
        const [px, py] = path[b];
        if (!Number.isNaN(px)) {
          const box = el.getBoundingClientRect();
          const zig = s > MOTION.outline[1] ? (Math.floor(step * dur) % 2 ? 1 : -1) * 6 : 0, th = (145 * Math.PI) / 180;
          const x = box.left - rootBox.left + px / m.dpr - d.pad + Math.cos(th) * zig, y = box.top - rootBox.top + py / m.dpr - d.pad + Math.sin(th) * zig;
          const holder = document.createElement("div");
          holder.style.cssText = `position:absolute;left:${x}px;top:${y}px;pointer-events:none`;
          penLayer.appendChild(holder);
          holder.dataset.color = `rgb(${(s > MOTION.outline[1] ? m.pencil : m.line).map((v) => v | 0).join(",")})`;
        }
      }
    }
    // pencils are plain DOM (drawn here, after layout): an SVG string per holder
    penLayer.querySelectorAll<HTMLElement>("div").forEach((h) => {
      const col = h.dataset.color!;
      h.innerHTML = `<svg width="74" height="74" viewBox="-4 -70 74 74" style="overflow:visible;filter:drop-shadow(1px 3px 2px rgb(60 30 20 / .25))"><g transform="rotate(-48)" stroke="#3b2a2e" stroke-width="1.1" stroke-linejoin="round"><path d="M0 0 L13 -5 L13 5 Z" fill="#f2d2a2"/><path d="M0 0 L4.6 -1.75 L4.6 1.75 Z" fill="${col}" stroke="none"/><path d="M13 -5 H62 V5 H13 Z" fill="${col}"/><path d="M13 -1.6 H62" stroke="rgba(255,255,255,.45)" stroke-width="1.4"/><path d="M62 -5 H66 V5 H62 Z" fill="#c9c3c4"/><path d="M66 -5 H71 Q73.5 -5 73.5 -2.4 V2.4 Q73.5 5 71 5 H66 Z" fill="#f4a3b0"/></g></svg>`;
      h.style.translate = "0 -70px";
    });
  });

  return (
    <div ref={ref} className={className} data-material={material} data-palette={phase.palette ?? "village"} style={{ position: "absolute", inset: 0, ...style }}>
      {children}
      <div ref={pens} style={{ position: "absolute", inset: 0, pointerEvents: "none", zIndex: 50 }} />
    </div>
  );
}
export { Pencil };
