# Skill charge

A full-panel special-move moment: an iris opens over a palette-coloured radial gradient with speed lines, a framed portrait, the move's name and a power bar that fills to 100%. The panel shakes more as the bar nears full. Use it for a special move, a super attack or a charged skill.

Docs: https://framework.solo.engineer/goozz-ui/docs/components/skill-charge/

Install: `npx shadcn@latest add goozz-ui/goozz-ui/skill-charge`

### Usage

```tsx
import { SkillCharge } from "@/components/ui/skill-charge"
import { CharacterPortrait } from "@/components/ui/character-portrait"

<div className="relative aspect-video overflow-hidden">
  <SkillCharge
    at={0.1}
    from={0.5}
    to={2.3}
    until={3.4}
    name={["SUN", "BLAZE!!"]}
    portrait={<CharacterPortrait framed size="100%" mood="focus" topper="ears" label="Hero with ears" />}
  />
</div>
```

### Props

| Prop | Type | Default | Description |
|---|---|---|---|
| name | `string \| readonly string[]` | – | One line, or several. The first line is the DisplayText primary tone, the rest the reward tone. |
| portrait | `ReactNode` | – | Usually a CharacterPortrait with framed and size="100%". |
| at | `number` | `0` | Clock time in seconds the iris starts opening. |
| from | `number` | `at + 0.25` | Clock time in seconds the power bar starts filling. |
| to | `number` | – | Clock time in seconds the power bar reaches 100%. |
| until | `number` | `Infinity` | Clock time in seconds the panel starts closing, over 0.17 s. Leave it out to hold at 100%. |
| nameAt | `number` | `at + 0.3` | Clock time in seconds the name pops in. |
| label | `string` | `"POWER"` | The label of the power bar. |
| scale | `number` | `1` | Multiplies the size. A phone-width stage fits at 1; use about 0.6 for a 1920 px wide video. |
| className / style | `string / CSSProperties` | – | Added to the root. Any other div attribute is passed through. |

`at` opens the iris, `from` to `to` fills the bar, `until` closes the panel; omit `until` to hold at 100%.

The panel shakes more as the bar nears full, as a pure function of the clock.

Colours come from `--gz-reward` and `--gz-primary`, so the panel follows the palette.

Under `prefers-reduced-motion` a live panel shows the charged state with no shake. A GoozzFrame ignores the setting so renders stay identical.

It fills the nearest positioned parent; give it a GoozzFrame or a `relative` box.

### Example

```tsx
import { CharacterPortrait } from "@/components/ui/character-portrait";
import { SkillCharge } from "@/components/ui/skill-charge";
import { ReplayStage } from "./moment-stage";

export default function SkillChargeDemo() {
  return (
    <ReplayStage>
      <SkillCharge
        at={0.1}
        from={0.5}
        to={2.3}
        until={3.4}
        name={["SUN", "BLAZE!!"]}
        portrait={<CharacterPortrait framed size="100%" mood="focus" topper="ears" label="Hero with ears" />}
      />
    </ReplayStage>
  );
}
```

### Source (components/ui/skill-charge.tsx)

```tsx
import * as React from "react";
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
  /** Usually `<CharacterPortrait framed size="100%" />`. */
  portrait?: React.ReactNode;
  /** Clock time in seconds the iris starts opening. Default 0. */
  at?: number;
  /** Clock time the power bar starts filling. Default `at + 0.25`. */
  from?: number;
  /** Clock time the power bar reaches 100%. */
  to: number;
  /** Clock time the panel starts closing (0.17 s iris-out). Default `Infinity`: hold at 100%. */
  until?: number;
  /** Clock time the name pops in. Default `at + 0.3`. */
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
        clipPath: `circle(${s.open * 120}% at 50% 50%)`,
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
          translate: `calc(${shake.x.toFixed(4)} * 1.2 * var(--gz-moment-u)) calc(${shake.y.toFixed(4)} * 1.2 * var(--gz-moment-u))`,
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
```

npm: `import { SkillCharge } from "@0xtrou/goozz-ui"` (after `npm install @0xtrou/goozz-ui`, `import "@0xtrou/goozz-ui/fonts.css"` and `import "@0xtrou/goozz-ui/styles.css"`, or `"@0xtrou/goozz-ui/goozz.css"` on Tailwind CSS v4).
