var e=`// What each kind of floating layer is, from the 2D component and rule it mirrors: how its board is cut, where it
// stands, how it comes in and how it is dismissed. Pure data: SpatialLayer reads it, and the tests hold it
// against components.css and glass.css, so the 3D board keeps the numbers of the 2D one.
// Dependency-free: the PR workflow runs the tests without node_modules.
import type { SpatialLayerSide, SpatialLayerView, LayerMargin, SpatialLayerAlign } from "./layer-layout";
import type { SpatialLayerRole } from "./input";

/** The kinds of floating board, each the 2D component it mirrors. */
export type SpatialLayerKind = "tooltip" | "popover" | "menu" | "dialog" | "sheet" | "toast";

/**
 * How far in front of the camera a layer anchored to the view stands, in metres: nearer than what the demos orbit,
 * far enough to focus on in a headset. A rendering distance: the 2D rules have no counterpart for it.
 */
export const SPATIAL_LAYER_DISTANCE = 1.2;

/**
 * How each kind of board is cut, from the box-shadow of its 2D rule: the solid drop is the depth it stands off
 * what is behind it, in --gz-outline, and the finish is the face SpatialSurface paints. A sheet casts no solid
 * drop: it stands off by its own frame.
 */
export const LAYER_LOOK: Record<SpatialLayerKind, { finish: "popover" | "dialog" | "sheet" | "tag" | "toast"; depth: number | "frame"; shade: "popover" | "dialog" | "sheet" | "tag" | null }> = {
  // .gz-tooltip: box-shadow: inset 0 2px 0 rgb(255 255 255 / 0.18), 0 4px 0 var(--gz-outline), 0 10px 10px -6px var(--gz-contact)
  tooltip: { finish: "tag", depth: 4, shade: "tag" },
  // .gz-popover, .gz-menu: box-shadow: var(--gz-shadow-rim), 0 6px 0 var(--gz-outline), 0 18px 18px -8px var(--gz-contact)
  popover: { finish: "popover", depth: 6, shade: "popover" },
  menu: { finish: "popover", depth: 6, shade: "popover" },
  // .gz-dialog: box-shadow: ..., 0 10px 0 var(--gz-outline), 0 28px 42px -10px var(--gz-contact), ...
  dialog: { finish: "dialog", depth: 10, shade: "dialog" },
  // .gz-sheet: box-shadow: inset 0 0 0 4px var(--gz-outline-soft), 0 0 30px -6px var(--gz-contact)
  sheet: { finish: "sheet", depth: "frame", shade: "sheet" },
  // .gz-toast: box-shadow: var(--gz-shadow-rim), inset 0 -4px 0 rgb(0 0 0 / 0.07), 0 6px 0 var(--gz-outline), ...
  toast: { finish: "toast", depth: 6, shade: null },
};

export type SpatialLayerRule = {
  /** Whether the layer belongs to the view rather than to a trigger. */
  view: boolean;
  /** Beside a trigger, the side it stands on; in the view, the edge it stands along or the middle. */
  side: SpatialLayerView;
  /** How the layer lines up with its anchor, or inside the room an edge leaves it. */
  align: SpatialLayerAlign;
  /** Radix sideOffset, in design px. */
  offset: number;
  /** The width the 2D rule gives, in design px: a fixed one, a maximum or a minimum. */
  width: number;
  /** What the 2D rule keeps free at the edges of the viewport, in design px. A trigger's layer keeps a margin of its own: the 2D page has a scrollbar's width to spare, a 3D view has only what the camera sees. */
  margin: LayerMargin;
  /** Whether the layer runs the whole length of the frame edge it stands along. */
  stretch: boolean;
  /** The arrow the 2D content renders, as Radix Arrow's width and height, in design px; null for none. */
  arrow: [number, number] | null;
  role: SpatialLayerRole | null;
  /** Whether the 2D overlay is modal. */
  modal: boolean;
  /** Whether the 2D overlay closes when something outside is pressed. */
  dismissible: boolean;
  /** The padding of the 2D rule, in design px: the room its content is kept in, inside the border. */
  padding: LayerMargin;
  /** Whether the 2D rule scrolls its content (overflow-y: auto) instead of showing it cut. */
  scrolls: boolean;
};

const EDGE: LayerMargin = { top: 8, right: 8, bottom: 8, left: 8 };
const PADDED: LayerMargin = { top: 24, right: 20, bottom: 20, left: 20 };

/** What each kind of layer is and does, from the 2D component and rule it mirrors. */
export const LAYER_RULE: Record<SpatialLayerKind, SpatialLayerRule> = {
  // Tooltip: Radix's default side "top", TooltipContent's sideOffset 6 and Arrow of 14 by 7; .gz-tooltip: max-width 260px, padding var(--gz-space-2) var(--gz-space-3)
  tooltip: { view: false, side: "top", align: "center", offset: 6, width: 260, margin: EDGE, stretch: false, arrow: [14, 7], role: "tooltip", modal: false, dismissible: false, padding: { top: 8, right: 12, bottom: 8, left: 12 }, scrolls: false },
  // Popover: Radix's default side "bottom", PopoverContent's align "center", sideOffset 8 and Arrow of 16 by 8; .gz-popover: width 300px, padding var(--gz-space-4)
  popover: { view: false, side: "bottom", align: "center", offset: 8, width: 300, margin: EDGE, stretch: false, arrow: [16, 8], role: "dialog", modal: false, dismissible: true, padding: { top: 16, right: 16, bottom: 16, left: 16 }, scrolls: false },
  // Dropdown menu: Radix's defaults, side "bottom" and align "start", DropdownMenuContent's sideOffset 6; .gz-menu: min-width 200px, padding var(--gz-space-1), overflow-y auto
  menu: { view: false, side: "bottom", align: "start", offset: 6, width: 200, margin: EDGE, stretch: false, arrow: null, role: "menu", modal: false, dismissible: true, padding: { top: 4, right: 4, bottom: 4, left: 4 }, scrolls: true },
  // Dialog: fixed, centred; .gz-dialog: width calc(100% - 32px), max-width 440px, max-height calc(100dvh - 48px), padding var(--gz-space-6) var(--gz-space-5) var(--gz-space-5), overflow-y auto
  dialog: { view: true, side: "center", align: "center", offset: 0, width: 440, margin: { top: 24, right: 16, bottom: 24, left: 16 }, stretch: false, arrow: null, role: "dialog", modal: true, dismissible: true, padding: PADDED, scrolls: true },
  // Sheet: .gz-sheet--right: top 8px, right 8px, bottom 8px, width min(400px, calc(100vw - 16px)); the other edges the same; .gz-sheet: padding var(--gz-space-6) var(--gz-space-5) var(--gz-space-5), overflow-y auto
  sheet: { view: true, side: "right", align: "center", offset: 0, width: 400, margin: EDGE, stretch: true, arrow: null, role: "dialog", modal: true, dismissible: true, padding: PADDED, scrolls: true },
  // Toast: .gz-toast: width min(360px, calc(100vw - 32px)), padding var(--gz-space-3) var(--gz-space-4); sonner stands it at the bottom, toward the right
  toast: { view: true, side: "bottom", align: "end", offset: 0, width: 360, margin: { top: 16, right: 16, bottom: 16, left: 16 }, stretch: false, arrow: null, role: null, modal: false, dismissible: false, padding: { top: 12, right: 16, bottom: 12, left: 16 }, scrolls: false },
};

/** The edge a layer scales and turns from, as CSS transform-origin does: the side that faces its anchor. x runs from the left edge, y from the bottom. */
export const LAYER_ORIGIN: Record<SpatialLayerSide, { x: number; y: number }> = {
  top: { x: 0.5, y: 0 },
  bottom: { x: 0.5, y: 1 },
  left: { x: 1, y: 0.5 },
  right: { x: 0, y: 0.5 },
};
`;export{e as default};