var e=`// What the countdown rings of the kit draw (.gz-buffs__ring, .gz-timer__ring: an <svg> of a track circle and an arc
// circle, \`pathLength="100"\`, turned -90 degrees so it starts at the top and runs clockwise): painted on a canvas by
// the same arithmetic, in the units the rule writes them in. Dependency-free painter: the colours are handed in,
// read by the component from the rule's words through the theme. pnpm test.

export type RingSpec = {
  /** The side of the element the <svg> fills, in design px (the ring is \`inset: 0; width: 100%\`). */
  side: number;
  /** The <svg>'s viewBox side: 40 on a buff, 44 on a timer. The radius and the stroke are in its units. */
  view: number;
  radius: number;
  stroke: number;
  /** How far round the arc goes, 0 to 1 (\`stroke-dashoffset: 100 - 100 * fraction\`). */
  fraction: number;
  track: string;
  arc: string;
  /** \`stroke-dasharray\` in the path's own 0..100 units, when the rule gives one ("3 4.5" on a permanent buff, "4 3.2" on a paused timer): the arc is then dashed all the way round, shifted by what the offset leaves. */
  dash?: [number, number];
};

/** Canvas px per unit of the viewBox, and the centre and radius of the ring, for a ring painted at \`k\` canvas px per design px. */
export function ringGeometry(spec: RingSpec, k: number) {
  const unit = (spec.side / spec.view) * k;
  return { unit, centre: (spec.side / 2) * k, radius: spec.radius * unit, width: spec.stroke * unit, circumference: 2 * Math.PI * spec.radius * unit };
}

/** The ring: its track, a full circle with square ends, then the arc from the top, clockwise, with round ends. */
export function paintRing(ctx: CanvasRenderingContext2D, k: number, spec: RingSpec) {
  const g = ringGeometry(spec, k);
  ctx.save();
  ctx.lineWidth = g.width;
  ctx.lineCap = "butt";
  ctx.strokeStyle = spec.track;
  ctx.beginPath();
  ctx.arc(g.centre, g.centre, g.radius, 0, 2 * Math.PI);
  ctx.stroke();
  const fraction = Math.max(0, Math.min(1, spec.fraction));
  ctx.strokeStyle = spec.arc;
  ctx.lineCap = "round";
  if (spec.dash) {
    // Dashed all the way round, as the rule's dash overrides the dash that cut the arc to its length.
    const piece = g.circumference / 100;
    ctx.setLineDash([spec.dash[0] * piece, spec.dash[1] * piece]);
    ctx.lineDashOffset = (100 - 100 * fraction) * piece;
    ctx.beginPath();
    ctx.arc(g.centre, g.centre, g.radius, -Math.PI / 2, (3 * Math.PI) / 2);
    ctx.stroke();
  } else if (fraction > 0) {
    ctx.beginPath();
    ctx.arc(g.centre, g.centre, g.radius, -Math.PI / 2, -Math.PI / 2 + 2 * Math.PI * fraction);
    ctx.stroke();
  }
  ctx.restore();
}
`;export{e as default};