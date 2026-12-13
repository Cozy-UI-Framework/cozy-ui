var e=`// The piece of the kit's select that a component paints once: the face of its trigger. The 2D rule
// (.gz-select) wears the kit's satin dome and the rim light like a button, keeps neither the button's bevel nor
// the popover's recipe, and while the board is open wears the well in place of the rim (box-shadow:
// var(--gz-shadow-well) on [data-state="open"]). No finish of the surface's recipes carries that exact run
// (finish "button" adds the bevel, "plastic" keeps the rim on open), so the trigger paints its own face — from
// the rule's own tokens, read through the theme and passed in here. Dependency-free (a canvas is asked for when
// something is painted; three and react are never imported): the PR workflow runs the tests without node_modules.
import { drawRoundedRect, fillGradientToken, paintInsetShadows, parseInsetShadows } from "./paint";

/** The dashed border of a disabled control (.gz-select:disabled: border-style dashed), as the surface draws it. */
export const SELECT_DASH = { dash: 1.8, gap: 1.2 } as const;

/**
 * The face of the select's trigger, at \`k\` canvas px to a design px, in the order a browser paints a box: the
 * face colour (--gz-surface); the kit's satin dome (--gz-shadow-plastic, \`dome\`) laid out on the padding box;
 * the inset shadows the state's box-shadow lists — the rim light (\`light\`) at rest, the well (\`well\`) while the
 * board is open — from the padding edge; and the border, \`border\` design px of \`wall\` (--gz-outline), dashed
 * while the trigger is disabled. Liquid Glass never comes here: under it the trigger is the surface's own clear
 * capsule (glass.css), and only the open well — which the rules write for both materials — is painted by the
 * caller asking for \`well\` alone.
 */
export function paintSelectTriggerFace(
  ctx: CanvasRenderingContext2D,
  k: number,
  spec: {
    /** The face's size, in design px. */
    width: number;
    height: number;
    /** --gz-radius-md, in design px. */
    radius: number;
    /** --gz-border-thick, in design px: the padding box and the border's width. */
    border: number;
    /** --gz-surface, read from the theme; null under Liquid Glass, where the rule paints the clear face itself (glass.css: border-width 0). */
    face: string | null;
    /** --gz-shadow-plastic, read from the theme; null where the rule cannot be read. */
    dome: string | null;
    /** --gz-shadow-rim, the inset light of the resting box-shadow; null where the rule cannot be read. */
    light: string | null;
    /** --gz-shadow-well, the inset of the open box-shadow; null where the rule cannot be read. */
    well: string | null;
    /** --gz-outline, the border's colour; null under Liquid Glass, where the trigger wears no border. */
    wall: string | null;
    /** Whether the board is open ([data-state="open"]): the well in place of the light. */
    open: boolean;
    /** Whether the trigger is disabled (.gz-select:disabled: border-style dashed). */
    dashed: boolean;
  },
): void {
  const width = spec.width * k;
  const height = spec.height * k;
  const radius = spec.radius * k;
  // A background image is laid out on the padding box, and so is everything the rule puts inside the border.
  const inset = spec.border * k;
  const padding = { x: inset, y: inset, w: width - 2 * inset, h: height - 2 * inset };
  const corner = Math.max(0, radius - inset);

  if (spec.face) {
    drawRoundedRect(ctx, 0, 0, width, height, radius);
    ctx.fillStyle = spec.face;
    ctx.fill();
  }
  if (spec.dome) fillGradientToken(ctx, spec.dome, padding);
  const insets = spec.open ? spec.well : spec.light;
  if (insets && padding.w > 0 && padding.h > 0) {
    ctx.save();
    drawRoundedRect(ctx, 0, 0, width, height, radius);
    ctx.clip();
    paintInsetShadows(ctx, parseInsetShadows(insets), padding, k, corner);
    ctx.restore();
  }

  // Under Liquid Glass the trigger wears no border (glass.css: border-width 0): nothing is stroked over its clear face.
  if (!spec.wall || !(spec.border > 0)) return;
  const half = (spec.border * k) / 2;
  drawRoundedRect(ctx, half, half, width - spec.border * k, height - spec.border * k, Math.max(0, radius - half));
  ctx.lineWidth = spec.border * k;
  ctx.strokeStyle = spec.wall;
  ctx.setLineDash(spec.dashed ? [SELECT_DASH.dash * spec.border * k, SELECT_DASH.gap * spec.border * k] : []);
  ctx.stroke();
  ctx.setLineDash([]);
}
`;export{e as default};