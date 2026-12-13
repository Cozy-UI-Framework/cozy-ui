var e=`// The cut-in of a game moment (.gz-cutin in components.css, drawn in 2D by src/components/ui/cut-in.tsx): a banner
// band tilted across the view, with a wall under it, streaks in it, a portrait slot, the badges and a big title. It
// slides in from one side, holds, and slides out, as cutInState (moment-state.ts) says from its clock. One painted
// band and its pieces on a moment layer; used alone it stands its own layer in front of the camera.
import * as React from "react";
import * as THREE from "three";
import { cssColorText } from "../css";
import { cutInPlaneHeight, paintCutInBand } from "../cut-in-paint";
import { CUT_IN_BAND, CUT_IN_BORDER, CUT_IN_CONTENT, CUT_IN_DEFAULT, CUT_IN_SPEED_LINES, CUT_IN_TEXT, CUT_IN_TITLE_SHIFT_U, CUT_IN_TONE, cutInBandCentre, cutInSkewDeg, cutInTextLeft, type CutInSide, type CutInTone } from "../cut-in-state";
import { cutInState } from "../moment-state";
import type { GoozzSpatialMaterial } from "../material";
import { useInSpatialMomentLayer, useSpatialMoment, useSpatialMomentFrame, SpatialMomentLayer } from "../moment";
import { SpatialPaint } from "../paint-plane";
import { useSpatialNote } from "../input";
import { SPATIAL_PLANE_GAP } from "../surface";
import { useSpatialMeasure } from "../text";
import { speedLinesStreak, speedLinesTime, SPEED_LINES_DEFAULT } from "../speed-lines-state";
import { useGoozzSpatialTheme } from "../theme";
import { BADGE } from "../badge-state";
import { SpatialDisplayText } from "./spatial-display-text";

export type SpatialCutInProps = {
  /** The big lettering, a short title such as "PETAL BURST!". It does not wrap. */
  title: string;
  /** A row of SpatialBadge above the title. */
  badges?: React.ReactNode;
  /** The portrait, drawn in the 19u slot at the end of the band. */
  portrait?: React.ReactNode;
  /** Colour of the band. Default primary. */
  tone?: CutInTone;
  /** The edge the band slides in from. Default left. */
  side?: CutInSide;
  /** Centre of the band, in % from the top of the view. Default 76. */
  y?: number;
  /** Clock time in seconds at which the cut-in starts. Default 0. */
  at?: number;
  /** Seconds from \`at\` until the cut-in starts to leave. Default 1.05. */
  hold?: number;
  /** Seconds the band takes to slide in. Default 0.22. */
  slideIn?: number;
  /** Seconds the band takes to slide out. Default 0.25. */
  slideOut?: number;
  /** Multiplies the size unit u (the heights and the text; the band's width is the view's). Default 1. */
  scale?: number;
  /** Override surface material ("plastic" | "glass"). Inherits data-material / SpatialProvider by default. */
  material?: GoozzSpatialMaterial;
  /** The name of the piece in the scene. */
  id?: string;
};

type Motion = ReturnType<typeof cutInState>;

/** .gz-badge line-height 1.4 (its text sits on that line). */
const BADGE_LINE = 1.4;

function CutInPiece({ s, t, at, side = "left", tone = "primary", y = CUT_IN_DEFAULT.y, title, badges, portrait, scale = 1, material, id }: Omit<SpatialCutInProps, "at" | "hold" | "slideIn" | "slideOut"> & { s: Motion; t: number; at: number }) {
  const frame = useSpatialMomentFrame();
  const { read, tokens, px } = useGoozzSpatialTheme(material);
  const measure = useSpatialMeasure();
  useSpatialNote(id ?? "cut-in", "status", title);
  const u = frame.u * scale;
  const unit = frame.unit;
  const sign = side === "left" ? 1 : -1;

  const fill = cssColorText(CUT_IN_TONE[tone].bg, read);
  const wallColour = cssColorText(CUT_IN_TONE[tone].wall, read);
  const outline = cssColorText(CUT_IN_BORDER, read);
  const streakColour = cssColorText(CUT_IN_SPEED_LINES, read);
  if (!fill || !wallColour || !outline || !streakColour) throw new Error("Goozz Spatial: a cut-in colour cannot be read");

  const streaks = React.useMemo(() => speedLinesStreak(SPEED_LINES_DEFAULT.streak, speedLinesTime(t, at)), [t, at]);
  const bandWidth = CUT_IN_BAND.width * frame.u;
  const bandHeight = CUT_IN_BAND.height * u;
  const border = CUT_IN_BAND.borderU * u;
  const wall = CUT_IN_BAND.wallU * u;
  const skewTan = Math.tan(THREE.MathUtils.degToRad(cutInSkewDeg(side)));
  const band = { width: bandWidth, height: bandHeight, border, wall, skewTan };
  const planeHeight = cutInPlaneHeight(band);
  const paint = React.useCallback(
    (ctx: CanvasRenderingContext2D, k: number) => paintCutInBand(ctx, k, { ...band, fill, outline, wallColour, streakColour, streaks }),
    [bandWidth, bandHeight, border, wall, skewTan, fill, outline, wallColour, streakColour, streaks],
  );

  // The title and the badges: the text column, from the view's edge, centred on the band.
  const hasPortrait = portrait !== undefined && portrait !== null && portrait !== false;
  const titleSize = CUT_IN_TEXT.titleU * u;
  const titleBox = measure(title, { size: titleSize, weight: 900, lineHeight: 0.95 });
  // A badge keeps its own font (--gz-font-size-sm); the group scales it to the 2D row (2.6u of font), so its row is
  // its line of text and its padding at that scale.
  const badgeScale = (CUT_IN_TEXT.badgesU * u) / tokens.font.sizeSm;
  const badgeRow = badges ? badgeScale * (tokens.font.sizeSm * BADGE_LINE + 2 * BADGE.padY) : 0;
  const gap = badges ? CUT_IN_TEXT.gap * u : 0;
  const column = badgeRow + gap + titleBox.height;
  const left = cutInTextLeft(hasPortrait) * u;
  const titleX = (side === "left" ? -frame.width / 2 + left + titleBox.width / 2 : frame.width / 2 - left - titleBox.width / 2);
  const titleCentreY = column / 2 - badgeRow - gap - titleBox.height / 2;
  const badgesY = column / 2 - badgeRow / 2;
  const shiftX = s.titleShift * CUT_IN_TITLE_SHIFT_U * u * sign;
  const offsetX = s.offset * 100 * frame.u;
  const centreY = cutInBandCentre(y, frame.height);
  const portraitX = side === "left" ? -frame.width / 2 + (CUT_IN_CONTENT.pad + CUT_IN_CONTENT.portrait / 2) * u : frame.width / 2 - (CUT_IN_CONTENT.pad + CUT_IN_CONTENT.portrait / 2) * u;

  return (
    <group position={[offsetX * unit, centreY * unit, 0]}>
      <group position={[0, (-wall / 2) * unit, 0]}>
        <SpatialPaint size={{ width: bandWidth, height: planeHeight }} unit={unit} paint={paint} />
      </group>
      {portrait && (
        <group position={[portraitX * unit, 0, SPATIAL_PLANE_GAP * 2]} rotation={[0, 0, -THREE.MathUtils.degToRad(s.portraitTilt)]}>
          {portrait}
        </group>
      )}
      {badges && (
        <group position={[titleX * unit, badgesY * unit, SPATIAL_PLANE_GAP * 2]} scale={badgeScale * (unit / px(1))}>
          {badges}
        </group>
      )}
      <SpatialDisplayText fontSize={titleSize} material={material} position={[(titleX + shiftX) * unit, titleCentreY * unit, SPATIAL_PLANE_GAP * 2]}>
        {title}
      </SpatialDisplayText>
    </group>
  );
}

function SpatialCutIn({ title, badges, portrait, tone = "primary", side = "left", y = CUT_IN_DEFAULT.y, at = 0, hold = CUT_IN_DEFAULT.hold, slideIn = CUT_IN_DEFAULT.slideIn, slideOut = CUT_IN_DEFAULT.slideOut, scale = 1, material, id }: SpatialCutInProps) {
  const moment = useSpatialMoment({ at, rest: slideIn + (hold - slideIn) / 2 });
  const s = cutInState(moment.t, { at, hold, slideIn, slideOut }, side);
  const inLayer = useInSpatialMomentLayer();
  if (!s.visible) return null;
  const piece = <CutInPiece s={s} t={moment.t} at={at} title={title} badges={badges} portrait={portrait} tone={tone} side={side} y={y} scale={scale} material={material} id={id} />;
  return inLayer ? piece : <SpatialMomentLayer material={material}>{piece}</SpatialMomentLayer>;
}

export { SpatialCutIn };
`;export{e as default};