var e=`// The dial of the growth timer (.gz-timer__dial and its ring, growth-timer-state.ts; drawn in 2D by
// src/components/ui/growth-timer.tsx): the round face the kit gives a dial, with the countdown ring painted on it by the
// same painter as the buff bar's (ring-paint.ts): a track circle, then the arc from the top, clockwise, dashed while the
// timer is paused. The face is a plain round surface; the centre (the time, the icon, "Ready!") is laid by the component.
import * as React from "react";
import { cssColorText } from "./css";
import { GROWTH_TIMER_PAUSED_DASH, GROWTH_TIMER_RULE, GROWTH_TIMER_SVG } from "./growth-timer-state";
import type { GoozzSpatialMaterial } from "./material";
import { paintRing } from "./ring-paint";
import { SpatialSurface } from "./surface";
import { useGoozzSpatialTheme } from "./theme";

export type TimerDialProps = {
  /** The dial's side in design px: the ring fills it (inset 0). */
  side: number;
  /** How far round the arc goes, 0 to 1. */
  fraction: number;
  done: boolean;
  paused: boolean;
  material?: GoozzSpatialMaterial;
};

/** The round dial and its ring. The face is the kit's round surface; the ring is painted over it. */
export function TimerDial({ side, fraction, done, paused, material }: TimerDialProps) {
  const { tokens, px, colors, read } = useGoozzSpatialTheme(material);
  const glass = colors.isGlass;
  const border = tokens.border.thin;
  const paint = React.useCallback(
    (ctx: CanvasRenderingContext2D, k: number) => {
      const read1 = (words: string) => {
        const colour = cssColorText(words, read);
        if (!colour) throw new Error(\`Goozz Spatial: "\${words}" cannot be read as a colour of a timer\`);
        return colour;
      };
      ctx.save();
      ctx.translate(border * k, border * k);
      paintRing(ctx, k, {
        side: side - 2 * border,
        view: GROWTH_TIMER_SVG.view,
        radius: GROWTH_TIMER_SVG.radius,
        stroke: GROWTH_TIMER_SVG.stroke,
        fraction,
        track: read1(GROWTH_TIMER_RULE.trackWords),
        arc: read1(done ? GROWTH_TIMER_RULE.doneWords : GROWTH_TIMER_RULE.arcWords),
        dash: paused ? GROWTH_TIMER_PAUSED_DASH : undefined,
      });
      ctx.restore();
    },
    [side, border, fraction, done, paused, read],
  );
  return (
    <SpatialSurface
      size={[side * px(1), side * px(1)]}
      shape="circle"
      tone="surface"
      material={material}
      finish="plain"
      relief="flat"
      wall={colors.outline}
      band={0}
      border={glass ? 0 : border}
      animate={false}
      paint={paint}
    />
  );
}
`;export{e as default};