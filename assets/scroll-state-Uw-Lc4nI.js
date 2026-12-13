var e=`// Scrolling a window of content in Goozz Spatial (SpatialScroller): how far the content can move, what a wheel
// or a drag does to it, where the thumb of its scrollbar stands, and what it takes to bring a piece of the
// content into view. Pure and dependency-free: the PR workflow runs the tests without node_modules.
// The scroll is a distance in design px, as scrollTop and scrollLeft are: how much of the content has left
// the window at its start.

export type SpatialScrollAxis = "x" | "y";

/**
 * How far the content of a window can be moved: the part of it that does not fit. Nothing when it all fits, and
 * nothing when either is not a number: a window or a content that stands nowhere has no range to scroll in.
 */
export function scrollRange(view: number, content: number): number {
  if (!(view > 0) || !Number.isFinite(content)) return 0;
  return Math.max(0, content - view);
}

/** The step a window reads how far its content reaches to, in design px (to half a px): nothing can stand between. */
export const SPATIAL_MEASURE_STEP = 2;

/**
 * Whether the content of a window moves at all: it reaches more than one step of the measure past the window.
 * A window whose rows end within half a px of its foot (a grid laid out to be as tall as the window it was
 * given) holds all of them: the fraction is the measure's own rounding, and a scrollbar for it covered the end
 * of every row. As overflow: auto shows none for a content that fits.
 */
export function scrollMoves(view: number, content: number): boolean {
  return view > 0 && scrollRange(view + 1 / SPATIAL_MEASURE_STEP, content) > 0;
}

/**
 * Where a scroll may stand: from nothing to the range. A scroll that is not a number is no scroll: the window
 * shows its content from the start. (A window that once measured NaN scrolled NaN, and its list showed no rows
 * and then all of them, remounting every row each frame.)
 */
export function clampScroll(scroll: number, view: number, content: number): number {
  if (!Number.isFinite(scroll)) return 0;
  return Math.min(scrollRange(view, content), Math.max(0, scroll));
}

/** What one line of a wheel is worth, in design px: the line the kit's skill tree reads a wheel by (deltaMode 1). */
export const SCROLL_WHEEL_LINE_PX = 16;

/**
 * How wide the scrollbar of a window is, in design px: the height of .gz-slider__track, stood on end along the
 * edge of the window. The thumb is a run of .gz-slider__range as long as the window's share of the content.
 */
export const SPATIAL_SCROLLBAR_PX = 16;

/**
 * The token whose length a pointer has to move along the axis before a press on a window turns into a drag:
 * --gz-space-2, about the touch slop a 2D scroll waits for. A number of the interaction, not of a rule: no 2D
 * stylesheet says it.
 */
export const SPATIAL_SCROLL_SLOP = "2";

/** The scroll a wheel asks for: its delta, in design px whichever unit the wheel counts in, added to where the content was, and no further than the window allows. */
export function wheelScroll(scroll: number, delta: number, deltaMode: number, view: number, content: number): number {
  return clampScroll(scroll + (deltaMode === 1 ? delta * SCROLL_WHEEL_LINE_PX : delta), view, content);
}

/* ------------------------------------------------------------------ a drag */

export type SpatialScrollDrag = {
  pointerId: number;
  /** The scroll when the pointer went down. */
  from: number;
  /** Where the pointer was when it went down, in design px of the content: along the axis the content moves on, and across it. */
  origin: number;
  originAcross: number;
  /** "press" until the pointer has made up its mind, "drag" while it moves the content, "held" when it went another way and will not move it. */
  phase: "press" | "drag" | "held";
};

export function beginScrollDrag(pointerId: number, scroll: number, at: number, across: number): SpatialScrollDrag {
  return { pointerId, from: scroll, origin: at, originAcross: across, phase: "press" };
}

export type SpatialScrollDragResult = {
  drag: SpatialScrollDrag;
  scroll: number;
  /** Whether this move is the one that turned the press into a drag. */
  began: boolean;
};

/**
 * What a pointer that went down on the window does to the content as it moves to \`at\`, \`across\` px of the
 * content. Nothing while it has moved less than \`slop\` along the axis: that is a press on what it went down
 * on. A pointer that goes further across the axis than along it is doing something else, a slider's thumb or
 * a row that is dragged sideways, and is let go. A drag moves the content with the pointer, as a finger does.
 */
export function dragScroll(drag: SpatialScrollDrag, at: number, across: number, view: number, content: number, slop: number): SpatialScrollDragResult {
  const along = at - drag.origin;
  if (drag.phase === "held") return { drag, scroll: drag.from, began: false };
  if (drag.phase === "press") {
    if (Math.abs(along) < slop) return { drag, scroll: drag.from, began: false };
    if (Math.abs(across - drag.originAcross) > Math.abs(along)) return { drag: { ...drag, phase: "held" }, scroll: drag.from, began: false };
    return { drag: { ...drag, phase: "drag" }, scroll: clampScroll(drag.from - along, view, content), began: true };
  }
  return { drag, scroll: clampScroll(drag.from - along, view, content), began: false };
}

/* ------------------------------------------------------------------ the scrollbar */

export type SpatialScrollbar = {
  /** How long the thumb is, in px. */
  length: number;
  /** How far the top of the thumb can travel along the track, in px. */
  travel: number;
};

/** The thumb of a scrollbar on a track \`track\` px long: as long a share of the track as the window is of the content, and never shorter than \`least\`. Null when the content fits and there is nothing to scroll. */
export function scrollbarOf(view: number, content: number, track: number, least: number): SpatialScrollbar | null {
  if (content <= view || track <= 0) return null;
  const length = Math.min(track, Math.max(least, (view / content) * track));
  return { length, travel: track - length };
}

/** Where the top (the start) of the thumb stands along its track, in px. */
export function thumbAt(scroll: number, view: number, content: number, bar: SpatialScrollbar): number {
  const range = scrollRange(view, content);
  return range > 0 ? (clampScroll(scroll, view, content) / range) * bar.travel : 0;
}

/** The scroll that puts the top (the start) of the thumb \`at\` px along its track. */
export function scrollAtThumb(at: number, view: number, content: number, bar: SpatialScrollbar): number {
  return bar.travel > 0 ? clampScroll((at / bar.travel) * scrollRange(view, content), view, content) : 0;
}

/* ------------------------------------------------------------------ showing a piece */

/** The nearest scroll at which the window shows the piece of content that lies from \`from\` to \`to\` px into it. A piece as long as the window, or longer, is shown from its start. */
export function scrollToShow(scroll: number, view: number, content: number, from: number, to: number): number {
  if (to - from >= view) return clampScroll(from, view, content);
  if (from < scroll) return clampScroll(from, view, content);
  if (to > scroll + view) return clampScroll(to - view, view, content);
  return scroll;
}
`;export{e as default};