# Character Portrait

A toy-style SVG face for a character: a big round head, cheeks and simple eyes, with four moods and five toppers (ears, sprout, beanie, cap). Optionally sit it in a round plastic badge. Use it for cut-ins, charge panels and result cards.

Docs: https://framework.solo.engineer/goozz-ui/docs/components/character-portrait/

Install: `npx shadcn@latest add goozz-ui/goozz-ui/character-portrait`

### Usage

```tsx
import { CharacterPortrait } from "@/components/ui/character-portrait"

<CharacterPortrait />

<CharacterPortrait mood="surprised" topper="beanie" size={120} framed label="Surprised hero" />

<CharacterPortrait mood="focus" topper="sprout" hair="var(--gz-reward-wall)" label="Hero with a sprout" />
```

### Props

| Prop | Type | Default | Description |
|---|---|---|---|
| mood | `"neutral" \| "focus" \| "happy" \| "surprised"` | `"neutral"` | The expression: calm, concentrating (brows and a sweat drop), smiling with eyes shut, or surprised. |
| topper | `"none" \| "ears" \| "sprout" \| "beanie" \| "cap"` | `"none"` | What sits on the head. None means a plain fringe of hair. |
| skin | `string` | `palette tint` | Skin colour, any CSS colour. Defaults to a tint of the palette's secondary colour. |
| hair | `string` | `outline tint` | Hair colour, any CSS colour. |
| topperColor | `string` | `var(--gz-primary)` | Colour of the beanie, cap, the inside of the ears and the pompom band. |
| framed | `boolean` | `false` | Sit the face in a round plastic badge. |
| size | `number \| string` | `96` | Width and height. A number is pixels; a string is used as is, for example "12cqw". |
| label | `string` | – | Accessible name. Without it the portrait is decorative and hidden from assistive tech. |
| className / style | `string / CSSProperties` | – | Added to the wrapper. Any other div attribute is passed through. |

Static art: no clock, so it needs no `at`.

Pass `label` when the face carries meaning (for example the speaker of a cut-in); otherwise it is hidden from assistive tech.

Colours default to the palette; the face checks out in all five palettes, including Lantern.

Characters are recipes: make your own from `topper`, `skin`, `hair` and `topperColor`.

### Example

```tsx
import { Badge } from "@/components/ui/badge";
import { CharacterPortrait, type PortraitMood } from "@/components/ui/character-portrait";

const moods: PortraitMood[] = ["neutral", "focus", "happy", "surprised"];

export default function CharacterPortraitDemo() {
  return (
    <div className="flex flex-wrap gap-4">
      {moods.map((mood) => (
        <div key={mood} className="flex flex-col items-center gap-2">
          <CharacterPortrait mood={mood} size={88} framed label={`A face that looks ${mood}`} />
          <Badge variant="outline">{mood}</Badge>
        </div>
      ))}
    </div>
  );
}
```

### Source (components/ui/character-portrait.tsx)

```tsx
import * as React from "react";
import { cn } from "@/lib/utils";

export type PortraitMood = "neutral" | "focus" | "happy" | "surprised";
export type PortraitTopper = "none" | "ears" | "sprout" | "beanie" | "cap";

export type CharacterPortraitProps = Omit<React.ComponentProps<"div">, "children"> & {
  /** Expression of the face. Default `neutral`. */
  mood?: PortraitMood;
  /** Something worn or grown on the head. Default `none`. */
  topper?: PortraitTopper;
  /** Skin colour, any CSS colour. Default: a tint of the palette's secondary colour. */
  skin?: string;
  /** Hair colour, any CSS colour. Default: a dark tint of the outline colour. */
  hair?: string;
  /** Colour of the beanie, cap, ears' inner and the pompom band. Default: the primary colour. */
  topperColor?: string;
  /** Sit the face in a round plastic badge. Default `false`. */
  framed?: boolean;
  /** Width and height. A number is pixels; a string is used as is, e.g. `"12cqw"`. Default 96. */
  size?: number | string;
  /** Accessible name. Without it the portrait is decorative and hidden from assistive tech. */
  label?: string;
};

/**
 * A toy-style SVG face with a big round head, cheeks and simple eyes. Four moods and five toppers. It is static art,
 * so it has no clock. Colours come from the palette unless you pass skin, hair or topperColor.
 */
export function CharacterPortrait({
  mood = "neutral",
  topper = "none",
  skin,
  hair,
  topperColor,
  framed = false,
  size = 96,
  label,
  className,
  style,
  ...props
}: CharacterPortraitProps) {
  const vars: Record<string, string> = {};
  if (skin) vars["--portrait-skin"] = skin;
  if (hair) vars["--portrait-hair"] = hair;
  if (topperColor) vars["--portrait-topper"] = topperColor;
  const dim = typeof size === "number" ? `${size}px` : size;

  return (
    <div
      data-slot="character-portrait"
      data-mood={mood}
      data-topper={topper}
      data-framed={framed ? "" : undefined}
      className={cn("gz-portrait", framed && "gz-portrait--framed", className)}
      style={{ width: dim, height: dim, ...vars, ...style } as React.CSSProperties}
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      {...props}
    >
      <svg viewBox="0 0 200 200" width="100%" height="100%" aria-hidden="true" focusable="false">
        {topper === "ears" && (
          <>
            <path d="M40 70 L52 10 L92 46 Z" className="gz-portrait__hair" strokeWidth={6} />
            <path d="M160 70 L148 10 L108 46 Z" className="gz-portrait__hair" strokeWidth={6} />
            <path d="M54 60 L58 28 L78 46 Z" className="gz-portrait__topper" style={{ stroke: "none" }} />
            <path d="M146 60 L142 28 L122 46 Z" className="gz-portrait__topper" style={{ stroke: "none" }} />
          </>
        )}
        {topper === "sprout" && (
          <>
            <path d="M100 30 L100 6" className="gz-portrait__stem" strokeWidth={6} />
            <ellipse cx={118} cy={8} rx={18} ry={9} transform="rotate(-25 118 8)" className="gz-portrait__leaf" strokeWidth={4} />
            <ellipse cx={84} cy={10} rx={15} ry={8} transform="rotate(25 84 10)" className="gz-portrait__leaf" strokeWidth={4} />
          </>
        )}

        <circle cx={100} cy={110} r={82} className="gz-portrait__skin" strokeWidth={7} />

        {(topper === "none" || topper === "ears" || topper === "sprout") && (
          <path d="M22 100 C 30 40, 170 40, 178 100 C 150 70, 50 70, 22 100 Z" className="gz-portrait__hair" strokeWidth={6} />
        )}

        {topper === "beanie" && (
          <>
            <path d="M24 104 C 24 18, 176 18, 176 104 Z" className="gz-portrait__topper" strokeWidth={6} />
            <rect x={20} y={92} width={160} height={24} rx={10} className="gz-portrait__band" strokeWidth={6} />
            <circle cx={100} cy={20} r={14} className="gz-portrait__band" strokeWidth={5} />
          </>
        )}
        {topper === "cap" && (
          <>
            <path d="M30 100 C 34 26, 166 26, 170 100 Z" className="gz-portrait__topper" strokeWidth={6} />
            <path d="M92 100 C 120 84, 192 90, 196 108 C 160 116, 120 114, 92 108 Z" className="gz-portrait__band" strokeWidth={6} />
            <circle cx={100} cy={30} r={7} className="gz-portrait__band" strokeWidth={4} />
          </>
        )}

        {mood === "neutral" && (
          <>
            <ellipse cx={72} cy={122} rx={10} ry={11} className="gz-portrait__ink" />
            <ellipse cx={128} cy={122} rx={10} ry={11} className="gz-portrait__ink" />
            <circle cx={76} cy={118} r={4} className="gz-portrait__glint" />
            <circle cx={132} cy={118} r={4} className="gz-portrait__glint" />
            <path d="M88 156 Q100 166 112 156" className="gz-portrait__line" strokeWidth={6} />
          </>
        )}
        {mood === "focus" && (
          <>
            <path d="M52 92 L88 104" className="gz-portrait__line" strokeWidth={9} />
            <path d="M148 92 L112 104" className="gz-portrait__line" strokeWidth={9} />
            <ellipse cx={72} cy={122} rx={11} ry={10} className="gz-portrait__ink" />
            <ellipse cx={128} cy={122} rx={11} ry={10} className="gz-portrait__ink" />
            <circle cx={76} cy={118} r={4} className="gz-portrait__glint" />
            <circle cx={132} cy={118} r={4} className="gz-portrait__glint" />
            <path d="M86 160 Q100 152 114 160" className="gz-portrait__line" strokeWidth={6} />
            <path d="M166 96 q8 14 0 22 q-8 -8 0 -22 Z" className="gz-portrait__drop" strokeWidth={3} />
          </>
        )}
        {mood === "happy" && (
          <>
            <path d="M60 124 Q72 108 84 124" className="gz-portrait__line" strokeWidth={8} />
            <path d="M116 124 Q128 108 140 124" className="gz-portrait__line" strokeWidth={8} />
            <path d="M80 150 Q100 178 120 150 Z" className="gz-portrait__mouth" strokeWidth={5} />
          </>
        )}
        {mood === "surprised" && (
          <>
            <circle cx={72} cy={122} r={13} className="gz-portrait__ink" />
            <circle cx={128} cy={122} r={13} className="gz-portrait__ink" />
            <circle cx={77} cy={117} r={5} className="gz-portrait__glint" />
            <circle cx={133} cy={117} r={5} className="gz-portrait__glint" />
            <path d="M54 98 Q70 86 88 96" className="gz-portrait__line" strokeWidth={7} />
            <path d="M146 98 Q130 86 112 96" className="gz-portrait__line" strokeWidth={7} />
            <ellipse cx={100} cy={160} rx={10} ry={13} className="gz-portrait__mouth" />
          </>
        )}

        <ellipse cx={52} cy={146} rx={14} ry={8} className="gz-portrait__cheek" />
        <ellipse cx={148} cy={146} rx={14} ry={8} className="gz-portrait__cheek" />
      </svg>
    </div>
  );
}
```

npm: `import { CharacterPortrait } from "@0xtrou/goozz-ui"` (after `npm install @0xtrou/goozz-ui`, `import "@0xtrou/goozz-ui/fonts.css"` and `import "@0xtrou/goozz-ui/styles.css"`, or `"@0xtrou/goozz-ui/goozz.css"` on Tailwind CSS v4).

Types: `import type { PortraitMood, PortraitTopper } from "@0xtrou/goozz-ui"`
