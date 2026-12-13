var e=`import * as React from "react";
import { cn } from "@/lib/utils";
import { flashOpacity } from "@/lib/moments";
import { useMoment } from "@/components/ui/moment-core";

export type ScreenFlashProps = React.ComponentProps<"div"> & {
  /** Clock time in seconds at which the flash peaks, or several times. Default 0. */
  at?: number | readonly number[];
  /** Seconds the flash takes to fade in and out either side of each peak. Default 0.1. */
  width?: number;
  /** Peak opacity, 0 to 1. Default 0.85. */
  peak?: number;
  /** \`surface\` washes the frame in the surface colour, \`reward\` in the reward colour. Default \`surface\`. */
  tone?: "surface" | "reward";
};

/**
 * A full-frame impact flash that fills the nearest positioned ancestor. It draws nothing between its peaks, and
 * nothing at all under reduced motion while live.
 */
export function ScreenFlash({ at, width, peak, tone = "surface", className, style, ...props }: ScreenFlashProps) {
  const { t, reduced } = useMoment({ rest: 0 });
  const o = flashOpacity(t, at ?? 0, { width, peak });
  if (reduced || o <= 0.01) return null;
  return <div data-slot="screen-flash" aria-hidden="true" data-tone={tone} className={cn("gz-flash", className)} style={{ opacity: o, ...style }} {...props} />;
}
`;export{e as default};