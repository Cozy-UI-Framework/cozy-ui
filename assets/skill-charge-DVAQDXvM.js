var e=`import * as React from "react";
import { cn } from "@/lib/utils";
import { chargeState, shakeOffset } from "@/lib/moments";
import { momentStyle, useMoment } from "@/components/ui/moment-core";
import { SpeedLines } from "@/components/ui/speed-lines";
import { DisplayText } from "@/components/ui/display-text";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";

export type SkillChargeProps = Omit<React.ComponentProps<"div">, "children"> & {
  /** One line, or several: the first line is the DisplayText "surface", the rest the "reward" tone. */
  name: string | readonly string[];
  /** Usually \`<CharacterPortrait framed size="100%" />\`. */
  portrait?: React.ReactNode;
  /** Clock time in seconds the iris starts opening. Default 0. */
  at?: number;
  /** Clock time the power bar starts filling. Default \`at + 0.25\`. */
  from?: number;
  /** Clock time the power bar reaches 100%. */
  to: number;
  /** Clock time the panel starts closing (0.17 s iris-out). Default \`Infinity\`: hold at 100%. */
  until?: number;
  /** Clock time the name pops in. Default \`at + 0.3\`. */
  nameAt?: number;
  /** Label of the power bar. Default "POWER". */
  label?: string;
  /** Multiplies the size unit. Default 1. */
  scale?: number;
};

/**
 * A full-panel special-move moment: an iris opens over a palette-coloured radial gradient with speed lines, a portrait,
 * the move's name and a power bar that fills to 100% while the panel shakes more as it nears full. It fills the nearest
 * positioned parent. Inside a GoozzFrame it is a pure function of the frame time; under reduced motion a live panel
 * shows the charged state with no shake.
 */
export function SkillCharge({
  name,
  portrait,
  at = 0,
  from = at + 0.25,
  to,
  until = Infinity,
  nameAt = at + 0.3,
  label = "POWER",
  scale,
  className,
  style,
  ...props
}: SkillChargeProps) {
  const lines = typeof name === "string" ? [name] : [...name];
  const rest = Math.max(0.1, Math.min(to + 0.5, until - 0.05) - at);
  const { t, reduced } = useMoment({ at, rest });
  const s = chargeState(t, { at, from, to, until, nameAt });
  if (!s.visible) return null;
  const shake = reduced ? { x: 0, y: 0 } : shakeOffset(t, s.shake);
  return (
    <div
      data-slot="skill-charge"
      role="group"
      aria-label={lines.join(" ")}
      className={cn("gz-charge", className)}
      style={momentStyle(scale, {
        clipPath: \`circle(\${s.open * 120}% at 50% 50%)\`,
        opacity: 1 - s.close,
        ...style,
      })}
      {...props}
    >
      <div className="gz-charge__bg" aria-hidden="true" />
      <SpeedLines kind="radial" at={at} />
      <div
        className="gz-charge__stage"
        style={{
          translate: \`calc(\${shake.x.toFixed(4)} * 1.2 * var(--gz-moment-u)) calc(\${shake.y.toFixed(4)} * 1.2 * var(--gz-moment-u))\`,
        }}
      >
        {portrait && (
          <div className="gz-charge__portrait" style={{ scale: s.portraitScale }}>
            {portrait}
          </div>
        )}
        <div className="gz-charge__name" style={{ scale: s.nameScale, rotate: "-4deg" }}>
          {lines.map((line, i) => (
            <DisplayText key={i} tone={i === 0 ? "primary" : "reward"} className="gz-charge__line">
              {line}
            </DisplayText>
          ))}
        </div>
        <div className="gz-charge__power">
          <Badge variant="secondary">{label}</Badge>
          <Progress value={s.percent} tone="reward" aria-label={label} />
          <Badge variant={s.ready ? "success" : "outline"} className="gz-charge__percent">
            {s.percent}%
          </Badge>
        </div>
      </div>
    </div>
  );
}
`;export{e as default};