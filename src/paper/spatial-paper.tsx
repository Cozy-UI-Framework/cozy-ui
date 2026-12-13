"use client";
/* Paper for Goozz Spatial (3D): a re-skin of every Spatial surface as coloured pencil on paper, in 3D, VR and AR.
   Spatial only knows "plastic" | "glass" | "paper": it draws plastic under paper, and this wrapper re-skins the lit meshes
   (and Spatial's painted faces) with the same Paper and Pencil as the 2D painter (src/paper/grain.ts):
   - one seamless wax tile (how much pencil sits on each spot of the sheet), drawn once;
   - every surface keeps the colour Spatial gives it (hover/press animations still work): the shader turns that colour into
     ONE pencil on white paper, solved so the surface still averages to the kit colour (pencil = paper + (colour - paper) / coverage);
   - mapped triplanar in the object's own space (scaled to metres), so it never stretches whatever the mesh's UVs are and stays
     put on the surface when a panel moves; each material gets its own offset,
     so neighbouring parts are coloured by "a different stroke";
   - matte: roughness 1, no metal.
   Usage: <SpatialProvider><Canvas><SpatialPaper> ...SpatialPanel / SpatialButton / SpatialGauge... </SpatialPaper></Canvas></SpatialProvider>
   Inactive (any material but paper, unless `active` says otherwise) it renders its children as they are. */
import * as React from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { PAPER } from "./color";
import { paintWaxTile } from "./grain";
import type { PaperMotion, RGB } from "./types";
import { land, lineColor, pieceStart, resolveStyle } from "./spatial-paper-math";
import { bakeTextMask, MASK_FAR_MAX } from "./spatial-paper-mask";
import { prefersReducedMotion } from "../spatial/material";
import { useGoozzSpatialColors } from "../spatial/theme";
import { SPATIAL_TOKEN_DEFAULTS } from "../spatial/tokens";

/** A three.js material the wrapper re-skins: its userData, shader hooks and uniforms are read by name. */
type PaperMaterial = THREE.Material & Record<string, any>;
type Uniforms = Record<string, { value: any }> & { ppOff0?: THREE.Vector2 };

export type PaperifyOptions = {
  scale?: number;
  ink?: number;
  box?: THREE.Box3 | null;
  tint?: RGB | null;
  tintAmount?: number;
  outline?: RGB | null;
  /** "full" (default) finds text and icons on painted faces and blends the tile on three axes; "fast" skips the text search
   *  (painted faces are pencilled whole) and takes one planar tile sample */
  quality?: PaperQuality;
};
export type PaperQuality = "full" | "fast";

export type SpatialPaperProps = {
  /** metres per pencil tile on a surface */
  scale?: number;
  /** pencil strength, 1 = full */
  ink?: number;
  /** options of the wax tile (paintWaxTile) */
  tile?: object;
  /** the secondary colour a pale surface takes; a CSS colour, default --gz-secondary */
  tint?: string;
  tintAmount?: number;
  /** how a piece is drawn in when it first appears: "none" (default, drawn at once), "draw" or "cartoon" (true = cartoon, false = none) */
  motion?: PaperMotion | boolean;
  /** seconds of drawing per piece */
  duration?: number;
  speed?: number;
  /** fixed drawing point 0..1 (docs and screenshots): every piece is drawn to this point, no animation */
  progress?: number;
  /** "full" (default) or "fast": no text detection on painted faces and one planar tile sample, for weak GPUs */
  quality?: PaperQuality;
  /** re-skin on or off; default: on when the material is paper (useGoozzSpatialColors().isPaper) */
  active?: boolean;
  children?: React.ReactNode;
};

/** when and how one piece is drawn in. Kept beside the object, not in its userData: a scene that passes userData as a prop
 *  (<mesh userData={{ ... }} />) gets a new userData object on every render, which would drop this mid-drawing. */
type Piece = { start: number; style?: string; root?: THREE.Object3D; lander?: boolean };
type LiveDraw = { u: Uniforms; o: THREE.Object3D; p: Piece };

const vec3Of = (v: number[]): THREE.Vector3 => new THREE.Vector3(v[0], v[1], v[2]);
const unitRgb = (c: number[]): number[] => c.map((v) => v / 255);
const materialsOf = (o: THREE.Object3D): PaperMaterial[] => {
  const m = (o as THREE.Mesh).material;
  return (Array.isArray(m) ? m : [m]) as PaperMaterial[];
};

type WaxTexture = { map: THREE.CanvasTexture; coverage: number };
let shared: WaxTexture | null = null;
function waxTexture(opts: Record<string, number | number[]> = {}): WaxTexture {
  if (shared) return shared;
  const { canvas, coverage } = paintWaxTile({ size: 1024, tip: 2.4, length: [60, 140], ...opts });
  const map = new THREE.CanvasTexture(canvas); map.wrapS = map.wrapT = THREE.RepeatWrapping; map.anisotropy = 8; map.colorSpace = THREE.NoColorSpace;
  shared = { map, coverage }; return shared;
}
/** does a painted plane show what is behind it (a label on its own plane) or is it a solid face? Sampled, not every texel. */
function seeThrough(img: (CanvasImageSource & { width?: number; height?: number }) | null | undefined): boolean {
  try {
    const w = img?.width, h = img?.height; if (!w || !h || typeof document === "undefined") return false;
    const c = document.createElement("canvas"), k = Math.min(1, 64 / Math.max(w, h)); c.width = Math.max(1, Math.round(w * k)); c.height = Math.max(1, Math.round(h * k));
    const g = c.getContext("2d"); if (!g) return false; g.drawImage(img as CanvasImageSource, 0, 0, c.width, c.height); const d = g.getImageData(0, 0, c.width, c.height).data;
    let clear = 0; for (let i = 3; i < d.length; i += 4) if (d[i] < 128) clear++; return clear > d.length / 4 * 0.5;   // mostly clear: a label plane (a round face in a square canvas is ~21% clear)
  } catch { return false; }
}
/** The baked text mask of a painted canvas: two textures sampled once per fragment (see spatial-paper-mask.ts). One per source texture,
 *  re-baked when the canvas is repainted (texture.version changes), disposed with the source. */
type MaskEntry = { version: number; w: number; h: number; mask: THREE.DataTexture; near: THREE.DataTexture };
const masks = new WeakMap<THREE.Texture, MaskEntry>();
let scratch: HTMLCanvasElement | null = null;
let blank: { mask: THREE.DataTexture; near: THREE.DataTexture } | null = null;
function blankMask() {   // no text anywhere: the painted face is pencilled whole
  if (!blank) {
    const mask = new THREE.DataTexture(new Uint8Array(4), 1, 1, THREE.RGBAFormat), near = new THREE.DataTexture(new Uint8Array(1), 1, 1, THREE.RedFormat);
    near.unpackAlignment = 1; mask.needsUpdate = near.needsUpdate = true; blank = { mask, near };
  }
  return blank;
}
function makeMaskTextures(src: THREE.Texture, b: { w: number; h: number; rgba: Uint8Array; near: Uint8Array }) {
  const mask = new THREE.DataTexture(b.rgba, b.w, b.h, THREE.RGBAFormat), near = new THREE.DataTexture(b.near, b.w, b.h, THREE.RedFormat);
  for (const t of [mask, near]) { t.magFilter = t.minFilter = THREE.LinearFilter; t.generateMipmaps = false; t.unpackAlignment = 1; t.needsUpdate = true; }
  mask.colorSpace = src.colorSpace;
  return { mask, near };
}
/** the mask for this source texture, baked now if the canvas changed since the last time; the shared blank when it cannot be read */
function maskFor(src: THREE.Texture): { mask: THREE.DataTexture; near: THREE.DataTexture } {
  const old = masks.get(src);
  if (old && old.version === src.version) return old;
  const img = src.image as (CanvasImageSource & { width?: number; height?: number }) | null | undefined;
  const w = img?.width, h = img?.height;
  if (!w || !h || typeof document === "undefined") return old || blankMask();
  try {
    scratch = scratch || document.createElement("canvas");
    if (scratch.width !== w || scratch.height !== h) { scratch.width = w; scratch.height = h; }
    const g = scratch.getContext("2d", { willReadFrequently: true }); if (!g) return old || blankMask();
    g.clearRect(0, 0, w, h); g.drawImage(img as CanvasImageSource, 0, 0);
    const b = bakeTextMask(g.getImageData(0, 0, w, h).data, w, h, src.colorSpace === THREE.SRGBColorSpace, src.flipY);
    if (old && old.w === b.w && old.h === b.h) {   // same size: refill in place
      (old.mask.image as { data: Uint8Array }).data.set(b.rgba); (old.near.image as { data: Uint8Array }).data.set(b.near);
      old.mask.needsUpdate = old.near.needsUpdate = true; old.version = src.version; return old;
    }
    if (old) { old.mask.dispose(); old.near.dispose(); } else src.addEventListener("dispose", () => { const e = masks.get(src); if (e) { e.mask.dispose(); e.near.dispose(); masks.delete(src); } });
    const t = makeMaskTextures(src, b), e = { version: src.version, w: b.w, h: b.h, ...t };
    masks.set(src, e); return e;
  } catch { return old || blankMask(); }   // a tainted canvas cannot be read: no text search
}
const paperLinear: THREE.Color = new THREE.Color().setRGB(PAPER[0] / 255, PAPER[1] / 255, PAPER[2] / 255, THREE.SRGBColorSpace);

/** Re-skin one material in place.
 *  Lit meshes (panel walls, rims, gauge, outline hull): the whole surface becomes one pencil on paper.
 *  Spatial"s painted faces (unlit planes with a canvas texture: panel face, button face, labels): the flat colour areas become
 *  pencil on paper, while text and icons are kept crisp: a texel that stands out from its blurred surroundings is left as is. */
export function paperifyMaterial(m: PaperMaterial, wax: WaxTexture, { scale = 3.6, ink = 1, box = null, tint = null, tintAmount = 0.35, outline = null, quality = "full" }: PaperifyOptions = {}): boolean {
  if (!m || m.userData.goozzPaper || m.isMeshPhysicalMaterial) return false;
  const lit = m.isMeshStandardMaterial && !m.map && !m.transparent, painted = m.isMeshBasicMaterial && m.map && m.opacity > 0.5;
  if (!lit && !painted) return false;
  if (lit) { m.roughness = 1; m.metalness = 0; m.envMapIntensity = 0.3; }
  const search = painted && quality === "full";   // look for text and icons? (the baked mask)
  const uniforms: Record<string, { value: any }> = { ppMap: { value: wax.map }, ppScale: { value: scale }, ppCov: { value: wax.coverage }, ppInk: { value: ink }, ppPaper: { value: paperLinear }, ppCta: { value: SPATIAL_TOKEN_DEFAULTS.paper.ctaContrast }, ppFloor: { value: SPATIAL_TOKEN_DEFAULTS.paper.labelFloor }, ppOff: { value: new THREE.Vector2(Math.random() * 10, Math.random() * 10) }, ppBoxMin: { value: box ? box.min.clone() : new THREE.Vector3(-1, -1, -1) }, ppBoxMax: { value: box ? box.max.clone() : new THREE.Vector3(1, 1, 1) }, ppReveal: { value: 1 }, ppLitMax: { value: 1 }, ppOutS: { value: vec3Of(unitRgb(outline || [-9, -9, -9])) }, ppLineL: { value: lineLinear(outline) }, ppSee: { value: painted && seeThrough(m.map.image) ? 1 : 0 }, ppTint: { value: vec3Of(unitRgb(tint || PAPER)) }, ppTintAmt: { value: tint ? tintAmount : 0 }, ppMask: { value: search ? maskFor(m.map).mask : null }, ppNear: { value: search ? maskFor(m.map).near : null }, ppTexel: { value: new THREE.Vector2(1 / ((m.map && m.map.image && m.map.image.width) || 512), 1 / ((m.map && m.map.image && m.map.image.height) || 512)) } };
  m.onBeforeCompile = (sh: any) => {
    Object.assign(sh.uniforms, uniforms);
    sh.vertexShader = sh.vertexShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vPPpos; varying vec3 vPPnrm; varying vec3 vPPloc;")
      .replace("#include <project_vertex>", `#include <project_vertex>
        vPPloc = transformed; vPPpos = transformed * vec3(length(modelMatrix[0].xyz), length(modelMatrix[1].xyz), length(modelMatrix[2].xyz)); vPPnrm = ${lit ? "objectNormal" : "vec3(0.0, 0.0, 1.0)"};   // object space: the pencil stays on the object when it moves (XR panels are dragged around)`);
    sh.fragmentShader = sh.fragmentShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vPPpos; varying vec3 vPPnrm; varying vec3 vPPloc; uniform vec3 ppBoxMin, ppBoxMax; uniform sampler2D ppMap; uniform float ppScale, ppCov, ppInk; uniform vec3 ppPaper; uniform vec2 ppOff, ppTexel; uniform sampler2D ppMask, ppNear; uniform vec3 ppTint; uniform float ppTintAmt, ppReveal, ppSee, ppLitMax; uniform vec3 ppOutS, ppLineL; uniform float ppCta, ppFloor;\nvec3 ppS(vec3 c) { return pow(max(c, 0.0), vec3(1.0 / 2.2)); } vec3 ppL(vec3 c) { return pow(max(c, 0.0), vec3(2.2)); }")
      .replace("#include <map_fragment>", `#include <map_fragment>
        {
          vec3 w = pow(abs(normalize(vPPnrm)), vec3(4.0)); w /= (w.x + w.y + w.z);
          vec3 p = vPPpos / ppScale;
          // the outline is drawn with its own, darker pencil (as in 2D): Spatial paints every outline (the band a piece stands on,
          // the border on its face) in --gz-outline, which Paper keeps soft for cards; on a piece it would read as a pale ring
          float ppLine = 1.0 - smoothstep(0.04, 0.09, length(ppS(diffuseColor.rgb) - ppOutS)); diffuseColor.rgb = mix(diffuseColor.rgb, ppLineL, ppLine);
          ${painted ? `vec4 tz = texture2D(ppMap, p.xy + ppOff);                   // a painted face is flat (normal +z): one tap, same as the blend
          float wax = tz.r, clk = tz.g;` : quality === "fast" ? `vec3 wa = abs(normalize(vPPnrm));                        // fast: the tile from the dominant axis only
          vec2 pu = wa.x > max(wa.y, wa.z) ? p.zy : (wa.y > wa.z ? p.xz : p.xy); vec4 tz = texture2D(ppMap, pu + ppOff);
          float wax = tz.r, clk = tz.g;` : `vec4 tx = texture2D(ppMap, p.zy + ppOff), ty = texture2D(ppMap, p.xz + ppOff), tz = texture2D(ppMap, p.xy + ppOff);
          float wax = tx.r * w.x + ty.r * w.y + tz.r * w.z, clk = tx.g * w.x + ty.g * w.y + tz.g * w.z;`}
          // motion: the hand moves across the piece (top-left to bottom-right) laying patches in the tile"s own stroke order;
          // the content is written in last, left to right (same schedule as 2D: colouring by 0.8, content 0.7-1)
          vec2 rel = ${painted ? "vMapUv" : "clamp((vPPloc.xy - ppBoxMin.xy) / max(ppBoxMax.xy - ppBoxMin.xy, vec2(1e-4)), 0.0, 1.0)"};
          float drawT = 0.05 + 0.7 * (0.55 * clamp((rel.x + 1.0 - rel.y) * 0.5, 0.0, 1.0) + 0.45 * clk);
          float shown = clamp((ppReveal - drawT) / 0.06, 0.0, 1.0), written = clamp((ppReveal - 0.7 - 0.28 * rel.x) / 0.04, 0.0, 1.0);
          ${painted ? `
          ${search ? `vec4 mk = texture2D(ppMask, vMapUv);                           // baked once per canvas: the ring ~12 texels out (mean colour, how far it differs) ...
          vec3 around = mk.rgb; float far = mk.a * ${MASK_FAR_MAX.toFixed(4)}, near = max(texture2D(ppNear, vMapUv).r * ${MASK_FAR_MAX.toFixed(4)}, far);   // ... and ~26 texels out
          ` : `vec3 around = diffuseColor.rgb; float far = 0.0, near = 0.0;                // fast: no text search
          `}          float ink2 = max(smoothstep(0.07, 0.16, far), step(diffuseColor.a, 0.98));   // (labels on see-through planes stay as drawn too)                                  // text, icons, rules (and a hair around them): keep as drawn
          vec3 base = mix(diffuseColor.rgb, around, ink2);                         // the flat colour under it
          ` : "vec3 base = diffuseColor.rgb; float ink2 = 0.0;"}
          // solve in sRGB (how the eye mixes paper and pigment); a dark colour needs more wax, so press harder there
          vec3 P = ppS(ppPaper), B = ppS(base);
          // near-white surfaces (cards, gauge faces) take a little of the secondary colour, as in 2D: otherwise there is no pencil to see
          float pale = 1.0 - smoothstep(0.06, 0.2, max(max(P.r - B.r, P.g - B.g), P.b - B.b) / max(P.g, 1e-3));
          B = mix(B, ppTint, ppTintAmt * pale);
          vec3 T = mix(P, B, ppInk);
          vec3 need3 = (P - T) / max(P, vec3(1e-3)); float need = max(max(need3.r, need3.g), need3.b);
          float cov = max(ppCov, need * 1.05);
          float w2 = clamp(1.0 - pow(1.0 - wax, cov / ppCov), 0.0, 1.0);           // harder pressure: same strokes, fewer gaps
          float under = 0.85 * smoothstep(0.35, 0.85, need);                       // strong colours get an even first layer, so the paper only peeks through
          // a CTA (a strong colour): the hand presses harder over the middle, where the label sits, and eases off toward the rim
          vec3 hc = (ppBoxMax + ppBoxMin) * 0.5, hs = max((ppBoxMax - ppBoxMin) * 0.5, vec3(1e-3));
          vec2 q = max(abs(${painted ? "(vMapUv - 0.5) * 2.0 * hs.xy" : "vPPloc.xy - hc.xy"}) - hs.xy * vec2(0.62, 0.42), 0.0);
          float zone = 1.0 - smoothstep(0.0, hs.y * 0.45, length(q));
          float focus = zone * smoothstep(0.35, 0.6, need);
          // Where the label sits on a strong colour, solve for a colour the label stays readable on (same rule as 2D):
          // the label is light or dark, whichever reads better on the colour (as the kit"s on-colours are chosen); the paper
          // specks lighten the face, so aim the pencil at 6:1 (WCAG AA 4.5 with room), changing lightness only.
          float lightLabel;
          {
            vec3 tl = ppL(T); float L = dot(tl, vec3(0.2126, 0.7152, 0.0722));
            float cw = 1.05 / (L + 0.05), cd = (L + 0.05) / 0.07; lightLabel = step(cd, cw);                    // vs white, vs a near-black label (L 0.02)
            float goal = cw >= cd ? min(L, 1.05 / ppCta - 0.05) : max(L, ppCta * 0.07 - 0.05);
            vec3 safe = cw >= cd ? ppS(tl * goal / max(L, 1e-4)) : ppS(mix(tl, vec3(1.0), (goal - L) / max(1.0 - L, 1e-4)));
            T = mix(T, safe, zone * smoothstep(0.35, 0.6, need));
          }
          need3 = (P - T) / max(P, vec3(1e-3)); need = max(need, max(max(need3.r, need3.g), need3.b)); cov = max(cov, need * 1.05);
          w2 = 1.0 - pow(1.0 - w2, 0.85 + 0.9 * focus);
          under *= 0.75 + 0.25 * focus + (1.0 - smoothstep(0.35, 0.6, need)) * 0.4;
          w2 = under + (1.0 - under) * w2; cov = under + (1.0 - under) * min(cov, 1.0);
          ${painted ? "w2 = mix(w2, 1.0, 0.5 * smoothstep(0.07, 0.16, max(near, far)));     // colour carefully, solidly, around the letters so they read" : ""}
          vec3 pencil = clamp(P + (T - P) / cov, 0.0, 1.0);                          // one pencil...
          vec3 drawn = ppL(mix(P, pencil, w2 * shown));                             // ...on white paper
          // under the label, a gap in the wax must not become a light speck the label is lost on: the grain stays, but no texel
          // there is lighter (for a light label) or darker (for a dark one) than 5:1 against it
          {
            float Ld = dot(drawn, vec3(0.2126, 0.7152, 0.0722)), capW = 1.05 / ppFloor - 0.05, capD = ppFloor * 0.07 - 0.05;
            vec3 toW = drawn * min(1.0, capW / max(Ld, 1e-4)), toD = mix(drawn, vec3(1.0), clamp((capD - Ld) / max(1.0 - Ld, 1e-4), 0.0, 1.0));
            drawn = mix(drawn, mix(toD, toW, lightLabel), focus * shown);
          }
          diffuseColor.rgb = mix(drawn, diffuseColor.rgb, ink2 * mix(written, 1.0, ppSee));
          diffuseColor.a *= mix(1.0, written, ppSee);
          diffuseColor.rgb = mix(diffuseColor.rgb, ppL(mix(ppS(diffuseColor.rgb), P, 0.4 * (1.0 - wax))), ppLine * ink2);   // the outline is wax on grain too: small gaps                              // see-through label planes: written in
        }`);
    // paper does not shine: light may shade it (the walls, the underside) but never lift it above the pencil"s colour,
    // so a bevel turned to the light shows no bright rim
    if (lit) sh.fragmentShader = sh.fragmentShader.replace("#include <opaque_fragment>", "outgoingLight = min(outgoingLight, diffuseColor.rgb * ppLitMax);\n#include <opaque_fragment>");
  };
  m.customProgramCacheKey = () => (lit ? "goozzPaperLit" : "goozzPaperPainted") + (quality === "fast" ? "Fast" : "");
  if (search) m.onBeforeRender = () => {   // Spatial repaints its canvases (hover, press, live values): bake the mask again, before the draw
    const e = maskFor(m.map); if (uniforms.ppMask.value !== e.mask) { uniforms.ppMask.value = e.mask; uniforms.ppNear.value = e.near; }
  };
  m.userData.goozzPaper = true; m.userData.ppU = uniforms; m.needsUpdate = true; return true;
}


/** a CSS colour as an sRGB triple (0..255), or null when the browser does not read it */
function parseCss(value: string): RGB | null {
  try {
    if (typeof document === "undefined") return null;
    const c = document.createElement("canvas").getContext("2d");
    if (!c) return null;
    c.fillStyle = value;
    const h = c.fillStyle;
    return h[0] === "#" ? ([1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)) as RGB) : null;
  } catch {
    return null;
  }
}
const cssColor = (name: string): RGB | null => {
  if (typeof document === "undefined" || typeof getComputedStyle !== "function") return null;
  return parseCss(getComputedStyle(document.documentElement).getPropertyValue(name).trim());
};

/** the outline pencil as a linear colour for the shader */
function lineLinear(outline: RGB | null): THREE.Vector3 {
  const d = lineColor(outline);
  const c = new THREE.Color().setRGB(d[0] / 255, d[1] / 255, d[2] / 255, THREE.SRGBColorSpace);
  return new THREE.Vector3(c.r, c.g, c.b);
}

/** motion: each piece is drawn in front of you when it first appears (not when Spatial swaps its material on hover/press).
 *  Containers first, what sits on them after (by depth under <SpatialPaper>), left to right; duration in seconds. */
export function SpatialPaper({ scale = 3.6, ink = 1, tile, tint, tintAmount = 0.35, motion = "none", duration = 1.2, speed = 1, progress, quality = "full", active: activeProp, children }: SpatialPaperProps) {
  const colors = useGoozzSpatialColors();
  const active = activeProp ?? Boolean(colors.isPaper);
  const live = React.useRef<LiveDraw[]>([]);
  const tone = React.useMemo(() => (tint ? parseCss(tint) : cssColor("--gz-secondary")), [tint, colors]);
  // read again when the palette changes (the colours Spatial resolves change with it)
  const outline = React.useMemo(() => cssColor("--gz-outline"), [colors]);
  const group = React.useRef<THREE.Group>(null);
  const pieces = React.useRef(new WeakMap<THREE.Object3D, Piece>());
  const landing = React.useRef(new WeakSet<THREE.Object3D>());
  const doneAt = React.useRef(new WeakMap<THREE.Object3D, number>());   // when each component's first drawing ends
  const base = React.useRef(new WeakMap<THREE.Object3D, THREE.Vector3>());   // each component's own scale, before landing
  const baseOf = (o: THREE.Object3D): THREE.Vector3 => { let b = base.current.get(o); if (!b) { b = o.scale.clone(); base.current.set(o, b); } return b; };
  // the wax tile is painted once, and only when something is re-skinned
  const wax = React.useMemo(() => (active ? waxTexture(tile as Record<string, number | number[]> | undefined) : null), [active]);
  // Spatial re-creates materials and adds pieces (a check mark) when palette / state changes: re-scan every frame, so a new
  // piece is never shown in plastic first. Pieces already re-skinned are skipped on a flag, so a scan is a cheap walk.
  useFrame(({ clock }) => {
    if (!active || !wax) return;
    const now = clock.elapsedTime, dur = duration * speed;
    if (progress !== undefined) {   // fixed (docs, screenshots): every piece at this point of its drawing, landing included
      const k = land(progress);
      group.current?.children.forEach((c) => { const b0 = baseOf(c); c.scale.set(b0.x * k[0], b0.y * k[1], b0.z); });
      group.current?.traverse((o) => { if ((o as THREE.Mesh).isMesh) materialsOf(o).forEach((m) => { if (m?.userData.ppU) m.userData.ppU.ppReveal.value = progress; }); });
    }
    else live.current = live.current.filter(({ u, p }) => {
      // like hand-drawn animation: the drawing advances on twos (12 steps a second); while it is being drawn the strokes
      // shiver a little from step to step (line boil), and the piece lands with a small squash & stretch when done
      const cartoon = p.style === "cartoon", raw = (now - p.start) / dur, stepN = Math.floor(Math.max(0, now - p.start) * 12), s = Math.min(1.1, Math.max(0, cartoon ? stepN / (12 * dur) : raw));
      u.ppReveal.value = s;
      if (!u.ppOff0) u.ppOff0 = u.ppOff.value.clone();
      const b = cartoon && s < 0.8 ? 0.0025 : 0; u.ppOff.value.set((u.ppOff0 as THREE.Vector2).x + Math.sin(stepN * 12.9898) * b, (u.ppOff0 as THREE.Vector2).y + Math.sin(stepN * 78.233) * b);
      const root: THREE.Object3D | null = cartoon && p.lander && p.root ? p.root : null; if (root) { const k = land(raw), b0 = baseOf(root); root.scale.set(b0.x * k[0], b0.y * k[1], b0.z); }
      return raw < 1.1;
    });
    if (!group.current) return;
    const wp = new THREE.Vector3();
    group.current.traverse((o) => {
      if (!(o as THREE.Mesh).isMesh) return;
      const mesh = o as THREE.Mesh;
      materialsOf(o).forEach((m) => {
        if (!m || m.userData.goozzPaper) return;
        if (!mesh.geometry.boundingBox) mesh.geometry.computeBoundingBox();
        if (!paperifyMaterial(m, wax, { scale, ink, box: mesh.geometry.boundingBox, tint: tone, tintAmount, outline, quality })) return;
        const u = m.userData.ppU as Uniforms;
        let piece = pieces.current.get(o);
        if (!piece) {   // first time this piece shows: schedule its drawing
          // opt out per object: userData.ppMotion = 'none' | 'draw' | 'cartoon' on the piece or any parent (most specific wins)
          let own: string | undefined;
          for (let q: THREE.Object3D | null = o; q && !own; q = q.parent) own = q.userData?.ppMotion;
          const st = resolveStyle(motion, prefersReducedMotion(), own);
          if (st === "none") { pieces.current.set(o, { start: -1e9 }); return; }
          piece = { start: 0, style: st };
          let depth = 0, root: THREE.Object3D = o;
          for (let q = o.parent; q && q !== group.current; q = q.parent) { depth++; root = q; }
          o.getWorldPosition(wp);
          const start = pieceStart(doneAt.current.get(root), now, now + Math.min(depth, 8) * 0.12 * speed + Math.max(0, wp.x + 3) * 0.08 * speed);
          if (start < 0) { pieces.current.set(o, { start }); return; }   // the component is drawn: a new piece shows at once
          piece.root = root;   // the component this piece belongs to (direct child of <SpatialPaper>): it lands as a whole,
          if (!landing.current.has(root)) { landing.current.add(root); piece.lander = true; }   // timed by its first piece
          piece.start = start;
          doneAt.current.set(root, Math.max(doneAt.current.get(root) ?? 0, start + dur * 1.1));
          pieces.current.set(o, piece);
        }
        if (progress === undefined && now - piece.start < dur * 1.1) { u.ppReveal.value = Math.max(0, (now - piece.start) / dur); live.current.push({ u, o, p: piece }); }
      });
    });
  });
  // the key remounts the children when the material changes, so every piece gets a fresh material
  return <group key={active ? "paper" : "plain"} ref={group}>{children}</group>;
}
