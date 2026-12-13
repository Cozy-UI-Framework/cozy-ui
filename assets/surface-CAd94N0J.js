var e=`// SpatialSurface: one face of the kit in 3D. Tactile plastic or Liquid Glass, extruded and painted from the
// same tokens as the 2D stylesheets (.gz-button and .gz-card anatomy, src/styles/glass.css).
import * as React from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import {
  adjustColor,
  brightnessInLinearLight,
  colorWithAlpha,
  resolveSpatialSurface,
  mixHexColors,
  type GoozzSpatialColors,
  type GoozzSpatialMaterial,
  type SpatialFeedback,
  type SpatialGlassFill,
  type SpatialJewel,
  type SpatialShade,
  type SpatialGlassVeil,
  type SpatialSurfaceLook,
  type SpatialSurfaceState,
  type SpatialTone,
  resolveSpatialGlassVeil,
  resolveSpatialJewel,
  SPATIAL_REST,
  type SpatialPose,
} from "./material";
import { canvasSizeFor, SPATIAL_METERS_PER_PX } from "./units";
import type { SpatialTokens } from "./tokens";
import type { SpatialBox, SpatialSurfaceFrame } from "./frame";
import { disposeGpu, traceFace, traceRoundedRect } from "./geometry";
import { createFaceShape, createRingShape, FACE_CURVE_SEGMENTS } from "./shapes";
import { makeCanvasTexture } from "./texture";
import {
  canvasGradient,
  createCanvas,
  fillGradientToken,
  paintInsetFrame,
  parseInsetShadows,
  paintInsetShadows,
  paintJewel,
  paintShade,
  plasticRecipe,
  GLASS_INSET,
  glassInset,
} from "./paint";
import {
  createSpatialGlassMaterial,
  createSpatialLitMaterial,
  SPATIAL_MATERIAL,
  SpatialDimContext,
  SpatialGlassMaterial,
  SpatialLitMaterial,
  SpatialOverlayContext,
  SpatialUnlitMaterial,
} from "./materials";
import { useGoozzSpatialTheme } from "./theme";
import { kitAnimation } from "./kit-keyframes";
import { useSpatialLoop, useSpatialTween } from "./use-motion";

/**
 * How a face is painted over its colour, each the 2D rule it is named after: "button" the satin dome of .gz-button
 * (and the .gz-input well when the relief is sunken); "card" the surface gradient of .gz-card; "popover" the
 * floating board of .gz-popover and .gz-menu; "dialog" and "sheet" the framed boards of .gz-dialog and .gz-sheet;
 * "tag" the little tag of .gz-tooltip; "toast" .gz-toast: the satin dome and the rim with its dark foot line; "field" the well
 * you write in (.gz-input), by its own states: hovered it lightens to --gz-surface-top, and with the focus its rim
 * takes --gz-primary with a hairline of it inside; "plastic" the satin dome and the rim light without the bevel and
 * without the glint (.gz-toggle, a checked .gz-checkbox); "plain" nothing but the colour; "well" the satin dome in the
 * shadows of a well, on a raised block (.gz-toggle[data-state="on"]); "jewel" the radial gradient of a round piece
 * (.gz-switch__thumb, .gz-radio__dot); "none" no face at all, for a piece that is only its content.
 * Every inset shadow begins at the padding edge, inside the border, as a browser draws one.
 */
export type SpatialSurfaceFinish = "button" | "card" | "popover" | "dialog" | "sheet" | "tag" | "toast" | "field" | "plastic" | "plain" | "well" | "jewel" | "none";
export type SpatialSurfaceRelief = "raised" | "sunken" | "flat";
export type SpatialFaceShape = "rect" | "circle";

/**
 * What a surface's hit volume tells its handlers: the pointer, where its ray landed, and the object hit, which
 * can capture the pointer so that it keeps receiving its moves until it releases it.
 */
export type SpatialSurfacePointerEvent = {
  stopPropagation: () => void;
  pointerId?: number;
  /** Where the ray met the hit volume, in world coordinates. */
  point?: { x: number; y: number; z: number };
  /** The ray that met it: facePointOf finds where it meets the face itself, behind the hit volume. */
  ray?: THREE.Ray;
  /** The DOM event behind it, when the pointer is on the page. */
  nativeEvent?: Event & { shiftKey?: boolean };
  target?: { setPointerCapture?: (pointerId: number) => void; releasePointerCapture?: (pointerId: number) => void } | null;
};

/** Pointer handlers as useSpatialControl returns them, plus a plain click for surfaces that only select and a move for a thumb being dragged. */
export type SpatialSurfaceHandlers = {
  onPointerOver?: (event: SpatialSurfacePointerEvent) => void;
  onPointerOut?: (event: SpatialSurfacePointerEvent) => void;
  onPointerDown?: (event: SpatialSurfacePointerEvent) => void;
  onPointerMove?: (event: SpatialSurfacePointerEvent) => void;
  onPointerUp?: (event: SpatialSurfacePointerEvent) => void;
  onPointerCancel?: (event: SpatialSurfacePointerEvent) => void;
  /** The browser took the captured pointer back without a release: a dragged thumb has to let go. */
  onLostPointerCapture?: (event: SpatialSurfacePointerEvent) => void;
  onClick?: (event: SpatialSurfacePointerEvent) => void;
  /** A double click, where the ray landed. */
  onDoubleClick?: (event: SpatialSurfacePointerEvent) => void;
  /** A wheel over the face: what it asks along each axis, in px or in lines as \`deltaMode\` says (0 px, 1 lines). */
  onWheel?: (event: SpatialSurfaceWheelEvent) => void;
};

/** What a wheel over a surface's hit volume tells its handler. */
export type SpatialSurfaceWheelEvent = SpatialSurfacePointerEvent & { deltaX: number; deltaY: number; deltaMode: number; shiftKey: boolean };

// The frames of a face (what a box of design px is on it) are ./frame: dependency-free, and so tested without node_modules.
export { centredFrame, innerFrame, offsetFrame, type SpatialBox, type SpatialSurfaceFrame } from "./frame";

/** Label colour of the nearest surface, for text that sits on it. */
export const SpatialInkContext = React.createContext<string | null>(null);
export const SpatialSurfaceFrameContext = React.createContext<SpatialSurfaceFrame | null>(null);
/**
 * Where a surface's face starts in the transparent sort order. Each nested surface (a row on a card, text on
 * the row) draws two steps later than the face it sits on, so stacking never depends on the camera.
 */
export const SpatialOrderContext = React.createContext(0);

/** The face a component is mounted on, if any: design px sizes and where to place them. */
export function useSpatialFrame(): SpatialSurfaceFrame | null {
  return React.useContext(SpatialSurfaceFrameContext);
}

/**
 * Where a control stands when it is given as a box of the frame around it (\`useSpatialFrame\`): as big as its
 * box, at the centre of it, the way a control is sized and placed on a 2D board, in design px. Without a box it
 * stands at \`position\`, in metres, and is as big as its own size says (\`size\` is then null). \`unit\` is metres
 * per design px when there is no frame to say it.
 */
export function useSpatialPlacement(box: SpatialBox | undefined, lift: number, position: [number, number, number], unit: number) {
  const frame = useSpatialFrame();
  if (!box) return { at: position, size: null as [number, number] | null };
  const k = frame?.px ?? unit;
  return { at: frame?.place(box, lift) ?? [0, 0, unit * lift], size: [box.width * k, box.height * k] as [number, number] };
}

/**
 * Where the ray of a pointer event meets the face of a surface. The hit volume of a surface stands in front of its
 * face, so where the ray lands on that volume is not where it lands on the face; the ray itself is. \`root\` is the
 * group of the surface (what its \`ref\` returns), whose face is its z = 0, and \`out\` is written in metres in the
 * root's own space (y up). Null when the ray runs along the face, or meets it behind the pointer.
 */
export function facePointOf(root: THREE.Object3D, ray: THREE.Ray, out: THREE.Vector3): THREE.Vector3 | null {
  root.updateWorldMatrix(true, false);
  FACE_RAY.copy(ray).applyMatrix4(FACE_INVERSE.copy(root.matrixWorld).invert());
  return FACE_RAY.intersectPlane(FACE_PLANE, out);
}
const FACE_RAY = new THREE.Ray();
const FACE_PLANE = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);
const FACE_INVERSE = new THREE.Matrix4();

/** Where .gz-button::before puts the glint bar, in design px of the face: how far in and down it stands, and how tall it is. */
export type SpatialGlint = { top: number; left: number; height: number };

/** .gz-button::before, the specular glint bar: top 4px; left 10px; width min(38%, 38px); height 4px. */
const GLINT: SpatialGlint = { top: 4, left: 10, height: 4 };
/** How wide that bar is, of the padding box: min(38%, 38px), the same for the small button. */
const GLINT_WIDTH = { share: 0.38, max: 38 };
/** Where --gz-surface sits in the .gz-card background gradient. */
const CARD_FACE_MID = 0.38;
/**
 * .gz-card, inside its border: inset 0 3px 0 color-mix(in srgb, var(--gz-surface-top) 88%, #fff), inset 0 8px 14px -8px
 * rgb(255 255 255 / 0.24), inset 0 -6px 0 rgb(0 0 0 / 0.06). A card that is hovered keeps 28% of the soft light.
 */
const CARD_EDGE = { top: 3, topMix: 0.88, light: 8, lightBlur: 14, lightAlpha: 0.24, lightAlphaHover: 0.28, foot: 6, footAlpha: 0.06 } as const;
/** .gz-tooltip: inset 0 2px 0 rgb(255 255 255 / 0.18). */
const TAG_LIGHT = 0.18;
/** .gz-dialog: the light and the shade inside its top and bottom edges (inset 0 8px 0 4px, inset 0 -8px 0 4px). */
const DIALOG_EDGE = { inset: 4, depth: 8, light: 0.3, shade: 0.14 } as const;
/** .gz-dialog and .gz-sheet: inset 0 0 0 4px var(--gz-outline-soft). */
const BOARD_FRAME = 4;
/** .gz-toast: inset 0 -4px 0 rgb(0 0 0 / 0.07). */
const TOAST_LIP = { depth: 4, alpha: 0.07 } as const;
/** The border each finish wears when none is given, in design px: --gz-border-frame on the framed boards, --gz-border-thin on a tag, --gz-border-thick everywhere else. */
const FINISH_BORDER: Record<SpatialSurfaceFinish, "thin" | "thick" | "frame"> = {
  button: "thick",
  card: "thick",
  popover: "thick",
  dialog: "frame",
  sheet: "frame",
  tag: "thin",
  toast: "thick",
  // .gz-input: --gz-border-thick, and under Liquid Glass a clear one as wide (glass.css: border-color transparent)
  field: "thick",
  // .gz-toggle and a checked .gz-checkbox take their piece's own border; a checkbox is --gz-border-thick, a toggle --gz-border-thin, which it gives
  plastic: "thick",
  plain: "thick",
  well: "thick",
  jewel: "thick",
  none: "thick",
};
/** The corner radius each finish wears when none is given: the 2D rule's own. Under glass a control is a capsule (--gz-radius-full); a card takes the glass board's extra (.gz-card under glass), a tag is a capsule (.gz-tooltip under glass). */
const FINISH_RADIUS: Record<SpatialSurfaceFinish, { plastic: "sm" | "md" | "lg" | "xl"; glass: "sm" | "md" | "lg" | "xl" | "full" }> = {
  // .gz-button
  button: { plastic: "md", glass: "full" },
  // .gz-card, and calc(var(--gz-radius-lg) + var(--gz-glass-board-radius-extra)) under glass
  card: { plastic: "lg", glass: "lg" },
  // .gz-popover, .gz-menu
  popover: { plastic: "lg", glass: "lg" },
  // .gz-dialog
  dialog: { plastic: "xl", glass: "xl" },
  // .gz-sheet
  sheet: { plastic: "xl", glass: "xl" },
  // .gz-tooltip, and var(--gz-radius-full) under glass
  tag: { plastic: "sm", glass: "full" },
  // .gz-toast
  toast: { plastic: "lg", glass: "lg" },
  // .gz-input: --gz-radius-md, under Liquid Glass too
  field: { plastic: "md", glass: "md" },
  // .gz-toggle: --gz-radius-md, and a capsule under glass; a checkbox gives its own (--gz-radius-sm)
  plastic: { plastic: "md", glass: "full" },
  plain: { plastic: "md", glass: "full" },
  well: { plastic: "md", glass: "full" },
  jewel: { plastic: "md", glass: "full" },
  none: { plastic: "md", glass: "full" },
};

/** How wide the border of a face is, in design px: none under Liquid Glass (glass.css: border-width 0), else the token its finish takes. A field keeps its border under glass, clear though it is: what it holds is laid out inside it. */
export function spatialBorderPx(finish: SpatialSurfaceFinish, glass: boolean, tokens: SpatialTokens): number {
  return glass && finish !== "field" ? 0 : tokens.border[FINISH_BORDER[finish]];
}
/** .gz-input under glass on focus: --gz-surface-top kept at 88% (glass.css, .gz-input:where(:focus-visible)). */
export const SPATIAL_FIELD_FOCUS_KEEP = 0.88;
/** The caret of a field is as wide as this border token. There is no token for a caret: the browser draws its own about a CSS px wide. */
export const SPATIAL_CARET_PX = "thin";
/** .gz-input background: the well lightens from --gz-surface-sunken to --gz-surface within this depth. */
const INPUT_WELL_DEPTH = 14;
/** Dash and gap of a disabled block's dashed border, as multiples of the border width. */
const DASH = { dash: 1.8, gap: 1.2 };
/** .gz-button:focus-visible: a 3px outline 3px out, so the ring runs from one to two --gz-border-thick beyond the face. */
const FOCUS_RING = { from: 1, to: 2 };
/** .gz-status[data-selected]: 0 0 0 3px, a band one --gz-border-thick wide flush with the face. */
const SELECTED_RING = { from: 0, to: 1 };
/** .gz-switch[data-error="true"]: 0 0 0 3px of --gz-danger at 26%; .gz-input[aria-invalid] and .gz-slider[data-error] keep 25%. */
const INVALID_RING = { from: 0, to: 1, alpha: 0.26 };
/** Metres between planes stacked on a face (face, then content): further apart than the depth buffer can confuse at arm's length. */
export const SPATIAL_PLANE_GAP = 0.0006;
/** Share of the sheen alpha that comes back as a glow at the bottom edge of glass, which has no backdrop to blur. */
const GLASS_FOOT_GLOW = 0.5;
/** Smallest wall height that still renders: a zero scale would collapse the normals. */
const MIN_WALL = 1e-4;

type Face = { ctx: CanvasRenderingContext2D; k: number; width: number; height: number; radius: number; shape: SpatialFaceShape };

function traceFacePath(face: Face, inset = 0) {
  traceFace(face.ctx, face.shape, inset, inset, face.width - 2 * inset, face.height - 2 * inset, Math.max(0, face.radius - inset));
}

/** A box in canvas px. */
type Box = { x: number; y: number; w: number; h: number };

/**
 * The padding box of a face: inside its border, which is \`border\` design px wide. A browser lays a background
 * image out on it, and an inset shadow begins at its edge.
 */
function paddingBox(face: Face, border: number): Box {
  const inset = border * face.k;
  return { x: inset, y: inset, w: face.width - 2 * inset, h: face.height - 2 * inset };
}

/** Clips to the padding edge of a face and paints there; nothing when the border leaves no room. */
function insideBorder(face: Face, padding: Box, paint: () => void) {
  if (padding.w <= 0 || padding.h <= 0) return;
  face.ctx.save();
  traceFace(face.ctx, face.shape, padding.x, padding.y, padding.w, padding.h, Math.max(0, face.radius - padding.x));
  face.ctx.clip();
  paint();
  face.ctx.restore();
}

/** .gz-button::before, where the button puts it: the glint is absolutely placed in the padding box, 4px down and 10px in (.gz-button--sm::before: 3px and 6px). */
function paintGlint(ctx: CanvasRenderingContext2D, k: number, padding: Box, specular: string | undefined, glint: SpatialGlint) {
  const w = Math.min(padding.w * GLINT_WIDTH.share, GLINT_WIDTH.max * k);
  const h = glint.height * k;
  const x = padding.x + glint.left * k;
  const y = padding.y + glint.top * k;
  traceRoundedRect(ctx, x, y, w, h, h / 2);
  fillGradientToken(ctx, specular, { x, y, w, h });
}

/** What a surface adds to its tone: the border and the band under it in design px, a shade and a jewel. */
type Anatomy = {
  /** Border width in design px, as the 2D rule gives it. */
  border: number;
  /** The part of that border the rounded edge of the cap already draws, in design px; the face paints the rest. */
  edge: number;
  shade: SpatialShade | null;
  jewel: SpatialJewel | null;
  invalid: boolean;
  /** The dark lower lip inside the face, in design px, and the share of black it is. */
  lip: number;
  lipAlpha: number;
  /** Whether the piece has the keyboard focus (a field: any focus), and whether the pointer is over it. */
  focus: boolean;
  hover: boolean;
  /** Whether the piece is disabled: a field is then its colour alone, without the well (.gz-input:disabled), and so is a button. */
  disabled: boolean;
  /** Whether the piece is pressed: a button then wears the well in place of its rim and bevel (.gz-button:active). */
  pressed: boolean;
  /** Where the glint bar of a button stands on its face (.gz-button::before, or .gz-button--sm::before). */
  glint: SpatialGlint;
};

/**
 * The rim of a field that has the focus (.gz-input:focus, in either material): --gz-primary, a hairline of it
 * along the inside of the border (inset 0 0 0 1px), and before it the well shadows, where they are not painted
 * yet (\`shadows\`). An invalid field has the well shadows without the hairline: its rule comes after the focus
 * rule and replaces what the focus gives. \`border\` is the field's border in design px.
 */
function paintFieldFocus(ctx: CanvasRenderingContext2D, face: Face, tokens: SpatialTokens, colours: { primary: string }, border: number, shadows: boolean, line: boolean) {
  const padding = paddingBox(face, border);
  if (shadows) insideBorder(face, padding, () => paintInsetShadows(ctx, parseInsetShadows(tokens.shadow.well), padding, face.k, Math.max(0, face.radius - padding.x)));
  if (!line) return;
  paintInsetFrame(ctx, padding, Math.max(0, face.radius - padding.x), { x: 0, y: 0, spread: 1, color: colours.primary, alpha: 1 }, face.k);
}

/**
 * Tactile plastic, in the order a browser paints a box: the face colour; the shade its rule paints over it and
 * the kit's satin dome (--gz-shadow-plastic) where the piece wears one, both laid out on the padding box; then
 * its inset shadows from the padding edge (the rim light, the bevel, the well of a sunken piece, the lips and
 * frames its own rule names); the glint of a button; and the border, dashed when disabled. Every shadow comes
 * from a --gz-shadow-* token, or from the rule it is named after.
 */
function paintPlasticFace(
  face: Face,
  look: SpatialSurfaceLook,
  finish: SpatialSurfaceFinish,
  relief: SpatialSurfaceRelief,
  colors: GoozzSpatialColors,
  tokens: SpatialTokens,
  anatomy: Anatomy,
) {
  const { ctx, k, width, height } = face;
  const ink = (color: string) => adjustColor(color, 1, look.feedback.saturate);
  if (finish === "none") return;

  // .gz-input with the focus is --gz-surface-top alone, and hovered its well runs out at --gz-surface-top.
  const field = finish === "field";
  const faceColour = field && anatomy.focus ? colors.surfaceTop : look.face;
  // What the piece wears over its colour: the satin dome, and the inset shadows its rule lists (plasticRecipe).
  const recipe = plasticRecipe(finish === "popover" && !anatomy.shade ? "plain" : finish, relief, anatomy.pressed ? "pressed" : anatomy.disabled ? "disabled" : "rest");

  traceFacePath(face);
  ctx.fillStyle = ink(faceColour);
  ctx.fill();

  // A background image is laid out on the padding box, and so is everything the rule puts inside the border.
  const padding = paddingBox(face, anatomy.border);
  const room = padding.w > 0 && padding.h > 0;

  ctx.save();
  traceFacePath(face);
  ctx.clip();
  if (anatomy.shade && room) paintShade(ctx, anatomy.shade, padding);
  if (recipe.dome && room) fillGradientToken(ctx, tokens.shadow.plastic, padding);
  if (finish === "card" && room) {
    // .gz-card: its surface gradient, --gz-surface-top over --gz-surface (38%) over --gz-surface-bottom.
    const gradient = canvasGradient(
      ctx,
      [
        { at: 0, color: ink(colors.surfaceTop) },
        { at: CARD_FACE_MID, color: ink(colors.surface) },
        { at: 1, color: ink(colors.surfaceBottom) },
      ],
      180,
      padding,
    );
    if (gradient) {
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, width, height);
    }
  }
  if (field && relief === "sunken" && !anatomy.focus && !anatomy.disabled && room) {
    // .gz-input: the well lightens from --gz-surface-sunken to --gz-surface over its first 14px.
    // .gz-input:disabled is --gz-surface-sunken alone, and with the focus the face is --gz-surface-top: no well either way.
    const well = canvasGradient(
      ctx,
      [
        { at: 0, color: ink(faceColour) },
        { at: Math.min(1, (INPUT_WELL_DEPTH * k) / padding.h), color: ink(anatomy.hover ? colors.surfaceTop : colors.surface) },
      ],
      180,
      padding,
    );
    if (well) {
      ctx.fillStyle = well;
      ctx.fillRect(0, 0, width, height);
    }
  }

  // The inset shadows, from the padding edge, the first on top: the tokens the piece's rule lists.
  const shadows = (rule: string) => insideBorder(face, padding, () => paintInsetShadows(ctx, parseInsetShadows(rule), padding, k, Math.max(0, face.radius - padding.x)));
  for (const inset of recipe.insets) shadows(tokens.shadow[inset]);
  if (finish === "jewel" && anatomy.jewel) {
    // .gz-switch__thumb, .gz-slider__thumb, .gz-radio__dot: a radial gradient from where the light is, on the padding box.
    if (room) paintJewel(ctx, width / 2, height / 2, Math.min(padding.w, padding.h) / 2, anatomy.jewel, ink);
  } else if ((finish === "dialog" || finish === "sheet") && anatomy.shade) {
    // .gz-dialog, .gz-sheet: the inset frame, 4px of --gz-outline-soft; a dialog also has the light inside its
    // top edge and the shade inside its bottom one.
    const corner = Math.max(0, face.radius - padding.x);
    insideBorder(face, padding, () => {
      paintInsetFrame(ctx, padding, corner, { x: 0, y: 0, spread: BOARD_FRAME, color: colors.outlineSoft, alpha: 1 }, k);
      if (finish === "dialog") {
        paintInsetFrame(ctx, padding, corner, { x: 0, y: DIALOG_EDGE.depth, spread: DIALOG_EDGE.inset, color: "#ffffff", alpha: DIALOG_EDGE.light }, k);
        paintInsetFrame(ctx, padding, corner, { x: 0, y: -DIALOG_EDGE.depth, spread: DIALOG_EDGE.inset, color: "#000000", alpha: DIALOG_EDGE.shade }, k);
      }
    });
  } else if (finish === "tag") {
    // .gz-tooltip: inset 0 2px 0 rgb(255 255 255 / 0.18) over the tag's own gradient.
    shadows(\`inset 0 2px 0 rgb(255 255 255 / \${TAG_LIGHT})\`);
  } else if (finish === "card") {
    // .gz-card: the light inside its top edge, --gz-surface-top 88% toward white, over 3px; the soft light under
    // it, 24% (28% while the card is hovered); and the shade inside its bottom one.
    shadows(
      \`inset 0 \${CARD_EDGE.top}px 0 \${ink(mixHexColors(colors.surfaceTop, "#ffffff", CARD_EDGE.topMix))}, inset 0 \${CARD_EDGE.light}px \${CARD_EDGE.lightBlur}px -8px rgb(255 255 255 / \${anatomy.hover ? CARD_EDGE.lightAlphaHover : CARD_EDGE.lightAlpha}), inset 0 -\${CARD_EDGE.foot}px 0 rgb(0 0 0 / \${CARD_EDGE.footAlpha})\`,
    );
  }

  // The dark lower lip inside a chosen checkbox, the kit's thumbs and a toast (.gz-toast: inset 0 -4px 0 rgb(0 0 0 / 0.07)).
  const lip = finish === "toast" ? TOAST_LIP.depth : anatomy.lip;
  const lipAlpha = finish === "toast" ? TOAST_LIP.alpha : anatomy.lipAlpha;
  if (lip > 0) {
    const depth = lip * k;
    insideBorder(face, padding, () => {
      ctx.fillStyle = \`rgb(0 0 0 / \${lipAlpha})\`;
      ctx.fillRect(padding.x, padding.y + padding.h - depth, padding.w, depth);
    });
  }
  // .gz-button::before: the specular glint, over the shadows and under the label.
  if (look.glint && room) paintGlint(ctx, k, padding, tokens.shadow.specular, anatomy.glint);
  ctx.restore();

  // .gz-input:focus: a hairline of --gz-primary along the inside of its border (the well shadows are there already).
  if (field && anatomy.focus) paintFieldFocus(ctx, face, tokens, colors, anatomy.border, false, !anatomy.invalid);

  // A block whose wall is the outline colour (.gz-toggle, .gz-switch__thumb, .gz-radio__dot) shows its rounded
  // edge in that colour too: from the front the edge is the outer part of the border, so the face paints what is left.
  const border = Math.max(0, anatomy.border - anatomy.edge);
  const half = (border * k) / 2;
  if (border <= 0) return;
  traceFace(face.ctx, face.shape, half, half, width - border * k, height - border * k, Math.max(0, face.radius - half));
  ctx.lineWidth = border * k;
  // An invalid control wears --gz-danger as its border (.gz-input[aria-invalid], .gz-switch[data-error]), and a field with the focus --gz-primary (.gz-input:focus).
  ctx.strokeStyle = anatomy.invalid ? colors.danger : field && anatomy.focus ? colors.primary : ink(look.border ?? colors.outline);
  ctx.setLineDash(look.dashed ? [DASH.dash * border * k, DASH.gap * border * k] : []);
  ctx.stroke();
  ctx.setLineDash([]);
}

/** The shade glass.css puts inside a piece sunk into glass (inset 0 2px 6px rgb(0 0 0 / …)), from its padding edge. */
function paintGlassInset(ctx: CanvasRenderingContext2D, face: Face, border: number, alpha: number) {
  const padding = paddingBox(face, border);
  insideBorder(face, padding, () => paintInsetShadows(ctx, parseInsetShadows(glassInset(alpha)), padding, face.k, Math.max(0, face.radius - padding.x)));
}

/**
 * Liquid Glass: the tinted translucent fill, then the kit's sheen, a specular inner rim and the outer hairline. A
 * field (a .gz-input) has no sheen, and its own face while hovered and with the focus. A piece sunk into the
 * glass (\`sunk\`) carries the shade of glass.css inside it instead of the well's shadows; so does a field, its own.
 */
function paintGlassFace(
  face: Face,
  look: SpatialSurfaceLook,
  colours: GoozzSpatialColors,
  tokens: SpatialTokens,
  fill: SpatialGlassFill,
  finish: SpatialSurfaceFinish,
  anatomy: Anatomy,
  trim: boolean,
  sunk: number,
) {
  const { ctx, k, width, height } = face;
  const field = finish === "field";
  const focus = field && anatomy.focus;
  const tint = adjustColor(focus ? colours.surfaceTop : fill.tintHex, 1, look.feedback.saturate);

  if (finish === "none") return;

  traceFacePath(face);
  // .gz-input under glass: --gz-surface at --gz-glass-board, and --gz-surface-top at 88% with the focus (glass.css).
  ctx.fillStyle = colorWithAlpha(tint, focus ? SPATIAL_FIELD_FOCUS_KEEP : fill.alpha);
  ctx.fill();
  // A jewel under glass keeps its radial gradient over the veil (.gz-radio__dot) or its catchlight (.gz-switch__thumb).
  if (finish === "jewel" && anatomy.jewel) {
    const radius = Math.min(width, height) / 2;
    paintJewel(ctx, width / 2, height / 2, radius, anatomy.jewel, (color) => color);
  }
  // A tooltip tag keeps the gradient of its own colour under glass (glass.css leaves .gz-tooltip's background as it is).
  if (finish === "tag" && anatomy.shade) {
    ctx.save();
    traceFacePath(face);
    ctx.clip();
    paintShade(ctx, anatomy.shade, { x: 0, y: 0, w: width, h: height });
    ctx.restore();
  }

  if (field) {
    const box = { x: 0, y: 0, w: width, h: height };
    if (anatomy.hover && !focus) {
      // .gz-input:hover comes over the glass rule: the well of the plastic field, opaque.
      const well = canvasGradient(
        ctx,
        [
          { at: 0, color: colours.surfaceSunken },
          { at: Math.min(1, (INPUT_WELL_DEPTH * k) / height), color: colours.surfaceTop },
        ],
        180,
        box,
      );
      if (well) {
        ctx.save();
        traceFacePath(face);
        ctx.clip();
        ctx.fillStyle = well;
        ctx.fillRect(0, 0, width, height);
        ctx.restore();
      }
    }
    // glass.css: inset 0 2px 6px rgb(0 0 0 / 0.08) in place of the well's three shadows, in every state but disabled.
    if (!anatomy.disabled) paintGlassInset(ctx, face, anatomy.border, GLASS_INSET.field);
    // With the focus, or invalid, its border is coloured and a hairline of the primary runs inside it; the
    // border it keeps otherwise is clear.
    if (focus || anatomy.invalid) {
      paintFieldFocus(ctx, face, tokens, colours, anatomy.border, false, focus && !anatomy.invalid);
      const border = anatomy.border * k;
      const half = border / 2;
      traceFace(ctx, face.shape, half, half, width - border, height - border, Math.max(0, face.radius - half));
      ctx.lineWidth = border;
      ctx.strokeStyle = anatomy.invalid ? colours.danger : colours.primary;
      ctx.stroke();
      return;
    }
    // one design px each: the rim just inside the edge, the hairline on it
    traceFacePath(face, 1.5 * k);
    ctx.lineWidth = k;
    ctx.strokeStyle = look.rimRgba ?? "rgba(255, 255, 255, 0.88)";
    ctx.stroke();
    traceFacePath(face, 0.5 * k);
    ctx.lineWidth = k;
    ctx.strokeStyle = look.hairlineRgba ?? "rgba(255, 255, 255, 0.22)";
    ctx.stroke();
    return;
  }

  // A plain hover veil is the fill alone (.gz-toggle:hover under glass: no sheen, no rim), and a tag gets the rim but no sheen.
  if (!trim) return;

  if (finish !== "tag") {
    ctx.save();
    traceFacePath(face);
    ctx.clip();
    const g = tokens.glass;
    const sheen = ctx.createLinearGradient(0, 0, 0, height);
    sheen.addColorStop(0, \`rgba(255, 255, 255, \${g.sheenAlpha})\`);
    sheen.addColorStop(g.sheenFade, "rgba(255, 255, 255, 0)");
    sheen.addColorStop(1, \`rgba(255, 255, 255, \${Number((g.sheenAlpha * GLASS_FOOT_GLOW).toFixed(3))})\`);
    ctx.fillStyle = sheen;
    ctx.fillRect(0, 0, width, height);
    ctx.restore();
  }

  // The shade inside a piece sunk into the glass (.gz-switch, .gz-slider__track, .gz-progress at 12%; the trays at 10%).
  if (sunk > 0) paintGlassInset(ctx, face, anatomy.border, sunk);

  // one design px each: the rim just inside the edge, the hairline on it
  traceFacePath(face, 1.5 * k);
  ctx.lineWidth = k;
  ctx.strokeStyle = look.rimRgba ?? "rgba(255, 255, 255, 0.88)";
  ctx.stroke();
  traceFacePath(face, 0.5 * k);
  ctx.lineWidth = k;
  ctx.strokeStyle = look.hairlineRgba ?? "rgba(255, 255, 255, 0.22)";
  ctx.stroke();
}

export type SpatialSurfaceProps = {
  /** The group everything of the surface is in: what a floating layer anchors to, and measures, when it is given a trigger's. */
  ref?: React.Ref<THREE.Group>;
  /** Size in metres (world units). */
  size: [number, number];
  tone?: SpatialTone;
  state?: SpatialSurfaceState;
  /** Override surface material ("plastic" | "glass"). Inherits data-material / SpatialProvider by default. */
  material?: GoozzSpatialMaterial;
  /** How the face is painted over its colour. Default "button": the satin dome of .gz-button, or the .gz-input well when sunken. */
  finish?: SpatialSurfaceFinish;
  /** "raised" is a block standing on its wall; "sunken" a well cut into the face; "flat" has no relief. */
  relief?: SpatialSurfaceRelief;
  shape?: SpatialFaceShape;
  /** Corner radius in design px. Default: full for glass, md for plastic, lg (+ the glass extra) for cards. */
  radius?: number;
  /** Protrusion in design px. Default: what the state asks of the material (the depth tokens). */
  depth?: number;
  /** Border width in design px. Default: --gz-border-thick. */
  border?: number;
  /** Width of the dark outline band a raised block stands on, in design px; 0 for none. Default: --gz-border-thick. */
  band?: number;
  /** Colour of the side wall under a raised face. Default: the tone's own wall. */
  wall?: string;
  /**
   * Whether the specular glint bar sits on the top left of a raised plastic face. Default: what the state asks
   * (.gz-button::before). Given as where it sits, the bar is drawn there, where its rule puts it: .gz-button--sm::before.
   */
  glint?: boolean | SpatialGlint;
  /** A gradient painted over the face colour, as .gz-switch[data-state="checked"] and .gz-slider__range have. */
  shade?: SpatialShade;
  /** The dark lower lip inside a plastic face, in design px: 4 on .gz-slider__thumb, 3 on a chosen checkbox and .gz-switch__thumb. Default none. */
  lip?: number;
  /** Share of black the lower lip is: 0.2 on a chosen checkbox, 0.12 on the thumbs. Default 0.12. */
  lipAlpha?: number;
  /**
   * A clear glass veil instead of the tone's tint (--gz-glass-fill, or --gz-glass-fill-hover for "hover"), the
   * clear controls of glass.css: a checkbox, a radio, a thumb.
   */
  veil?: "fill" | "hover";
  /** Liquid Glass only: the kit's sheen and rim on the face. Off for a veil that is the fill alone (.gz-toggle:hover). Default on. */
  sheen?: boolean;
  /** Share of the tint a glass face keeps, instead of its tone's own (--gz-glass-fill-alpha and the like). */
  fillAlpha?: number;
  /**
   * Share of black of the shade glass.css puts inside a piece sunk into Liquid Glass (inset 0 2px 6px), in place of
   * the well's shadows: GLASS_INSET.track on a switch, a slider track and a progress, GLASS_INSET.tray on the tray
   * of a toggle group or of a tab list. None by default. A field (finish "field") carries its own.
   */
  glassShade?: number;
  /** A flush 3px band of --gz-danger: the [aria-invalid] and [data-error] ring. */
  invalid?: boolean;
  /** Share of --gz-danger the invalid ring keeps: 0.26 on a switch, 0.25 on an input and a slider (.gz-slider[data-error]). Default 0.26. */
  invalidAlpha?: number;
  /** Dims everything of the surface to this share of its own strength. 1 by default. */
  opacity?: number;
  /** Whether lift and squash follow \`state\`. Default true. */
  animate?: boolean;
  /** Replaces what \`state\` does to the block, for a piece with a rule of its own (.gz-slider__thumb scales instead of sinking). */
  feedback?: SpatialFeedback;
  /** Whether pressing is instant, as .gz-button is. Off for a piece that eases into its pressed shape (.gz-slider__thumb). Default on. */
  instantPress?: boolean;
  /** Breathes gz-pulse-soft, the animation of a pending thumb (.gz-switch[data-pending] .gz-switch__thumb). Default off. */
  pulse?: boolean;
  /** Carries the block through a one-shot animation of the kit (useSpatialPose): gz-jelly on a checkbox, gz-shake on a switch. */
  pose?: React.RefObject<SpatialPose>;
  /** Keyboard focus ring, the 2D :focus-visible outline in --gz-ring. A field (finish "field") draws no ring: it is painted with its own face for the focus instead. */
  focus?: boolean;
  /** Selection ring, the 2D [data-selected] box-shadow in --gz-ring. */
  selected?: boolean;
  /** Paints onto the face after the material and before the children. \`k\` is canvas px per design px. */
  paint?: (ctx: CanvasRenderingContext2D, k: number) => void;
  /** Pointer handlers for a hit volume over the face and \`hitPadding\` around it. */
  handlers?: SpatialSurfaceHandlers;
  /** Hit padding in design px. Default: --gz-space-2. */
  hitPadding?: number;
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
  name?: string;
  userData?: Record<string, unknown>;
  children?: React.ReactNode;
};

/**
 * The building block every Goozz Spatial component is assembled from. A raised plastic block is a wall (the
 * --gz-*-wall colour) under a bevelled cap with the face painted on it, standing on the dark outline band the
 * 2D box-shadow draws; pressing it lowers the wall to --gz-depth-press. Glass is a translucent slab that
 * swells instead. Children are mounted on the face and lay themselves out in design px through useSpatialFrame().
 */
function SpatialSurface({
  ref,
  size,
  tone = "surface",
  state = "rest",
  material,
  finish = "button",
  relief = "raised",
  shape = "rect",
  radius,
  depth,
  border,
  band,
  wall,
  glint,
  shade,
  lip = 0,
  lipAlpha = 0.12,
  veil,
  sheen = true,
  fillAlpha,
  glassShade = 0,
  invalid = false,
  invalidAlpha = INVALID_RING.alpha,
  opacity = 1,
  animate = true,
  feedback,
  instantPress = true,
  pulse = false,
  pose,
  focus = false,
  selected = false,
  paint,
  handlers,
  hitPadding,
  position,
  rotation,
  scale,
  name,
  userData,
  children,
}: SpatialSurfaceProps) {
  const theme = useGoozzSpatialTheme(material);
  const { colors, tokens, px } = theme;
  // Everything of the surface, its own meshes and its children alike, keeps this share of its strength.
  const dim = React.useContext(SpatialDimContext) * opacity;
  // A field under Liquid Glass is cut from the surface itself (glass.css: --gz-surface at --gz-glass-board), not from the well's tone.
  const cutFrom = finish === "field" && colors.isGlass && state !== "disabled" ? "surface" : tone;
  const base = React.useMemo(() => resolveSpatialSurface(colors, cutFrom, state, tokens), [colors, cutFrom, state, tokens]);
  const look = React.useMemo(() => (feedback && base.feedback !== feedback ? { ...base, feedback } : base), [base, feedback]);
  const glass = look.material === "glass";
  const overlay = React.useContext(SpatialOverlayContext);
  // The glint belongs to .gz-button::before: a face that is not a button's, a checked checkbox's, a toast's, has none.
  // A glint given as a place is drawn: whether is then the state's own, as for a button that gives only whether.
  const wantsGlint = finish === "button" && (typeof glint === "boolean" ? glint : look.glint);
  const painted = React.useMemo(() => (wantsGlint === look.glint ? look : { ...look, glint: wantsGlint }), [look, wantsGlint]);
  const glintAt = glint && typeof glint === "object" ? glint : GLINT;
  const [width, height] = size;

  // What a glass face is filled with: the tone's tint at its own share, a share of the tone's own, or a veil.
  const glassFill = React.useMemo<SpatialGlassVeil>(
    () =>
      veil
        ? resolveSpatialGlassVeil(colors, veil, tokens)
        : { tintHex: look.face, alpha: colors.reducedTransparency ? 1 : (fillAlpha ?? look.fillAlpha ?? 1), fg: look.fg, meshOpacity: look.meshOpacity ?? 1 },
    [veil, colors, tokens, look.face, look.fillAlpha, look.fg, look.meshOpacity, fillAlpha],
  );
  // A jewel is the tone's own; under glass a surface jewel is the catchlight the clear thumbs wear.
  const jewel = React.useMemo(
    () => (finish === "jewel" ? resolveSpatialJewel(colors, tone === "success" ? "success" : look.material === "glass" ? "highlight" : "surface") : null),
    [finish, colors, tone, look.material],
  );
  const borderPx = border ?? tokens.border[FINISH_BORDER[finish]];

  // Anatomy, all in design px from the tokens, turned into metres from here on.
  const radiusPx = radius ?? (finish === "card" ? tokens.radius.lg + (glass ? tokens.glass.boardRadiusExtra : 0) : tokens.radius[FINISH_RADIUS[finish][glass ? "glass" : "plastic"]]);
  const raised = relief === "raised";
  const depthPx = raised ? (depth ?? look.feedback.lift ?? 0) : 0;
  const thickM = px(tokens.border.thick);
  const bandM = px(band ?? tokens.border.thick);
  const footM = px(glass ? tokens.border.thick : tokens.depth.press);
  const bevelM = px(glass ? tokens.border.thick : tokens.border.thin);
  const capM = glass ? 0 : 2 * bevelM;
  const bodyM = glass ? px(depth ?? tokens.depth.lift) : 0;
  // A glass slab is exactly \`depth\` thick, so its front is always the face: a thin one gets a thinner rounded
  // edge, where a full one would be two bevels deep and close over the face and everything on it.
  const glassBevelM = Math.min(bevelM, bodyM / 2);
  // How far the rounded edge stands past the block's own box, in metres: the cap's in plastic, the slab's under glass.
  const bevelSize = bevelM * SPATIAL_MATERIAL.bevelSize;
  const glassBevelSize = glassBevelM * SPATIAL_MATERIAL.bevelSize;

  const geometry = React.useMemo(() => {
    const faceShape = createFaceShape(shape, width, height, px(radiusPx));
    const footShape = createFaceShape(shape, width + 2 * bandM, height + 2 * bandM, px(radiusPx) + bandM);
    // A field wears no ring when it has the focus: its rim changes instead (.gz-input:focus has outline: none).
    const ring = focus && finish !== "field" ? FOCUS_RING : selected || invalid ? SELECTED_RING : null;
    const ringShape = ring && createRingShape(shape, width, height, px(radiusPx), ring.from * thickM, ring.to * thickM);
    const curveSegments = FACE_CURVE_SEGMENTS[shape];
    const cap = new THREE.ExtrudeGeometry(faceShape, { depth: 0, bevelEnabled: true, bevelThickness: bevelM, bevelSize, bevelSegments: 4, curveSegments });
    cap.translate(0, 0, bevelM);
    const body = new THREE.ExtrudeGeometry(faceShape, {
      depth: Math.max(0, bodyM - 2 * glassBevelM),
      bevelEnabled: true,
      bevelThickness: glassBevelM,
      bevelSize: glassBevelSize,
      bevelSegments: 5,
      curveSegments,
    });
    body.translate(0, 0, glassBevelM);
    return {
      cap,
      wall: new THREE.ExtrudeGeometry(faceShape, { depth: 1, bevelEnabled: false, curveSegments }),
      body,
      foot: new THREE.ExtrudeGeometry(footShape, { depth: footM, bevelEnabled: false, curveSegments }),
      ring: ringShape && new THREE.ExtrudeGeometry(ringShape, { depth: 4 * SPATIAL_PLANE_GAP, bevelEnabled: false, curveSegments }),
      plane: new THREE.PlaneGeometry(width, height),
    };
  }, [shape, width, height, px, radiusPx, bandM, bevelM, bevelSize, glassBevelM, glassBevelSize, bodyM, footM, thickM, focus, selected, invalid, finish]);
  React.useEffect(() => () => disposeGpu(...Object.values(geometry)), [geometry]);

  const faceWall = wall ?? look.wall ?? colors.surfaceWall;
  const edgePx = raised && faceWall === colors.outline ? SPATIAL_MATERIAL.bevelSize * (glass ? tokens.border.thick : tokens.border.thin) : 0;

  const texture = React.useMemo(() => {
    const [canvasWidth, canvasHeight] = canvasSizeFor(width, height, theme.scale);
    const made = createCanvas(canvasWidth, canvasHeight);
    if (!made) return null;
    const face: Face = {
      ctx: made.ctx,
      k: (canvasWidth * SPATIAL_METERS_PER_PX * theme.scale) / width,
      width: canvasWidth,
      height: canvasHeight,
      radius: (px(radiusPx) * canvasWidth) / width,
      shape,
    };
    const anatomy = { border: borderPx, edge: edgePx, shade: shade ?? null, jewel, invalid, lip: glass ? 0 : lip, lipAlpha, focus, hover: state === "hover", disabled: state === "disabled", pressed: state === "pressed", glint: glintAt };
    if (glass) paintGlassFace(face, painted, colors, tokens, glassFill, finish, anatomy, sheen, glassShade);
    else paintPlasticFace(face, painted, finish, relief, colors, tokens, anatomy);
    paint?.(made.ctx, face.k);
    return makeCanvasTexture(made.canvas);
  }, [width, height, theme.scale, px, shape, glass, painted, finish, relief, colors, tokens, radiusPx, paint, glassFill, sheen, glassShade, borderPx, edgePx, shade, jewel, invalid, lip, lipAlpha, focus, state, glintAt]);
  React.useEffect(() => () => texture?.dispose(), [texture]);

  // The lit bodies keep their colour; the feedback brightness multiplies it on the frame loop, as the 2D filter
  // would: in sRGB, which for a material means b to the power of the sRGB curve.
  const wallMaterial = React.useMemo(() => createSpatialLitMaterial("wall"), []);
  const glassMaterial = React.useMemo(() => createSpatialGlassMaterial(), []);
  React.useEffect(
    () => () => {
      wallMaterial.dispose();
      glassMaterial.dispose();
    },
    [wallMaterial, glassMaterial],
  );
  const wallColor = React.useMemo(() => new THREE.Color(), []);
  const bodyColor = React.useMemo(() => new THREE.Color(), []);
  wallColor.set(adjustColor(faceWall, 1, look.feedback.saturate));
  bodyColor.set(glassFill.tintHex);
  glassMaterial.opacity = (glassFill.meshOpacity ?? 1) * dim;
  wallMaterial.opacity = dim;
  wallMaterial.transparent = overlay !== null || dim < 1;
  // Inside a floating layer nothing is tested against depth or writes depth: the sort order draws it.
  wallMaterial.depthTest = overlay === null;
  wallMaterial.depthWrite = overlay === null;
  glassMaterial.depthTest = overlay === null;
  // A frosted body is a wall: it writes depth. A clear veil is not: it is drawn after the face it sits on, writes
  // no depth, and lets that face show through it.
  glassMaterial.depthWrite = overlay === null && !veil;

  // Motion, as the 2D transitions time it: instant to press, fast (plastic) or base (glass) back, on ease-bounce,
  // unless the piece eases both ways.
  const pressed = state === "pressed";
  const durationMs = pressed && instantPress ? tokens.motion.instant : glass ? tokens.motion.base : tokens.motion.fast;
  const lift = useSpatialTween(px(depthPx), durationMs, tokens.motion.easeBounce);
  const scaleX = useSpatialTween(look.feedback.scaleX, durationMs, tokens.motion.easeBounce);
  const scaleY = useSpatialTween(look.feedback.scaleY, durationMs, tokens.motion.easeBounce);
  const brightness = useSpatialTween(look.feedback.brightness, durationMs, tokens.motion.easeOut);
  // gz-pulse-soft, read from its rule and timed on the frame loop; reduced motion holds the thumb still.
  const beating = useSpatialLoop(kitAnimation("gz-pulse-soft 1.1s ease-in-out infinite", { tokens }), undefined, pulse);

  const movingRef = React.useRef<THREE.Group>(null);
  const footRef = React.useRef<THREE.Mesh>(null);
  const wallRef = React.useRef<THREE.Mesh>(null);
  const capRef = React.useRef<THREE.Mesh>(null);
  const contentRef = React.useRef<THREE.Group>(null);
  const faceMaterial = React.useRef<THREE.MeshBasicMaterial>(null);
  const order = React.useContext(SpatialOrderContext);
  const bodyOrder = veil || overlay !== null ? order + 0.2 : 0;

  const depthM = px(depthPx);
  // Where the face is: plastic stands \`depth\` off the wall, glass is a slab of its own thickness, flat relief is a decal.
  const frontM = raised ? (glass ? bodyM : depthM) : 0;
  // The hit volume runs from the ground the surface stands on to a border's width past its face, and no further.
  // What lies on a face begins at the face — a row beside a scrollbar, a thumb over its track, the rows a board
  // holds — and seen a little from the side, as every board is short of its middle, a volume reaching further in
  // front stands over its neighbour or over what the surface holds, and takes the presses meant for it.
  const hitM = frontM + thickM;
  const hitPadM = px(hitPadding ?? tokens.space["2"]);
  const faceZ = frontM + SPATIAL_PLANE_GAP;
  /** How deep the wall of a raised block is, its front end under the cap: never less than a hair, that the mesh still draws. */
  const wallDepth = (front: number) => Math.max(MIN_WALL, front - capM - footM);
  /**
   * Where the wall's back stands: on the band, as long as the face leaves it room. A block with no depth — a legend
   * pill at rest — has its face on the ground, and a wall standing on the band would stand in front of that face and
   * cover it (the pill showed as a dark slab, its words under its own wall): the wall then ends a hair under the cap,
   * behind the face.
   */
  const wallBack = (front: number) => Math.min(footM, front - capM - wallDepth(front));
  /**
   * How thick the band is, as a share of the --gz-depth-press it is cut with: never more than the block is deep, that
   * its front stays behind the face. The band covers the whole footprint, and a block with no depth has its face on
   * the ground, a hair in front of it: a band a pixel thick stood over that face and covered it (the legend pill at
   * rest showed as a dark slab, its words under its own band).
   */
  const bandDepth = (front: number) => (footM > 0 ? Math.max(MIN_WALL / footM, Math.min(1, front / footM)) : 1);

  useFrame(() => {
    const front = raised ? (glass ? bodyM : animate ? lift.current : depthM) : 0;
    const swell = beating.current.scaleX;
    const carried = pose?.current ?? SPATIAL_REST;
    movingRef.current?.scale.set(scaleX.current * swell * carried.scaleX, scaleY.current * swell * carried.scaleY, 1);
    movingRef.current?.position.set(carried.x * px(1), -carried.y * px(1), 0);
    movingRef.current?.rotation.set(0, 0, (-carried.turn * Math.PI) / 180);
    if (capRef.current) capRef.current.position.z = front - capM;
    // The wall stands on the band, not on the ground with it: two back faces on one plane fight over depth — and
    // never in front of the face (wallBack); nor is the band thicker than the block is deep (bandDepth).
    if (footRef.current) footRef.current.scale.set(1, 1, bandDepth(front));
    if (wallRef.current) {
      wallRef.current.scale.set(1, 1, wallDepth(front));
      wallRef.current.position.z = wallBack(front);
    }
    if (contentRef.current) contentRef.current.position.z = front + SPATIAL_PLANE_GAP;
    const b = brightnessInLinearLight(brightness.current);
    faceMaterial.current?.color.setScalar(b);
    wallMaterial.color.copy(wallColor).multiplyScalar(b);
    glassMaterial.color.copy(bodyColor).multiplyScalar(b);
  });

  const frame = React.useMemo<SpatialSurfaceFrame>(
    () => ({
      width: width / px(1),
      height: height / px(1),
      px: px(1),
      place: ({ x, y, width: boxWidth, height: boxHeight }, liftPx = 0) => [
        -width / 2 + (x + boxWidth / 2) * px(1),
        height / 2 - (y + boxHeight / 2) * px(1),
        px(liftPx),
      ],
    }),
    [width, height, px],
  );

  return (
    <SpatialDimContext.Provider value={dim}>
      <group ref={ref} position={position} rotation={rotation} scale={scale} name={name} userData={userData}>
        {/* Every solid part carries the order of the surface it belongs to (the face is two steps on, the content two more): */}
        {/* inside a floating layer nothing is tested against depth, so this order alone decides what covers what. */}
        {/* The ring, the band and the wall are what a 2D rule draws as box-shadow and outline, standing round the face: */}
        {/* a window does not count them as how far its content reaches (userData.spatialShadow), as a box-shadow never */}
        {/* makes a page scroll. The cap, and the glass slab, are the block itself, drawn a rounded edge past its box: */}
        {/* a window counts them to the box (userData.spatialBevel). */}
        {/* The focus or selection ring in --gz-ring, a flat band on the ground the block stands on. */}
        {geometry.ring && (
          <mesh geometry={geometry.ring} position={[0, 0, SPATIAL_PLANE_GAP]} renderOrder={order} userData={{ spatialShadow: true }}>
            {invalid ? <SpatialUnlitMaterial color={colors.danger} opacity={invalidAlpha} /> : <SpatialUnlitMaterial color={colors.ring} depthWrite={false} />}
          </mesh>
        )}
        <group ref={movingRef}>
          {/* The outline band under the wall (.gz-button box-shadow), or the frosted collar a glass capsule floats on: */}
          {/* it is part of the block, and scales and slides with it as a CSS transform takes the whole element. */}
          {raised && (
            <mesh ref={footRef} geometry={geometry.foot} scale={[1, 1, bandDepth(frontM)]} renderOrder={order + 0.1} castShadow={!glass} receiveShadow userData={{ spatialShadow: true }}>
              {glass ? (
                <SpatialGlassMaterial
                  opacity={colors.scheme === "dark" ? SPATIAL_MATERIAL.collar.opacity.dark : SPATIAL_MATERIAL.collar.opacity.light}
                  depthWrite={false}
                />
              ) : (
                <SpatialLitMaterial color={colors.outline} />
              )}
            </mesh>
          )}
          {/* The wall stands on the band: the band covers the whole footprint under it (.gz-button box-shadow's 0 3px var(--gz-outline)), and
              two back faces on one plane — the band's in --gz-outline, the wall's in the wall colour — fight over depth when the block is
              seen from behind. With no depth to stand in, it stays under the face (wallBack). */}
          {raised &&
            (glass ? (
              <mesh geometry={geometry.body} material={glassMaterial} renderOrder={bodyOrder} receiveShadow userData={{ spatialBevel: glassBevelSize }} />
            ) : (
              <>
                <mesh ref={wallRef} geometry={geometry.wall} material={wallMaterial} position={[0, 0, wallBack(frontM)]} scale={[1, 1, wallDepth(frontM)]} renderOrder={order + 0.2} castShadow receiveShadow userData={{ spatialShadow: true }} />
                <mesh ref={capRef} geometry={geometry.cap} material={wallMaterial} position={[0, 0, frontM - capM]} renderOrder={order + 0.3} castShadow receiveShadow userData={{ spatialBevel: bevelSize }} />
              </>
            ))}
          <group ref={contentRef} position={[0, 0, faceZ]}>
            {texture && (
              <mesh geometry={geometry.plane} renderOrder={order + 2}>
                <SpatialUnlitMaterial ref={faceMaterial} map={texture} depthWrite={!glass} />
              </mesh>
            )}
            <SpatialInkContext.Provider value={veil ? glassFill.fg : look.fg}>
              <SpatialSurfaceFrameContext.Provider value={frame}>
                <SpatialOrderContext.Provider value={order + 2}>
                  <group position={[0, 0, SPATIAL_PLANE_GAP]}>{children}</group>
                </SpatialOrderContext.Provider>
              </SpatialSurfaceFrameContext.Provider>
            </SpatialInkContext.Provider>
          </group>
        </group>
        {/* The invisible hit volume for mouse, touch and controller rays: the face and its padding, from the ground the
            surface stands on to a border's width past the face (the anatomy above says why no further). It is not part
            of what the surface shows: a layer measuring its anchor skips it (userData.spatialHit). */}
        {handlers && (
          <mesh position={[0, 0, hitM / 2]} {...handlers} userData={{ spatialHit: true }}>
            <boxGeometry args={[width + 2 * hitPadM, height + 2 * hitPadM, hitM]} />
            <SpatialUnlitMaterial opacity={0} depthWrite={false} />
          </mesh>
        )}
      </group>
    </SpatialDimContext.Provider>
  );
}

export { SpatialSurface };
`;export{e as default};