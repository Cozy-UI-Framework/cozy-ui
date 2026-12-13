var e=`// The combo counter of a game moment (.gz-combo in components.css, drawn in 2D by src/components/ui/combo-counter.tsx):
// a raised badge that pops each time the count rises, from 40% to full size in a third of a second. It is a
// SpatialBadge drawn at the font the combo rule gives it (1.1em of the root), its pop the counterScale of its clock.
// It draws nothing at 0 unless \`showZero\`. A world piece: position, box, rotation, scale.
import type { BadgeVariant } from "../badge-state";
import { counterScale } from "../moment-state";
import type { GoozzSpatialMaterial } from "../material";
import { useSpatialChangedAt, useSpatialMoment } from "../moment";
import { useSpatialNote } from "../input";
import type { SpatialBox } from "../surface";
import { useGoozzSpatialTheme } from "../theme";
import { comboFontScale, comboTone } from "../scoreboard-state";
import { SpatialBadge } from "./spatial-badge";

export type SpatialComboCounterProps = {
  /** The combo count. */
  count: number;
  /** Clock time in seconds the count last changed. Given, it is the picture's; not given, it is noticed live. */
  changedAt?: number;
  /** The word before the count. Default "COMBO". */
  label?: string;
  /** Badge colour: a variant, or a function of the count. Default: primary from 3 up, else secondary. */
  tone?: BadgeVariant | ((count: number) => BadgeVariant);
  /** Whether to show the badge at 0. Default false: it draws nothing at 0. */
  showZero?: boolean;
  /** Announce each change to screen readers as a polite live region. Live use only. Default false. */
  live?: boolean;
  box?: SpatialBox;
  lift?: number;
  position?: [number, number, number];
  rotation?: [number, number, number];
  /** Multiplies the badge (its size, about its centre). Default 1. */
  scale?: number;
  material?: GoozzSpatialMaterial;
  id?: string;
};

function SpatialComboCounter({ count, changedAt: changedAtProp, label = "COMBO", tone, showZero = false, live = false, box, lift, position, rotation, scale = 1, material, id }: SpatialComboCounterProps) {
  const moment = useSpatialMoment();
  const { t, frame, reduced } = moment;
  const { tokens } = useGoozzSpatialTheme(material);
  const changedAt = useSpatialChangedAt(count, { t, frame, given: changedAtProp, initial: 0 });
  const pop = reduced ? 1 : counterScale(t, changedAt);
  const text = \`\${label} ×\${count}\`;
  useSpatialNote(id ?? "combo-counter", live && !frame ? "status" : "text", text);
  if (count <= 0 && !showZero) return null;
  const variant: BadgeVariant = typeof tone === "function" ? tone(count) : (tone ?? comboTone(count));
  const fontScale = comboFontScale(tokens.font.sizeMd, tokens.font.sizeSm);
  return <SpatialBadge label={text} variant={variant} box={box} lift={lift} position={position} rotation={rotation} scale={scale * fontScale * pop} material={material} />;
}

export { SpatialComboCounter };
`;export{e as default};