var e=`// The painter of the accordion's trigger strip (.gz-accordion__trigger): what the row's board paints over its
// own plain face, on the strip the trigger stands on — the satin dome of the rule, the clear fill the glass rule
// hovers with, and the 2px of sunken surface the open trigger keeps inside its bottom edge. Dependency-free:
// pnpm test.
import { cssInsetShadows, type CssRead } from "./css";
import { pathRoundedRect } from "./geometry";
import { paintBackground } from "./gradient";
import { paintInsetShadows } from "./shadows";
import { ACCORDION_TRIGGER } from "./accordion-state";
import { colorWithAlpha } from "./material";

/** The clear fill the glass rule hovers a trigger with, read the way a veil of the foundation reads it. */
export type TriggerVeil = { tint: string; alpha: number };

/** A box in canvas px: design px times the k the face paints at. */
export type StripBox = { x: number; y: number; w: number; h: number };

/**
 * Paints the trigger strip of a row's board: the rule's dome over the plain surface, over
 * \`color-mix(in srgb, var(--gz-secondary) 30%, var(--gz-surface))\` while hovered — under Liquid Glass the
 * transparent face and \`var(--gz-glass-fill)\` on a hover instead — and, while the row is open, the
 * \`inset 0 -2px 0 var(--gz-surface-sunken)\` inside the strip's bottom edge. \`rect\` is the strip in canvas px.
 */
export function paintTriggerStrip(
  ctx: CanvasRenderingContext2D,
  k: number,
  read: CssRead,
  glass: boolean,
  hovered: boolean,
  veil: TriggerVeil | null,
  rect: StripBox,
  open: boolean,
): void {
  if (glass) {
    if (hovered && veil) {
      // glass.css: .gz-accordion__trigger:hover { background: var(--gz-glass-fill) }
      ctx.fillStyle = colorWithAlpha(veil.tint, veil.alpha);
      ctx.fillRect(rect.x, rect.y, rect.w, rect.h);
    }
  } else {
    paintBackground(ctx, hovered ? ACCORDION_TRIGGER.hover : ACCORDION_TRIGGER.background, read, rect, k);
  }
  if (open) {
    // .gz-accordion__trigger[data-state="open"]: inset 0 -2px 0 var(--gz-surface-sunken).
    const inset = cssInsetShadows(ACCORDION_TRIGGER.openInset, read);
    if (!inset) throw new Error(\`Goozz Spatial: "\${ACCORDION_TRIGGER.openInset}" cannot be read as an inset shadow\`);
    paintInsetShadows(ctx, inset, rect, k, 0);
  }
}

/**
 * Paints a row's board over the plain surface face the rule gives it: the trigger strip of
 * \`paintTriggerStrip\`, kept inside the board's own rounding (\`radius\`, in canvas px) as the 2D item's
 * overflow: hidden keeps it. \`face\` is the whole board in canvas px, \`rect\` the strip inside it.
 */
export function paintAccordionFace(
  ctx: CanvasRenderingContext2D,
  k: number,
  face: { w: number; h: number; radius: number },
  read: CssRead,
  glass: boolean,
  hovered: boolean,
  veil: TriggerVeil | null,
  rect: StripBox,
  open: boolean,
): void {
  ctx.save();
  pathRoundedRect(ctx, 0, 0, face.w, face.h, face.radius);
  ctx.clip();
  paintTriggerStrip(ctx, k, read, glass, hovered, veil, rect, open);
  ctx.restore();
}
`;export{e as default};