var e=`// The rule words and layout of the skill charge (.gz-charge* in components.css 432-442, drawn in 2D by
// src/components/ui/skill-charge.tsx). Lengths are in u: one hundredth of the moment's width (--gz-moment-u). The
// clock arithmetic (chargeState, shakeOffset) is in moment-state.ts. Dependency-free: the tests run without node_modules.

/** .gz-charge__bg: the radial wash, reward at the centre, primary at the rim. */
export const CHARGE_WASH =
  "radial-gradient(circle at 50% 48%, color-mix(in srgb, var(--gz-reward) 45%, white) 0%, var(--gz-reward) 38%, var(--gz-primary) 100%)";

/** .gz-charge__stage gap 2.5u; the portrait 24u square; the name's lines 7.5u, 0.3u apart; the power row 70u wide, 2.4u of font, 2u apart. */
export const CHARGE_LAYOUT = {
  gapU: 2.5,
  portraitU: 24,
  lineU: 7.5,
  nameGapU: 0.3,
  powerWidthU: 70,
  powerFontU: 2.4,
  powerGapU: 2,
  /** .gz-charge__percent: min-width 3.4em of the badge's font. */
  percentMinEm: 3.4,
  /** The shake is drawn at 1.2 u of the chargeState amount. */
  shakeU: 1.2,
  /** The name is rotated -4deg in CSS: a counter-clockwise tilt, +4deg in the scene's y-up turn. */
  nameTiltDeg: 4,
} as const;

/** The first line of the name is the primary tone, the others the reward tone (.gz-charge__line through DisplayText). */
export const CHARGE_LINE_TONE = { first: "primary", rest: "reward" } as const;

/** The iris: clip-path circle(open * 120% at 50% 50%). The percentage is of the box's diagonal over root 2. */
export const CHARGE_IRIS_SHARE = 1.2;

/** The radius of the iris in design px for a panel of \`width\` by \`height\`, at \`open\` (0 to 1). */
export function chargeIrisRadius(open: number, width: number, height: number): number {
  return open * CHARGE_IRIS_SHARE * (Math.sqrt(width * width + height * height) / Math.SQRT2);
}

/** The panel's shake offset in design px, from the shake amount: the 2D translate calc(x * 1.2 * u). */
export function chargeShakePx(shake: { x: number; y: number }, u: number): { x: number; y: number } {
  return { x: shake.x * CHARGE_LAYOUT.shakeU * u, y: shake.y * CHARGE_LAYOUT.shakeU * u };
}

/** .gz-progress height: the power bar is 22px whatever the size unit is (it is not scaled with u). */
export const CHARGE_BAR_PX = 22;
`;export{e as default};