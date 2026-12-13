var e=`import * as React from "react";
import { cn } from "@/lib/utils";
import { cutInState } from "@/lib/moments";
import { momentStyle, useMoment, type MomentProps } from "@/components/ui/moment-core";
import { SpeedLines } from "@/components/ui/speed-lines";
import { DisplayText } from "@/components/ui/display-text";

export type CutInTone = "primary" | "secondary" | "success" | "info" | "reward" | "danger";

export type CutInProps = Omit<React.ComponentProps<"div">, "title"> &
  MomentProps & {
    /** The big lettering, a short title such as "PETAL BURST!". It does not wrap. */
    title: React.ReactNode;
    /** A row of \`<Badge />\` above the title. */
    badges?: React.ReactNode;
    /** Usually \`<CharacterPortrait framed size="100%" />\`. */
    portrait?: React.ReactNode;
    /** Colour of the band. Default \`primary\`. */
    tone?: CutInTone;
    /** The edge the band slides in from. Default \`left\`. */
    side?: "left" | "right";
    /** Centre of the band, in % from the top of the parent. Default 76. */
    y?: number;
    /** Clock time in seconds at which the cut-in starts. Default 0. */
    at?: number;
    /** Seconds from \`at\` until the cut-in starts to leave. Default 1.05. */
    hold?: number;
    /** Seconds the band takes to slide in. Default 0.22. */
    slideIn?: number;
    /** Seconds the band takes to slide out. Default 0.25. */
    slideOut?: number;
    /** Multiplies the size unit. Default 1. */
    scale?: number;
  };

/**
 * A diagonal manga-style banner: a tilted band with a wall under it, a portrait in a ring at one end, badges and a
 * big title. It slides in from one side, holds, and slides out. It fills the nearest positioned parent, which must be
 * \`position: relative\` (a GoozzFrame is). Inside a GoozzFrame it is a pure function of the frame time.
 */
export function CutIn({
  title,
  badges,
  portrait,
  tone = "primary",
  side = "left",
  y = 76,
  at = 0,
  hold = 1.05,
  slideIn = 0.22,
  slideOut = 0.25,
  scale,
  className,
  style,
  ...props
}: CutInProps) {
  const { t, frame } = useMoment({ at, rest: slideIn + (hold - slideIn) / 2 });
  const s = cutInState(t, { at, hold, slideIn, slideOut }, side);
  if (!s.visible) return null;
  return (
    <div
      data-slot="cut-in"
      data-tone={tone}
      data-side={side}
      role={frame ? undefined : "status"}
      aria-hidden={frame ? true : undefined}
      className={cn("gz-cutin", className)}
      style={momentStyle(scale, style)}
      {...props}
    >
      <div className="gz-cutin__band" style={{ top: \`\${y}%\`, translate: \`\${(s.offset * 100).toFixed(3)}cqw 0\` }}>
        <div className="gz-cutin__bg">
          <SpeedLines kind="streak" at={at} />
        </div>
        <div className="gz-cutin__content">
          {portrait && (
            <div className="gz-cutin__portrait" style={{ rotate: \`\${s.portraitTilt}deg\` }}>
              {portrait}
            </div>
          )}
          <div className="gz-cutin__text">
            {badges && <div className="gz-cutin__badges">{badges}</div>}
            <DisplayText
              className="gz-cutin__title"
              style={{ translate: \`calc(\${s.titleShift} * \${side === "left" ? 8 : -8} * var(--gz-moment-u)) 0\` }}
            >
              {title}
            </DisplayText>
          </div>
        </div>
      </div>
    </div>
  );
}
`;export{e as default};