var e=`// The rule words and layout of the cut-in (.gz-cutin* in components.css 374-397, drawn in 2D by
// src/components/ui/cut-in.tsx). Lengths are in u: one hundredth of the moment's width (--gz-moment-u, and 1cqw of
// the same box). Dependency-free: the tests run without node_modules. cutInState (the motion) is in moment-state.ts.

export type CutInTone = "primary" | "secondary" | "success" | "info" | "reward" | "danger";
export type CutInSide = "left" | "right";

/** The band's fill and its wall, by tone: \`.gz-cutin[data-tone=…] .gz-cutin__bg\` and \`.gz-cutin__band::after\`. */
export const CUT_IN_TONE: Record<CutInTone, { bg: string; wall: string }> = {
  primary: { bg: "var(--gz-primary)", wall: "var(--gz-primary-wall)" },
  secondary: { bg: "var(--gz-secondary)", wall: "var(--gz-secondary-wall)" },
  success: { bg: "var(--gz-success)", wall: "var(--gz-success-wall)" },
  info: { bg: "var(--gz-info)", wall: "var(--gz-outline)" },
  reward: { bg: "var(--gz-reward)", wall: "var(--gz-reward-wall)" },
  danger: { bg: "var(--gz-danger)", wall: "var(--gz-danger-wall)" },
};

/** The band's outline, top and bottom: \`border-block: calc(var(--gz-moment-u) * 1.1) solid var(--gz-outline)\`. */
export const CUT_IN_BORDER = "var(--gz-outline)";

/** The streaks over the band: \`.gz-cutin .gz-speed-lines\`. */
export const CUT_IN_SPEED_LINES = "color-mix(in srgb, var(--gz-surface-top) 35%, transparent)";

/** \`.gz-cutin__band\`: left -10cqw, 120cqw wide, 26u tall, centred on its \`top\`, skewed 6 degrees (-6 from the right). */
export const CUT_IN_BAND = { left: -10, width: 120, height: 26, borderU: 1.1, wallU: 1.4, skewDeg: 6 } as const;

/** \`.gz-cutin__content\`: padding-inline 10cqw + 4u, gap 3u, skewed back; the portrait is 19u and tilts by \`portraitTilt\`. */
export const CUT_IN_CONTENT = { inset: 10, pad: 4, gap: 3, portrait: 19 } as const;

/** \`.gz-cutin__text\` gap 1.2u; \`.gz-cutin__badges\` font-size 2.6u with gap 1u; \`.gz-cutin__title\` font-size 9u. */
export const CUT_IN_TEXT = { gap: 1.2, badgesU: 2.6, badgeGap: 1, titleU: 9 } as const;

/** The title's own shift from its side: calc(titleShift * ±8 * var(--gz-moment-u)). */
export const CUT_IN_TITLE_SHIFT_U = 8;

/** The 2D defaults: centre at 76% of the parent, hold 1.05 s, slide in 0.22 s, slide out 0.25 s. */
export const CUT_IN_DEFAULT = { y: 76, hold: 1.05, slideIn: 0.22, slideOut: 0.25 } as const;

/**
 * The band's skew angle in degrees, as the sheet writes it (skewY): -6 from the left, +6 from the right. The band is
 * painted under this skew in canvas px (y down), so the sign is the sheet's own.
 */
export function cutInSkewDeg(side: CutInSide): number {
  return side === "left" ? -CUT_IN_BAND.skewDeg : CUT_IN_BAND.skewDeg;
}

/** Where the title's text starts from the view's edge, in u: the padding, plus the portrait and its gap if there is one. */
export function cutInTextLeft(hasPortrait: boolean): number {
  return CUT_IN_CONTENT.pad + (hasPortrait ? CUT_IN_CONTENT.portrait + CUT_IN_CONTENT.gap : 0);
}

/** The band's centre from the view's centre, for its \`top\` given as a percentage of the view's height (y down in the sheet). */
export function cutInBandCentre(y: number, height: number): number {
  return ((50 - y) / 100) * height;
}
`;export{e as default};