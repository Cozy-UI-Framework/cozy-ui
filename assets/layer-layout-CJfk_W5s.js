var e=`// Where a floating layer goes: next to what it is anchored to, or somewhere in what the camera sees. Pure
// geometry in design px, the unit the 2D rules are written in, so a layer can be placed before anything is
// drawn and the placement can be tested without a scene. Dependency-free: the PR workflow runs the tests
// without node_modules.

/** The four sides of an anchor a layer can stand on, as Radix names them. */
export type SpatialLayerSide = "top" | "right" | "bottom" | "left";

/** Where the layer lines up with its anchor across the side it stands on, as Radix aligns it. */
export type SpatialLayerAlign = "start" | "center" | "end";

/** A rectangle in the plane a layer faces the camera in, in design px: x and y are its corner nearest the bottom-left of the frame, and y runs up. */
export type LayerRect = { x: number; y: number; width: number; height: number };

/** How much of the frame a layer may take on each edge, in design px. */
export type LayerMargin = { top: number; right: number; bottom: number; left: number };

/** Where a layer stands in the view when it is anchored to the view itself: the middle, or along one edge. */
export type SpatialLayerView = "center" | "top" | "right" | "bottom" | "left";

export type SpatialLayerAnchorOptions = {
  side?: SpatialLayerSide;
  align?: SpatialLayerAlign;
  /** Space between the anchor and the layer, in design px (Radix sideOffset). */
  sideOffset?: number;
  /** Space kept free at every edge of the frame, in design px (Radix collisionPadding). */
  collisionPadding?: number;
  /** Whether the layer moves to stay inside the frame. Default true. */
  avoidCollisions?: boolean;
};

export type SpatialLayerPlacement = {
  box: LayerRect;
  /** The side the layer ended up on: the one asked for, or the other one when that did not fit. */
  side: SpatialLayerSide;
};

const OTHER_SIDE: Record<SpatialLayerSide, SpatialLayerSide> = { top: "bottom", bottom: "top", left: "right", right: "left" };

/** The part of \`frame\` left inside \`margin\`. */
export function layerRoom(frame: LayerRect, margin: Partial<LayerMargin> = {}): LayerRect {
  const left = margin.left ?? 0;
  const right = margin.right ?? 0;
  const top = margin.top ?? 0;
  const bottom = margin.bottom ?? 0;
  return {
    x: frame.x + left,
    y: frame.y + bottom,
    width: Math.max(0, frame.width - left - right),
    height: Math.max(0, frame.height - top - bottom),
  };
}

/** Moves \`box\` along x and y by the least amount that puts it inside \`room\`. A box larger than the room is centred on it. */
export function keepInside(box: LayerRect, room: LayerRect): LayerRect {
  const slide = (from: number, length: number, roomFrom: number, roomLength: number) =>
    length >= roomLength ? roomFrom + (roomLength - length) / 2 : Math.min(Math.max(from, roomFrom), roomFrom + roomLength - length);
  return { ...box, x: slide(box.x, box.width, room.x, room.width), y: slide(box.y, box.height, room.y, room.height) };
}

const inside = (box: LayerRect, room: LayerRect) => box.x >= room.x - 1e-6 && box.y >= room.y - 1e-6 && box.x + box.width <= room.x + room.width + 1e-6 && box.y + box.height <= room.y + room.height + 1e-6;

/**
 * Where a layer of \`size\` stands next to \`anchor\`, both inside \`frame\`, all in design px and y up.
 * The layer is put on \`side\` of the anchor, a \`sideOffset\` away, and lined up with it as \`align\` says (start is
 * the left edge for a layer above or below, the top edge for one beside). Then, when it may avoid collisions:
 * a layer that does not fit on that side moves to the other side if it fits there, and is then slid inside
 * the frame's \`collisionPadding\`, on both axes, since in 3D what leaves the frame leaves the view altogether.
 */
export function placeSpatialLayer(anchor: LayerRect, size: { width: number; height: number }, frame: LayerRect, options: SpatialLayerAnchorOptions = {}): SpatialLayerPlacement {
  const { side = "bottom", align = "center", sideOffset = 0, collisionPadding = 0, avoidCollisions = true } = options;
  const beside = (on: SpatialLayerSide): LayerRect => {
    const box: LayerRect = { x: 0, y: 0, width: size.width, height: size.height };
    if (on === "top") box.y = anchor.y + anchor.height + sideOffset;
    else if (on === "bottom") box.y = anchor.y - sideOffset - size.height;
    else if (on === "left") box.x = anchor.x - sideOffset - size.width;
    else box.x = anchor.x + anchor.width + sideOffset;
    // "start" is the anchor's left edge above and below it, and its top edge beside it (y runs up here, as it does down in CSS).
    const across = on === "top" || on === "bottom" ? "x" : "y";
    const span = across === "x" ? anchor.width : anchor.height;
    const mine = across === "x" ? size.width : size.height;
    const lead = across === "x" ? anchor.x : anchor.y + anchor.height - mine;
    const tail = across === "x" ? anchor.x + anchor.width - mine : anchor.y;
    box[across] = align === "start" ? lead : align === "end" ? tail : anchor[across] + (span - mine) / 2;
    return box;
  };

  let chosen = side;
  let box = beside(side);
  if (avoidCollisions) {
    const room = layerRoom(frame, { top: collisionPadding, right: collisionPadding, bottom: collisionPadding, left: collisionPadding });
    if (!inside(box, room)) {
      const flipped = beside(OTHER_SIDE[side]);
      if (inside(flipped, room)) {
        chosen = OTHER_SIDE[side];
        box = flipped;
      }
    }
    box = keepInside(box, room);
  }
  return { box, side: chosen };
}

export type SpatialLayerViewOptions = {
  view: SpatialLayerView;
  margin: LayerMargin;
  /** How the layer lines up inside the room on the axes it does not fill. Default "center". */
  align?: SpatialLayerAlign;
  /**
   * Whether the layer runs the whole length of the frame edge it stands along, as a sheet does (.gz-sheet--right:
   * top 8px, right 8px, bottom 8px). Off for a toast, which keeps its own size. Default false.
   */
  stretch?: boolean;
};

/**
 * Where a layer of \`size\` stands when it is anchored to the view, all in design px: in the middle, or along one
 * edge of the frame, inside the room \`margin\` leaves at every edge. A layer larger than its room is cut down to
 * it. The rect returned is its final size and place, the size a scroller inside it has to work with.
 */
export function placeSpatialLayerInView(size: { width: number; height: number }, frame: LayerRect, { view, margin, align = "center", stretch = false }: SpatialLayerViewOptions): LayerRect {
  const room = layerRoom(frame, margin);
  const fit = (wanted: number, available: number) => Math.max(0, Math.min(wanted, available));
  // A layer along the top or the bottom edge may run the frame's width; one along a side may run its height.
  const acrossEdge = view === "top" || view === "bottom";
  const width = stretch && acrossEdge ? room.width : fit(size.width, room.width);
  const height = stretch && !acrossEdge ? room.height : fit(size.height, room.height);
  const place = (length: number, roomLength: number) =>
    length >= roomLength ? 0 : align === "start" ? 0 : align === "end" ? roomLength - length : (roomLength - length) / 2;
  const x = view === "right" ? room.width - width : view === "left" ? 0 : place(width, room.width);
  const y = view === "top" ? room.height - height : view === "bottom" ? 0 : place(height, room.height);
  return { x: room.x + x, y: room.y + y, width, height };
}
`;export{e as default};