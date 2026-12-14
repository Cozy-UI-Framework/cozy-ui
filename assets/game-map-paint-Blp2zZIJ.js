var e=`// The painter of the kit's map board: what the 2D component draws in an <svg> over its background (the dashed
// outlines of the regions, the routes that cross them, the clouds of the undiscovered and the names over all of
// it), painted on the face of the board the way SpatialPaint paints a piece — a canvas the renderer draws as a
// texture. Every colour, length and shadow arrives resolved from game-map-state.ts (mapLook), which reads the
// rule through the theme; nothing is designed here. The fog's clouds are the tile of map-path.ts, tiled from the
// map's origin and clipped per tile, as the 2D component's <pattern> is. Dependency-free: pnpm test.
import { MAP_BOARD, MAP_MARK, MAP_PANEL, type MapRegionName } from "./game-map-state";
import { fogTilesOver, mapPolygonBox, MAP_FOG_TILE, MAP_SHAPES, roundedCorners, type MapPoint } from "./map-path";
import { traceDisc } from "./geometry";
import { colorWithAlpha } from "./material";
import { drawRoundedRect, measureTextBlock, paintPolyline, paintShade, paintTextBlock, textDecorReach, type StrokeStyle, type TextBlock } from "./paint";
import { fitImage } from "./layout";
import type { BoxShadow } from "./shadows";

/** One region of the board: its polygon and the colours its rule mixes of --rc. */
export type MapRegionPaint = { points: readonly MapPoint[]; fill: string; stroke: string; radius?: number };

/** One route across the board: its line, its width and whether it is the dashed one. */
export type MapPathPaint = { points: readonly MapPoint[]; colour: string; width: number; dashed: boolean };

/** How the letters of a region name are set: the rule's own sizes, colour, stroke and shadow. */
export type MapNameStyle = {
  size: number;
  weight: number;
  lineHeight: number;
  family: string;
  colour: string;
  /** The -webkit-text-stroke, as paint-order: stroke fill draws it; null for the locked pill, which has none. */
  stroke: { width: number; color: string } | null;
  shadows: readonly BoxShadow[];
  /** The letter-spacing, as a share of the size (0.06em, 0.02em under fog). */
  spacing: number;
};

/** The locked pill an undiscovered region is named with (.gz-map__region-name[data-fog]). */
export type MapFogNameStyle = {
  colour: string;
  borderColour: string;
  /** The pill's colours in plastic; under Liquid Glass the 80% clouds and the sheen of glass.css stand in. */
  background: string;
  glassBackground: string;
  borderWidth: number;
  padX: number;
  padY: number;
};

/** Everything one painting of the board is drawn from, resolved and in design px. */
export type MapBoardPaint = {
  /** The board's inner box — inside the border, the 2D viewport — in canvas px, and its rounded corners. */
  box: { x: number; y: number; w: number; h: number };
  radius: number;
  /** The water the board shows where nothing else is drawn (--gz-map-water). */
  water: string;
  /** The background art of .gz-map__bg, once it has loaded: an <img> at object-fit: cover. */
  background: HTMLImageElement | null;
  /** Canvas px per map unit: the zoom the 2D world's --z stands for, one on a board that shows the whole map. */
  unit: number;
  /** Where the map's point (0, 0) stands, in canvas px. Default: the box's top-left corner (the whole map in the box). */
  origin?: { x: number; y: number };
  /** The size of the whole map, in canvas px, that the background art covers. Default: the box. */
  mapSize?: { w: number; h: number };
  regions: readonly MapRegionPaint[];
  paths: readonly MapPathPaint[];
  /** The polygons under clouds, drawn over the regions and the paths, in the 2D component's order. */
  fog: readonly { points: readonly MapPoint[]; radius?: number }[];
  /** The fog the clouds sit on (--gz-map-fog). */
  fogColour: string;
  /** The drop-shadow a route throws before itself, and the stroke and shadow of the fog. */
  pathShadow: BoxShadow;
  fogStroke: string;
  fogShadow: BoxShadow;
  names: readonly MapRegionName[];
  name: MapNameStyle;
  fogName: MapFogNameStyle;
  /** The sheen of glass.css over the locked pill, from the tokens its custom property is built of; null in plastic. */
  sheen: { alpha: number; fade: number } | null;
};

/**
 * Traces a polygon of the map, from the inner box's top left corner, at \`unit\` canvas px to a map unit, its corners
 * rounded by \`radius\` map units as the 2D component rounds them (0 keeps them sharp).
 */
function tracePolygon(ctx: CanvasRenderingContext2D, points: readonly MapPoint[], origin: { x: number; y: number }, unit: number, radius?: number) {
  const at = ([x, y]: MapPoint) => [origin.x + x * unit, origin.y + y * unit] as const;
  ctx.beginPath();
  roundedCorners(points, radius).forEach(({ a, c, b }, i) => {
    (i === 0 ? ctx.moveTo : ctx.lineTo).call(ctx, ...at(a));
    ctx.quadraticCurveTo(...at(c), ...at(b));
  });
  ctx.closePath();
}

/** The stroke of one line of the board, at the screen width its rule keeps (vector-effect: non-scaling-stroke). */
function strokePolyline(ctx: CanvasRenderingContext2D, points: readonly MapPoint[], origin: { x: number; y: number }, unit: number, width: number, colour: string, dash: readonly [number, number] | null, shadow: BoxShadow | null, k: number) {
  const at = points.map(([x, y]) => ({ x: origin.x + x * unit, y: origin.y + y * unit }));
  const style: StrokeStyle = dash ? { dash: [dash[0] * k, dash[1] * k] } : {};
  if (shadow) {
    ctx.save();
    ctx.translate(0, shadow.y * k);
    paintPolyline(ctx, at, width, colorWithAlpha(shadow.color, shadow.alpha), style);
    ctx.restore();
  }
  paintPolyline(ctx, at, width, colour, style);
}

/**
 * Paints the board on the face canvas: the water, the background art, the regions and their dashed outlines,
 * the routes, the clouds and the names — clipped to the inner box, as the 2D viewport's overflow: hidden is.
 * The drop-shadows the rule gives the routes and the fog are painted as the offset copies they are: a
 * drop-shadow of no blur is the element again, where its shadow is thrown.
 */
export function paintMapBoard(ctx: CanvasRenderingContext2D, k: number, board: MapBoardPaint) {
  const { box, radius, unit } = board;
  const origin = board.origin ?? { x: box.x, y: box.y };
  ctx.save();
  drawRoundedRect(ctx, box.x, box.y, box.w, box.h, radius);
  ctx.clip();

  // .gz-map: background: var(--gz-map-water), and over it the art of .gz-map__bg (an <img>, object-fit: cover).
  ctx.fillStyle = board.water;
  ctx.fillRect(box.x, box.y, box.w, box.h);
  if (board.background) {
    const size = board.mapSize ?? { w: box.w, h: box.h };
    const at = fitImage({ width: board.background.naturalWidth, height: board.background.naturalHeight }, { width: size.w, height: size.h }, "cover");
    ctx.drawImage(board.background, origin.x + at.x, origin.y + at.y, at.width, at.height);
  }

  // .gz-map__region: fill and stroke of --rc, the outline dashed 8 and 8, 2px on the screen whatever the zoom.
  for (const region of board.regions) {
    tracePolygon(ctx, region.points, origin, unit, region.radius);
    ctx.fillStyle = region.fill;
    ctx.fill();
    ctx.strokeStyle = region.stroke;
    ctx.lineWidth = MAP_BOARD.regionStrokeWidth * k;
    ctx.setLineDash([MAP_BOARD.regionDash[0] * k, MAP_BOARD.regionDash[1] * k]);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  // .gz-map__path: --pc at --pw, round at both ends; the dashed route 2px wider and marching — the march is a
  // stroke's dash offset, which no pose of the kit carries, so here the dashes stand where the rule starts them.
  for (const path of board.paths) {
    const width = (path.width + (path.dashed ? MAP_BOARD.pathDashWidth : 0)) * k;
    strokePolyline(ctx, path.points, origin, unit, width, path.colour, path.dashed ? MAP_BOARD.pathDash : null, board.pathShadow, k);
  }

  // .gz-map__fog: the tile of clouds over the fog colour, tiled from the map's origin and clipped per tile as an
  // SVG pattern clips it; then the clouds themselves as a 6px stroke, with its own drop-shadow.
  for (const polygon of board.fog) {
    const shadow = board.fogShadow;
    ctx.save();
    ctx.translate(0, shadow.y * k);
    tracePolygon(ctx, polygon.points, origin, unit, polygon.radius);
    ctx.fillStyle = colorWithAlpha(shadow.color, shadow.alpha);
    ctx.fill();
    ctx.strokeStyle = colorWithAlpha(shadow.color, shadow.alpha);
    ctx.lineWidth = MAP_BOARD.fogStrokeWidth * k;
    ctx.stroke();
    ctx.restore();

    tracePolygon(ctx, polygon.points, origin, unit, polygon.radius);
    ctx.fillStyle = board.fogColour;
    ctx.fill();
    ctx.save();
    tracePolygon(ctx, polygon.points, origin, unit, polygon.radius);
    ctx.clip();
    const tile = MAP_FOG_TILE;
    const tileWidth = tile.width * unit;
    const tileHeight = tile.height * unit;
    for (const at of fogTilesOver(mapPolygonBox(polygon.points))) {
      const tileOrigin = { x: origin.x + at.x * unit, y: origin.y + at.y * unit };
      ctx.save();
      ctx.beginPath();
      ctx.rect(tileOrigin.x, tileOrigin.y, tileWidth, tileHeight);
      ctx.clip();
      ctx.fillStyle = board.fogStroke;
      for (const [cx, cy, r] of tile.clouds) {
        ctx.beginPath();
        ctx.arc(tileOrigin.x + cx * unit, tileOrigin.y + cy * unit, r * unit, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
    ctx.restore();
    tracePolygon(ctx, polygon.points, origin, unit, polygon.radius);
    ctx.strokeStyle = board.fogStroke;
    ctx.lineWidth = MAP_BOARD.fogStrokeWidth * k;
    ctx.stroke();
  }

  // .gz-map__region-name: the big haloed names, and the locked pill of an undiscovered region, each centred on
  // its place, in front of everything the board holds.
  for (const entry of board.names) {
    const style = board.name;
    const centre = { x: box.x + entry.at[0] * unit, y: box.y + entry.at[1] * unit };
    const block = measureTextBlock(entry.text, { size: style.size, weight: style.weight, lineHeight: style.lineHeight }, style.family);
    if (entry.fog) {
      // .gz-map__region-name[data-fog]: padding 1px 12px in a 2px dashed pill of 99px round, on the clouds.
      const fogName = board.fogName;
      const padX = fogName.padX * k;
      const padY = fogName.padY * k;
      const border = fogName.borderWidth * k;
      const width = block.width * k + 2 * padX + 2 * border;
      const height = block.height * k + 2 * padY + 2 * border;
      const pill = { x: centre.x - width / 2, y: centre.y - height / 2, w: width, h: height };
      drawRoundedRect(ctx, pill.x, pill.y, pill.w, pill.h, Math.min(MAP_BOARD.fogNameRadius * k, height / 2));
      ctx.fillStyle = board.sheen ? fogName.glassBackground : fogName.background;
      ctx.fill();
      if (board.sheen) {
        // glass.css builds --gz-glass-sheen of these two tokens, so the board paints it from them itself.
        const white = "#ffffff";
        paintShade(ctx, { stops: [{ at: 0, color: colorWithAlpha(white, board.sheen.alpha) }, { at: board.sheen.fade, color: colorWithAlpha(white, 0) }], angle: 180 }, pill);
      }
      ctx.strokeStyle = fogName.borderColour;
      ctx.lineWidth = border;
      // The browser's own dashed border: three times the border each way, as border-style: dashed draws it.
      ctx.setLineDash([3 * border, 3 * border]);
      ctx.stroke();
      ctx.setLineDash([]);
      paintTextBlock(ctx, block, { size: style.size, weight: style.weight, lineHeight: style.lineHeight }, style.family, fogName.colour, { x: centre.x - (block.width * k) / 2, y: centre.y - (block.height * k) / 2 }, "center", k, {});
    } else {
      ctx.save();
      setLetterSpacing(ctx, style.spacing * style.size * k);
      paintTextBlock(ctx, block, { size: style.size, weight: style.weight, lineHeight: style.lineHeight }, style.family, style.colour, { x: centre.x - (block.width * k) / 2, y: centre.y - (block.height * k) / 2 }, "center", k, {
        stroke: style.stroke ? { width: style.stroke.width, color: style.stroke.color } : null,
        shadows: style.shadows,
      });
      ctx.restore();
    }
  }

  ctx.restore();
}

/** The letter-spacing of a run of letters, where the canvas of the browser carries one. */
function setLetterSpacing(ctx: CanvasRenderingContext2D, px: number) {
  const spaced = ctx as CanvasRenderingContext2D & { letterSpacing?: string };
  if ("letterSpacing" in ctx) spaced.letterSpacing = \`\${px}px\`;
}

/* ------------------------------------------------- what stands on the board */

/** Traces a rounded rectangle whose corners take their own radii, clockwise from the top left. */
function traceCorners(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, radii: readonly [number, number, number, number]) {
  const [tl, tr, br, bl] = radii;
  ctx.beginPath();
  ctx.moveTo(x + tl, y);
  ctx.arcTo(x + w, y, x + w, y + h, tr);
  ctx.arcTo(x + w, y + h, x, y + h, br);
  ctx.arcTo(x, y + h, x, y, bl);
  ctx.arcTo(x, y, x + w, y, tl);
  ctx.closePath();
}

/** The pin of a marker, whole: its shadow and rings first, then the turned pin with its catchlight, then the alert. */
export type MapPinPaint = {
  /** The marker's box (the 30 × 38 of .gz-map__marker) in canvas px; the margin round it is the painter's own. */
  box: { x: number; y: number; w: number; h: number };
  /** --kc, resolved. */
  colour: string;
  /** The catchlight the rule lays over --kc, read whole (cssGradient of MAP_LOOK.pinCatchlight). */
  catchlight: { at: [number, number]; stops: { at: number; colour: string }[] };
  outline: string;
  selected: boolean;
  focus: boolean;
  alert: boolean;
  /** --gz-ring of the keyboard focus, and --gz-danger and --gz-reward of the alert and the selected ring. */
  ring: string;
  danger: string;
  reward: string;
  /** The colours the rule reads its shadow lines in: the outline of the shadow, the ring, the alert's border. */
  scale: number;
};

/** Everything of one pin but its icon and its label: the shadow, the selected and focus rings, the turned pin, the alert. */
export function paintPin(ctx: CanvasRenderingContext2D, pin: MapPinPaint) {
  const mark = MAP_MARK.marker;
  const k = pin.scale;
  const side = mark.pin * k;
  const radii: [number, number, number, number] = [mark.radius * k, mark.radius * k, mark.radius * k, mark.tip * k];
  const cx = pin.box.x + (mark.inset + mark.pin / 2) * k;
  const cy = pin.box.y + (mark.inset + mark.pin / 2) * k;
  const at = (dx: number, dy: number, grow = 0) => {
    ctx.save();
    ctx.translate(cx + dx, cy + dy);
    ctx.rotate((-45 * Math.PI) / 180);
    traceCorners(ctx, -side / 2 - grow, -side / 2 - grow, side + 2 * grow, side + 2 * grow, radii.map((r) => r + grow) as [number, number, number, number]);
    ctx.restore();
  };
  // box-shadow: -1.5px 2.5px 0 var(--gz-outline) — the turned pin again, where its shadow is thrown.
  at(mark.shadow[0] * k, mark.shadow[1] * k);
  ctx.fillStyle = pin.outline;
  ctx.fill();
  // [data-selected]: 0 0 0 3px var(--gz-reward) round the pin.
  if (pin.selected) {
    at(0, 0, mark.selectRing * k);
    ctx.fillStyle = pin.reward;
    ctx.fill();
  }
  // :focus-visible: outline 3px of --gz-ring, 2px out.
  if (pin.focus) {
    at(0, 0, (mark.focusOffset + mark.focusRing) * k);
    ctx.fillStyle = pin.ring;
    ctx.fill();
  }
  // The pin itself: --kc under the catchlight, in its 2.5px outline, turned 45° so the tip points down.
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate((-45 * Math.PI) / 180);
  traceCorners(ctx, -side / 2, -side / 2, side, side, radii);
  ctx.fillStyle = pin.colour;
  ctx.fill();
  // radial-gradient(circle at 35% 30%, …): the light sits where the rule puts it and runs to the farthest corner.
  const lx = -side / 2 + pin.catchlight.at[0] * side;
  const ly = -side / 2 + pin.catchlight.at[1] * side;
  const reach = Math.max(
    Math.hypot(lx + side / 2, ly + side / 2),
    Math.hypot(side / 2 - lx, ly + side / 2),
    Math.hypot(lx + side / 2, side / 2 - ly),
    Math.hypot(side / 2 - lx, side / 2 - ly),
  );
  const light = ctx.createRadialGradient(lx, ly, 0, lx, ly, reach);
  for (const stop of pin.catchlight.stops) light.addColorStop(Math.max(0, Math.min(1, stop.at)), stop.colour);
  traceCorners(ctx, -side / 2, -side / 2, side, side, radii);
  ctx.fillStyle = light;
  ctx.fill();
  ctx.lineWidth = mark.border * k;
  ctx.strokeStyle = pin.outline;
  ctx.stroke();
  ctx.restore();
  // .gz-map__alert: a disc of --gz-danger on a 2px outline, at right -5px top -5px of the marker's box.
  if (pin.alert) {
    const [ax, ay] = mark.alertAt;
    const disc = mark.alert * k;
    const centreX = pin.box.x + pin.box.w - ax * k - disc / 2;
    const centreY = pin.box.y + ay * k + disc / 2;
    traceDisc(ctx, centreX, centreY, disc / 2);
    ctx.fillStyle = pin.danger;
    ctx.fill();
    ctx.lineWidth = mark.alertBorder * k;
    ctx.strokeStyle = pin.outline;
    ctx.stroke();
  }
}

/** The pill of a cluster: its shadow, its 4px halo of --kc, the pill itself, the count set in it, and its alert. */
export type MapClusterPaint = {
  /** The pill's box in canvas px — at least 34 × 34 wide by its text's room plus the rule's 8px padding. */
  box: { x: number; y: number; w: number; h: number };
  colour: string;
  /** color-mix(in srgb, var(--kc) 35%, transparent), resolved. */
  halo: string;
  outline: string;
  danger: string;
  alert: boolean;
  scale: number;
  /** The count the 2D component sets in the pill: 15px, in --gz-text. */
  count: string;
  countColour: string;
  countSize: number;
  countWeight: number;
  countFamily: string;
};

export function paintCluster(ctx: CanvasRenderingContext2D, cluster: MapClusterPaint) {
  const mark = MAP_MARK.cluster;
  const k = cluster.scale;
  // .gz-map__cluster: border-radius: 99px — a capsule, as round as its height once it is taller than that.
  const radius = Math.min(cluster.box.h / 2, 99 * k);
  const pill = (grow = 0) => {
    drawRoundedRect(ctx, cluster.box.x - grow, cluster.box.y - grow, cluster.box.w + 2 * grow, cluster.box.h + 2 * grow, radius + grow);
  };
  // box-shadow: 0 2.5px 0 var(--gz-outline), 0 0 0 4px color-mix(in srgb, var(--kc) 35%, transparent).
  pill(mark.shadow[1] * k);
  ctx.fillStyle = cluster.outline;
  ctx.fill();
  pill(mark.halo * k);
  ctx.fillStyle = cluster.halo;
  ctx.fill();
  pill();
  ctx.fillStyle = cluster.colour;
  ctx.fill();
  ctx.lineWidth = mark.border * k;
  ctx.strokeStyle = cluster.outline;
  ctx.stroke();
  // The count, centred: 15px in --gz-text (font-variant-numeric: tabular-nums is not a canvas's to set).
  const block = measureTextBlock(cluster.count, { size: cluster.countSize, weight: cluster.countWeight, lineHeight: 1 }, cluster.countFamily);
  paintTextBlock(ctx, block, { size: cluster.countSize, weight: cluster.countWeight, lineHeight: 1 }, cluster.countFamily, cluster.countColour, { x: cluster.box.x + (cluster.box.w - block.width * k) / 2, y: cluster.box.y + (cluster.box.h - block.height * k) / 2 }, "left", k, {});
  // .gz-map__cluster .gz-map__alert: unturned, at right -3px top -3px.
  if (cluster.alert) {
    const [ax, ay] = mark.alertAt;
    const disc = MAP_MARK.marker.alert * k;
    const centreX = cluster.box.x + cluster.box.w - ax * k - disc / 2;
    const centreY = cluster.box.y + ay * k + disc / 2;
    traceDisc(ctx, centreX, centreY, disc / 2);
    ctx.fillStyle = cluster.danger;
    ctx.fill();
    ctx.lineWidth = MAP_MARK.marker.alertBorder * k;
    ctx.strokeStyle = cluster.outline;
    ctx.stroke();
  }
}

/**
 * The board's measure of a pin label: the block, and the canvas box that keeps its halo or its hover pill in.
 * \`style.lineHeight\` is the ratio a text style writes it in (mapLabelLineHeight): the label's line is that of its size.
 */
export function pinLabelBox(
  text: string,
  style: { size: number; weight: number; lineHeight: number; family: string },
  pill: boolean,
  decor: { width: number } | null,
  pillPadX: number,
  pillBorder: number,
): { width: number; height: number; block: TextBlock } {
  const block = measureTextBlock(text, style, style.family);
  const reach = decor ? textDecorReach({ stroke: { width: decor.width, color: "" } }) : 0;
  const room = pill ? pillPadX + pillBorder : reach + 1;
  return { width: block.width + 2 * room, height: style.lineHeight * style.size + 2 * room, block };
}

/** A pin's label beside it, as .gz-map__label draws it: the halo under the letters, or the pill it rises in on hover. \`lineHeight\` is a ratio of \`size\` (mapLabelLineHeight). */
export type MapLabelPaint = {
  box: TextBlock;
  colour: string;
  stroke: { width: number; color: string } | null;
  size: number;
  weight: number;
  lineHeight: number;
  family: string;
  /** The pill a hidden label rises in on hover; null while the label stands plain. */
  pill: { background: string; border: string; shadow: BoxShadow; padX: number; borderWidth: number } | null;
  scale: number;
};

export function paintLabel(ctx: CanvasRenderingContext2D, label: MapLabelPaint) {
  const k = label.scale;
  const style = { size: label.size, weight: label.weight, lineHeight: label.lineHeight };
  const reach = label.stroke ? textDecorReach({ stroke: { width: label.stroke.width, color: "" } }) : 0;
  const pill = label.pill;
  const room = pill ? pill.padX + pill.borderWidth : reach + 1;
  if (pill) {
    // .gz-map__marker:hover .gz-map__label[data-hidden]: the pill of --gz-surface-top, on its 2px outline.
    const pillBox = { x: room - pill.padX - pill.borderWidth, y: room - pill.borderWidth, w: label.box.width + 2 * pill.padX + 2 * pill.borderWidth, h: label.lineHeight * label.size + 2 * pill.borderWidth };
    const radius = Math.min(pillBox.h / 2, 99 * k);
    drawRoundedRect(ctx, pillBox.x, pillBox.y - pill.shadow.y * k, pillBox.w, pillBox.h, radius);
    ctx.fillStyle = colorWithAlpha(pill.shadow.color, pill.shadow.alpha);
    ctx.fill();
    drawRoundedRect(ctx, pillBox.x, pillBox.y, pillBox.w, pillBox.h, radius);
    ctx.fillStyle = pill.background;
    ctx.fill();
    ctx.lineWidth = pill.borderWidth * k;
    ctx.strokeStyle = pill.border;
    ctx.stroke();
    paintTextBlock(ctx, label.box, style, label.family, label.colour, { x: room, y: room }, "left", k, {});
  } else {
    paintTextBlock(ctx, label.box, style, label.family, label.colour, { x: room, y: room }, "left", k, {
      stroke: label.stroke ? { width: label.stroke.width, color: label.stroke.color } : null,
      shadows: [],
    });
  }
}

/** The shadow the board's marks throw with no blur: the shape again, where its rule throws it. */
function castShadow(ctx: CanvasRenderingContext2D, trace: () => void, dx: number, dy: number, colour: string, k: number) {
  ctx.save();
  ctx.translate(dx * k, dy * k);
  trace();
  ctx.fillStyle = colour;
  ctx.fill();
  ctx.restore();
}

/**
 * A mark of MAP_SHAPES as its 2D <svg> draws it in a box \`w\` design px wide: the tint paths filled in \`fill\`, the
 * line paths over them stroked in \`stroke\` (round caps and joins), in the icon's 24 grid framed as the <svg>'s viewBox
 * frames it. A path with a minSize (a detail) is drawn only where the box is that many px or more, as the icon does.
 * Under it, the shadow its rule throws with no blur (filter: drop-shadow(0 2px 0 ...)): the whole mark again, 2px down.
 */
function paintMark(ctx: CanvasRenderingContext2D, mark: (typeof MAP_SHAPES)[keyof typeof MAP_SHAPES], w: number, paint: { fill: string; stroke: string; shadow: string; scale: number }) {
  const [fx, fy, fw] = mark.frame;
  const unit = (w * paint.scale) / fw;
  type Shape = { readonly path: string; readonly minSize?: number };
  const shown = (shapes: readonly Shape[]) => shapes.filter((shape) => !shape.minSize || (w * 24) / fw >= shape.minSize).map((shape) => new Path2D(shape.path));
  const lines = shown(mark.icon.line);
  const tints = shown(mark.icon.tint);
  const draw = (fill: string, stroke: string) => {
    ctx.save();
    ctx.scale(unit, unit);
    ctx.translate(-fx, -fy);
    ctx.fillStyle = fill;
    for (const tint of tints) ctx.fill(tint);
    ctx.lineWidth = mark.width;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.strokeStyle = stroke;
    for (const line of lines) ctx.stroke(line);
    ctx.restore();
  };
  ctx.save();
  ctx.translate(0, 2 * paint.scale);
  draw(paint.shadow, paint.shadow);
  ctx.restore();
  draw(paint.fill, paint.stroke);
}

/** The player's arrow, pointing up at heading 0 (the 2D component's PlayerArrow: NavigationVertical, the tint --gz-reward under an outline line). */
export type MapPlayerArrowPaint = { fill: string; stroke: string; shadow: string; scale: number; side: number };

export function paintPlayerArrow(ctx: CanvasRenderingContext2D, arrow: MapPlayerArrowPaint) {
  paintMark(ctx, MAP_SHAPES.playerArrow, arrow.side, arrow);
}

/** The disc a player icon stands in (.gz-map__player-icon): --gz-reward in a 3px outline. */
export function paintPlayerDisc(ctx: CanvasRenderingContext2D, disc: { reward: string; outline: string; shadow: string; scale: number; side: number; border: number }) {
  const centre = (disc.side * disc.scale) / 2;
  const trace = () => traceDisc(ctx, centre, centre, centre);
  castShadow(ctx, trace, 0, 2, disc.shadow, disc.scale);
  traceDisc(ctx, centre, centre, centre - (disc.border * disc.scale) / 2);
  ctx.fillStyle = disc.reward;
  ctx.fill();
  ctx.lineWidth = disc.border * disc.scale;
  ctx.strokeStyle = disc.outline;
  traceDisc(ctx, centre, centre, centre - (disc.border * disc.scale) / 2);
  ctx.stroke();
}

/** The flag of a waypoint (the 2D component's Flag: the Flag icon, the tint --gz-danger under an outline line), \`side\` the width of its 32 x 40 box. */
export type MapFlagPaint = { fill: string; stroke: string; shadow: string; scale: number; side: number };

export function paintFlag(ctx: CanvasRenderingContext2D, flag: MapFlagPaint) {
  paintMark(ctx, MAP_SHAPES.flag, flag.side, flag);
}

/** The ring of gz-map-ping (.gz-map__player-ring): a circle of --gz-reward, 3px wide, that the loop swells and fades. */
export function paintRing(ctx: CanvasRenderingContext2D, ring: { colour: string; border: number; side: number; scale: number }) {
  const centre = (ring.side * ring.scale) / 2;
  traceDisc(ctx, centre, centre, (ring.side * ring.scale - ring.border * ring.scale) / 2);
  ctx.lineWidth = ring.border * ring.scale;
  ctx.strokeStyle = ring.colour;
  ctx.stroke();
}

/** The chip of --kc a place's icon stands in (.gz-map__panel-icon): its shadow first, then the chip on its 2.5px outline. */
export function paintPanelIcon(ctx: CanvasRenderingContext2D, chip: { box: { x: number; y: number; w: number; h: number }; colour: string; outline: string; scale: number }) {
  const mark = MAP_PANEL;
  const k = chip.scale;
  const radius = Math.min(mark.iconRadius * k, chip.box.w / 2, chip.box.h / 2);
  drawRoundedRect(ctx, chip.box.x + mark.iconShadow[0] * k, chip.box.y + mark.iconShadow[1] * k, chip.box.w, chip.box.h, radius);
  ctx.fillStyle = chip.outline;
  ctx.fill();
  drawRoundedRect(ctx, chip.box.x, chip.box.y, chip.box.w, chip.box.h, radius);
  ctx.fillStyle = chip.colour;
  ctx.fill();
  ctx.lineWidth = mark.iconBorder * k;
  ctx.strokeStyle = chip.outline;
  ctx.stroke();
}

/** The close disc of the place panel (.gz-map__panel-close): its 0 2px shadow, the disc of --gz-surface-top on its 2px outline, and the keyboard ring of the rule. */
export function paintCloseDisc(ctx: CanvasRenderingContext2D, disc: { side: number; border: number; background: string; outline: string; ring: string; focused: boolean; focusRing: number; focusOffset: number; shadow: readonly [number, number]; scale: number }) {
  const k = disc.scale;
  const side = disc.side * k;
  const half = side / 2;
  drawRoundedRect(ctx, disc.shadow[0] * k, disc.shadow[1] * k, side, side, half);
  ctx.fillStyle = disc.outline;
  ctx.fill();
  if (disc.focused) {
    drawRoundedRect(ctx, -disc.focusOffset * k, -disc.focusOffset * k, side + 2 * disc.focusOffset * k, side + 2 * disc.focusOffset * k, half + disc.focusOffset * k);
    ctx.fillStyle = disc.ring;
    ctx.fill();
  }
  drawRoundedRect(ctx, 0, 0, side, side, half);
  ctx.fillStyle = disc.background;
  ctx.fill();
  ctx.lineWidth = disc.border * k;
  ctx.strokeStyle = disc.outline;
  ctx.stroke();
}
`;export{e as default};