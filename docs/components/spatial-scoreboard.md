# Spatial Scoreboard

3D scoreboard, the .gz-scoreboard of the kit: a raised card with two names in capitals (home in primary, away in info) and two scores between a separator, the scores at 1.5em of the root size. Each score swells when it changes, as bumpScale says from its change time. The card is a raised card face, and the texts sit on it at their measured places. A world piece: place it with position, or in a box of a surface.

Docs: https://framework.solo.engineer/goozz-ui/docs/components/spatial-scoreboard/

Install: `npx shadcn@latest add goozz-ui/goozz-ui/spatial-scoreboard`

### Usage

```tsx
import { Canvas } from "@react-three/fiber"
import { SpatialClock, SpatialProvider, SpatialScoreboard } from "@0xtrou/goozz-ui/spatial"

<SpatialProvider>
  <Canvas camera={{ position: [0, 0.3, 1.9], fov: 38 }}>
    <SpatialClock time={t}>
      <SpatialScoreboard home={{ name: "Rabbits", score: 1, changedAt: 1 }} away={{ name: "Foxes", score: 1, changedAt: 2.4 }} />
    </SpatialClock>
  </Canvas>
</SpatialProvider>
```

### Props

| Prop | Type | Default | Description |
|---|---|---|---|
| home / away | `{ name, score, changedAt?, tone? }` | – | The two sides: the name (shown in capitals), the score, the time the score last changed, and the name's tone (primary for home, info for away by default). |
| separator | `string` | `"–"` | Text between the two scores. |
| live | `boolean` | `false` | Announce each change to the mirror as a status. Live use only. |
| box / lift | `SpatialBox / number` | – | Where the card stands in the frame around it (design px), and how far it stands off the face under it. The card is as big as its content. |
| position / rotation / scale | `[number, number, number] / number` | `[0, 0, 0] / 1` | 3D transform in scene units (meters). |
| material | `"plastic" \| "glass"` | `inherits data-material` | Override surface material. |
| id | `string` | – | The name of the piece in the scene. |

Carried from `.gz-scoreboard`: the names in capitals at 1.1em and the scores at 1.5em of the root size, weight 900, the score block of at least 3.2em with 0.15em between its parts, the row's gap of --gz-space-3, the padding of --gz-space-2 by --gz-space-4, and the border of --gz-border-thick. The bump is bumpScale of each score's own change time.

The card is the kit's raised card face (`finish="card"`) with the rule's radius (--gz-radius-lg), not the scoreboard rule's own box-shadow stack: the stack's insets and drops are the card's. The face's gradient is the card's.

Not carried: the screen-reader line of the 2D (its sr-only text is the mirror's note instead). Names use the kit's accent inks, which keep 4.5:1 contrast on the face, where the 2D uses the colour itself.

### Example

```tsx
import * as React from "react";
import { SpatialClock, SpatialScoreboard, SpatialSlider } from "@/spatial";
import { GoozzConsole, SpatialDemoFrame } from "@/docs/spatial/demo-stage";

/** The slider counts hundredths of a second: 0 to 4 s. The home side scores at 1 s, the away side at 2.4 s. */
const HUNDREDTHS = 400;

export default function SpatialScoreboardDemo() {
  const [time, setTime] = React.useState(2.6);
  return (
    <SpatialDemoFrame
      status={`The scoreboard at ${time.toFixed(2)} s: the home side scored at 1.00 s, the away side at 2.40 s, and each score bumps as it changes.`}
      camera={{ position: [0.05, 0.3, 1.9], fov: 38 }}
      target={[0, 0.2, 0]}
      orbit={{ minDistance: 0.7, maxDistance: 4.8 }}
    >
      <GoozzConsole />
      <SpatialSlider id="demo-scoreboard-time" label="Time" value={Math.round(time * 100)} min={0} max={HUNDREDTHS} step={1} onValueChange={(value) => setTime(value / 100)} width={1} position={[0, 0.62, 0.02]} />
      <SpatialClock time={time}>
        <SpatialScoreboard
          home={{ name: "Rabbits", score: time >= 1 ? 1 : 0, changedAt: 1 }}
          away={{ name: "Foxes", score: time >= 2.4 ? 1 : 0, changedAt: 2.4 }}
          position={[0, 0.2, 0.02]}
        />
      </SpatialClock>
    </SpatialDemoFrame>
  );
}
```

### Source (spatial/components/spatial-scoreboard.tsx)

```tsx
// The scoreboard of a game moment (.gz-scoreboard in components.css, drawn in 2D by src/components/ui/scoreboard.tsx):
// a compact score card, two names and two scores, the scores bumping when they change. The card is a raised card
// face; its texts are SpatialText laid out inside it in design px, left to right, the scores centred in their block as
// the 2D block centres them. Each score's bump is bumpScale of its own changedAt. A world piece: position, box, rotation.
import { bumpScale } from "../moment-state";
import type { GoozzSpatialMaterial } from "../material";
import { useSpatialChangedAt, useSpatialMoment } from "../moment";
import { useSpatialNote } from "../input";
import { SpatialSurface, useSpatialPlacement, type SpatialBox } from "../surface";
import { SpatialText, useSpatialMeasure } from "../text";
import { useGoozzSpatialTheme } from "../theme";
import { SCOREBOARD, SCOREBOARD_TONE, scoreWidth } from "../scoreboard-state";

export type ScoreboardSide = {
  /** The team or player name. Shown in capitals. */
  name: string;
  /** The score. */
  score: number;
  /** Clock time in seconds the score last changed. Given, it is the picture's; not given, it is noticed live. */
  changedAt?: number;
  /** Colour of the name. Default: primary for home, info for away. */
  tone?: "primary" | "info" | "success" | "reward";
};

export type SpatialScoreboardProps = {
  home: ScoreboardSide;
  away: ScoreboardSide;
  /** Text between the two scores. Default "–". */
  separator?: string;
  /** Announce each change to screen readers as a polite live region. Live use only. Default false. */
  live?: boolean;
  /** Where the card stands in the frame around it, in design px. The card is as big as its content. */
  box?: SpatialBox;
  /** How far the card stands off the face it is on, in design px, when `box` places it. */
  lift?: number;
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
  material?: GoozzSpatialMaterial;
  id?: string;
};

function SpatialScoreboard({ home, away, separator = "–", live = false, box, lift = 0, position = [0, 0, 0], rotation, scale, material, id }: SpatialScoreboardProps) {
  const moment = useSpatialMoment();
  const { t, frame, reduced } = moment;
  const { tokens, px } = useGoozzSpatialTheme(material);
  const measure = useSpatialMeasure();
  const homeChangedAt = useSpatialChangedAt(home.score, { t, frame, given: home.changedAt });
  const awayChangedAt = useSpatialChangedAt(away.score, { t, frame, given: away.changedAt });
  const homeBump = reduced ? 1 : bumpScale(t, homeChangedAt);
  const awayBump = reduced ? 1 : bumpScale(t, awayChangedAt);
  useSpatialNote(id ?? "scoreboard", live && !frame ? "status" : "text", `${home.name} ${home.score}, ${away.name} ${away.score}`);

  // The sizes: names and scores in the rule's ems of the root size, on the body's line height.
  const root = tokens.font.sizeMd;
  const lineHeight = tokens.font.lineHeight;
  const nameSize = SCOREBOARD.nameEm * root;
  const scoreSize = SCOREBOARD.scoreEm * root;
  const nameStyle = { size: nameSize, weight: 900, lineHeight };
  const scoreStyle = { size: scoreSize, weight: 900, lineHeight };
  const homeName = home.name.toUpperCase();
  const awayName = away.name.toUpperCase();
  const homeNameW = measure(homeName, nameStyle).width;
  const awayNameW = measure(awayName, nameStyle).width;
  const homeScoreW = measure(String(home.score), scoreStyle).width;
  const awayScoreW = measure(String(away.score), scoreStyle).width;
  const sepW = measure(separator, scoreStyle).width;
  const gap = SCOREBOARD.scoreGapEm * scoreSize;
  const scoreRow = homeScoreW + sepW + awayScoreW + 2 * gap;
  const scoreBlockW = scoreWidth(scoreRow, scoreSize);
  const rowGap = tokens.space["3"];
  const rowH = Math.max(measure(homeName, nameStyle).height, measure(String(home.score), scoreStyle).height);
  const padX = tokens.space["4"];
  const padY = tokens.space["2"];
  const border = tokens.border.thick;
  const faceW = homeNameW + rowGap + scoreBlockW + rowGap + awayNameW + 2 * padX + 2 * border;
  const faceH = rowH + 2 * padY + 2 * border;

  const { at } = useSpatialPlacement(box, lift, position, px(1));
  const centreY = faceH / 2;
  const homeX = border + padX;
  const scoreLeft = homeX + homeNameW + rowGap;
  const rowLeft = scoreLeft + (scoreBlockW - scoreRow) / 2;
  const homeScoreX = rowLeft + homeScoreW / 2;
  const sepX = rowLeft + homeScoreW + gap + sepW / 2;
  const awayScoreX = rowLeft + homeScoreW + gap + sepW + gap + awayScoreW / 2;
  const awayX = scoreLeft + scoreBlockW + rowGap;

  return (
    <group position={at} rotation={rotation} scale={scale} name={id}>
      <SpatialSurface size={[faceW * px(1), faceH * px(1)]} tone="surface" finish="card" relief="raised" radius={tokens.radius.lg} material={material}>
        <SpatialText variant={nameStyle} tone={home.tone ?? SCOREBOARD_TONE.home} box={{ x: homeX, y: centreY }} align="left" material={material}>
          {homeName}
        </SpatialText>
        <SpatialText variant={scoreStyle} tone="auto" box={{ x: homeScoreX, y: centreY }} align="center" scale={homeBump} material={material}>
          {String(home.score)}
        </SpatialText>
        <SpatialText variant={scoreStyle} tone="auto" box={{ x: sepX, y: centreY }} align="center" material={material}>
          {separator}
        </SpatialText>
        <SpatialText variant={scoreStyle} tone="auto" box={{ x: awayScoreX, y: centreY }} align="center" scale={awayBump} material={material}>
          {String(away.score)}
        </SpatialText>
        <SpatialText variant={nameStyle} tone={away.tone ?? SCOREBOARD_TONE.away} box={{ x: awayX, y: centreY }} align="left" material={material}>
          {awayName}
        </SpatialText>
      </SpatialSurface>
    </group>
  );
}

export { SpatialScoreboard };
```

npm: `import { SpatialScoreboard } from "@0xtrou/goozz-ui/spatial"` (after `npm install @0xtrou/goozz-ui three @react-three/fiber @react-three/xr`, `import "@0xtrou/goozz-ui/fonts.css"` and `import "@0xtrou/goozz-ui/styles.css"`, or `"@0xtrou/goozz-ui/goozz.css"` on Tailwind CSS v4).

Types: `import type { ScoreboardSide } from "@0xtrou/goozz-ui/spatial"`
