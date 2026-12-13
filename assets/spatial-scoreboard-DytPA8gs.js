var e=`// The scoreboard of a game moment (.gz-scoreboard in components.css, drawn in 2D by src/components/ui/scoreboard.tsx):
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
  /** How far the card stands off the face it is on, in design px, when \`box\` places it. */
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
  useSpatialNote(id ?? "scoreboard", live && !frame ? "status" : "text", \`\${home.name} \${home.score}, \${away.name} \${away.score}\`);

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
`;export{e as default};