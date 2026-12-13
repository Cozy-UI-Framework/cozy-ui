var e=`// The skill charge of a game moment (.gz-charge in components.css, drawn in 2D by src/components/ui/skill-charge.tsx):
// a full-panel special move. An iris opens over a radial wash, with speed lines; a portrait, the move's name and a
// power bar fill to 100% while the panel shakes harder as it nears full. The motion is chargeState and shakeOffset
// (moment-state.ts). One wash plane, the speed lines and the stage on a moment layer; used alone it stands its own.
import * as React from "react";
import * as THREE from "three";
import { chargeState, shakeOffset } from "../moment-state";
import type { GoozzSpatialMaterial } from "../material";
import { useInSpatialMomentLayer, useSpatialMoment, useSpatialMomentFrame, SpatialMomentLayer } from "../moment";
import { SpatialPaint } from "../paint-plane";
import { SPATIAL_PLANE_GAP } from "../surface";
import { useSpatialMeasure } from "../text";
import { useGoozzSpatialTheme } from "../theme";
import { CHARGE_BAR_PX, CHARGE_LAYOUT, CHARGE_LINE_TONE, CHARGE_WASH, chargeIrisRadius, chargeShakePx } from "../charge-state";
import { paintChargeWash } from "../charge-paint";
import { SpatialBadge } from "./spatial-badge";
import { SpatialDisplayText } from "./spatial-display-text";
import { SpatialProgress } from "./spatial-progress";
import { SpatialSpeedLines } from "./spatial-speed-lines";

export type SpatialSkillChargeProps = {
  /** One line, or several: the first line is the display text in primary, the rest in reward. */
  name: string | readonly string[];
  /** The portrait, drawn in the 24u slot above the name. */
  portrait?: React.ReactNode;
  /** Clock time in seconds the iris starts opening. Default 0. */
  at?: number;
  /** Clock time the power bar starts filling. Default \`at + 0.25\`. */
  from?: number;
  /** Clock time the power bar reaches 100%. */
  to: number;
  /** Clock time the panel starts closing (0.17 s iris-out). Default Infinity: hold at 100%. */
  until?: number;
  /** Clock time the name pops in. Default \`at + 0.3\`. */
  nameAt?: number;
  /** Label of the power bar. Default "POWER". */
  label?: string;
  /** Multiplies the size unit u. Default 1. */
  scale?: number;
  /** Override surface material ("plastic" | "glass"). Inherits data-material / SpatialProvider by default. */
  material?: GoozzSpatialMaterial;
  /** The name of the piece in the scene. */
  id?: string;
};

type Motion = ReturnType<typeof chargeState>;

function ChargePiece({ s, t, at, name, portrait, label = "POWER", scale = 1, reduced, material, id }: Omit<SpatialSkillChargeProps, "from" | "to" | "until" | "nameAt" | "at"> & { s: Motion; t: number; at: number; reduced: boolean }) {
  const frame = useSpatialMomentFrame();
  const { read, px, tokens } = useGoozzSpatialTheme(material);
  const measure = useSpatialMeasure();
  const u = frame.u * scale;
  const unit = frame.unit;
  const W = frame.width;
  const H = frame.height;
  const lines = typeof name === "string" ? [name] : [...name];

  // The wash: the rule's gradient, inside the iris, faded by the close.
  const iris = chargeIrisRadius(s.open, W, H);
  const alpha = 1 - s.close;
  const paint = React.useCallback(
    (ctx: CanvasRenderingContext2D, k: number) => paintChargeWash(ctx, k, W, H, CHARGE_WASH, read, iris, alpha),
    [W, H, read, iris, alpha],
  );

  // The stage, centred: the portrait, the name and the power row, a column of 2.5u gaps.
  const gap = CHARGE_LAYOUT.gapU * u;
  const lineSize = CHARGE_LAYOUT.lineU * u;
  const lineBoxes = lines.map((line) => measure(line, { size: lineSize, weight: 900, lineHeight: 0.95 }));
  const nameH = lineBoxes.reduce((sum, box) => sum + box.height, 0) + Math.max(0, lines.length - 1) * CHARGE_LAYOUT.nameGapU * u;
  const powerFont = CHARGE_LAYOUT.powerFontU * u;
  const badgeScale = powerFont / tokens.font.sizeSm;
  const powerH = Math.max(powerFont * 1.4, CHARGE_BAR_PX);
  const portraitH = portrait ? CHARGE_LAYOUT.portraitU * u : 0;
  const total = (portrait ? portraitH + gap : 0) + nameH + gap + powerH;
  let top = total / 2;
  const portraitY = top - portraitH / 2;
  if (portrait) top -= portraitH + gap;
  const nameY = top - nameH / 2;
  top -= nameH + gap;
  const powerY = top - powerH / 2;

  // The power row: the label badge, the bar, the percent badge, in 70u.
  const padX = tokens.space["3"] * badgeScale;
  const labelW = measure(label, { size: powerFont, weight: 400, lineHeight: 1.4 }).width + 2 * padX;
  const percentText = \`\${s.percent}%\`;
  const percentW = Math.max(measure(percentText, { size: powerFont, weight: 400, lineHeight: 1.4 }).width + 2 * padX, CHARGE_LAYOUT.percentMinEm * powerFont);
  const rowW = CHARGE_LAYOUT.powerWidthU * u;
  const gapX = CHARGE_LAYOUT.powerGapU * u;
  const barW = Math.max(0, rowW - labelW - percentW - 2 * gapX);
  const rowLeft = -rowW / 2;
  const labelX = rowLeft + labelW / 2;
  const barX = rowLeft + labelW + gapX + barW / 2;
  const percentX = rowLeft + rowW - percentW / 2;

  const shake = reduced ? { x: 0, y: 0 } : shakeOffset(t, s.shake);
  const shakePx = chargeShakePx(shake, u);
  const badgeGroupScale = badgeScale * (unit / px(1));
  let lineTop = nameY + nameH / 2;

  return (
    <group name={id}>
      <SpatialPaint size={{ width: W, height: H }} unit={unit} paint={paint} />
      <SpatialSpeedLines kind="radial" at={at} />
      <group position={[shakePx.x * unit, shakePx.y * unit, 0]}>
        {portrait && (
          <group position={[0, portraitY * unit, SPATIAL_PLANE_GAP * 2]} scale={s.portraitScale}>
            {portrait}
          </group>
        )}
        <group position={[0, nameY * unit, SPATIAL_PLANE_GAP * 2]} scale={s.nameScale} rotation={[0, 0, THREE.MathUtils.degToRad(CHARGE_LAYOUT.nameTiltDeg)]}>
          {lines.map((line, i) => {
            const box = lineBoxes[i];
            const cy = lineTop - box.height / 2;
            lineTop -= box.height + CHARGE_LAYOUT.nameGapU * u;
            return (
              <SpatialDisplayText key={i} fontSize={lineSize} tone={i === 0 ? CHARGE_LINE_TONE.first : CHARGE_LINE_TONE.rest} position={[0, (cy - nameY) * unit, 0]}>
                {line}
              </SpatialDisplayText>
            );
          })}
        </group>
        <group position={[0, powerY * unit, SPATIAL_PLANE_GAP * 2]}>
          <group position={[labelX * unit, 0, 0]} scale={badgeGroupScale}>
            <SpatialBadge label={label} variant="secondary" />
          </group>
          <group position={[barX * unit, 0, 0]}>
            <SpatialProgress label={label} value={s.percent} max={100} tone="reward" width={barW * unit} />
          </group>
          <group position={[percentX * unit, 0, 0]} scale={badgeGroupScale}>
            <SpatialBadge label={percentText} variant={s.ready ? "success" : "outline"} />
          </group>
        </group>
      </group>
    </group>
  );
}

function SpatialSkillCharge({ name, portrait, at = 0, from = at + 0.25, to, until = Infinity, nameAt = at + 0.3, label = "POWER", scale = 1, material, id }: SpatialSkillChargeProps) {
  const rest = Math.max(0.1, Math.min(to + 0.5, until - 0.05) - at);
  const moment = useSpatialMoment({ at, rest });
  const s = chargeState(moment.t, { at, from, to, until, nameAt });
  const inLayer = useInSpatialMomentLayer();
  if (!s.visible) return null;
  const piece = <ChargePiece s={s} t={moment.t} at={at} name={name} portrait={portrait} label={label} scale={scale} reduced={moment.reduced} material={material} id={id} />;
  return inLayer ? piece : <SpatialMomentLayer material={material}>{piece}</SpatialMomentLayer>;
}

export { SpatialSkillCharge };
`;export{e as default};