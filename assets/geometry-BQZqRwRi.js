var e=`// Paths for Goozz Spatial faces on a canvas, in the same place the 3D shapes of shapes.ts put them, so what a
// face paints lines up with what it extrudes. Dependency-free: a canvas is asked for only when a path is traced,
// and the PR workflow runs the tests without node_modules.

/** Path for the face outline on a canvas, in the same place createFaceShape puts it in 3D. */
export function traceFace(
  ctx: CanvasRenderingContext2D,
  shape: "rect" | "circle",
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number,
) {
  ctx.beginPath();
  if (shape === "circle") {
    ctx.arc(x + width / 2, y + height / 2, Math.min(width, height) / 2, 0, Math.PI * 2);
  } else {
    traceRoundedRect(ctx, x, y, width, height, radius);
  }
  ctx.closePath();
}

/** Rounded rectangle path with circular corners, the curve createRoundedRectShape uses. Starts a new path. */
export function traceRoundedRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  pathRoundedRect(ctx, x, y, w, h, r);
}

/**
 * The same path added to whatever path is being built, for a shape with a hole in it. The corners are tangent
 * arcs, which is what a CSS border-radius rounds them to.
 */
export function pathRoundedRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  const rr = Math.max(0, Math.min(r, w / 2, h / 2));
  ctx.moveTo(x + rr, y);
  ctx.lineTo(x + w - rr, y);
  ctx.arcTo(x + w, y, x + w, y + rr, rr);
  ctx.lineTo(x + w, y + h - rr);
  ctx.arcTo(x + w, y + h, x + w - rr, y + h, rr);
  ctx.lineTo(x + rr, y + h);
  ctx.arcTo(x, y + h, x, y + h - rr, rr);
  ctx.lineTo(x, y + rr);
  ctx.arcTo(x, y, x + rr, y, rr);
  ctx.closePath();
}

/**
 * Disposes a list of geometries, materials and textures together: the cleanup every surface owes the GPU.
 * Pass the memoised objects; nulls and undefined members are skipped.
 */
export function disposeGpu(...objects: Array<{ dispose?: () => void } | null | undefined>) {
  for (const object of objects) object?.dispose?.();
}

/** Path of a disc, the circle createCircleShape puts in 3D. */
export function traceDisc(ctx: CanvasRenderingContext2D, cx: number, cy: number, radius: number) {
  ctx.beginPath();
  ctx.arc(cx, cy, Math.max(0, radius), 0, Math.PI * 2);
}
`;export{e as default};