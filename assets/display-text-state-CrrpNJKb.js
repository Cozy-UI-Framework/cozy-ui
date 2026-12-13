var e=`// The rule words and arithmetic of the display text (.gz-display and its size and tone classes in components.css,
// 300-324, drawn in 2D by src/components/ui/display-text.tsx). Dependency-free: the tests run without node_modules.
// Lengths are design px (the root size is 16px, so 2.25rem is 36px). The rule's \`em\` lengths are written in px from
// the size, because the reader resolves no \`em\`: the stroke is max(3px, 0.075em) and the shadow 0 0.07em.
// Not carried: letter-spacing 0.01em, and paint-order beyond stroke-then-fill (SpatialText draws its stroke first).

export type DisplaySize = "md" | "lg" | "xl" | "hero";
export type DisplayTone = "surface" | "reward" | "primary" | "success" | "info";

/** font-weight: 900 and line-height: 0.95 of .gz-display. */
export const DISPLAY_WEIGHT = 900;
export const DISPLAY_LINE_HEIGHT = 0.95;

/** .gz-display--md, --lg, --xl: 2.25rem, 3.5rem and 5rem, at the 16px root. */
export const DISPLAY_SIZE_PX: Record<Exclude<DisplaySize, "hero">, number> = { md: 36, lg: 56, xl: 80 };

/**
 * .gz-display--hero is clamp(4rem, 12vw, 10rem). There is no viewport in 3D, so the 12vw is the share of the board the
 * piece sits on: min(10rem, max(4rem, width * 0.12)) of the nearest surface's width in design px. With no surface the
 * 10rem cap is used.
 */
export const DISPLAY_HERO = { floor: 64, cap: 160, share: 0.12 };

/** The face (--face) and the edge (--edge) of each tone: the words the rule's own declarations give. */
export const DISPLAY_TONE: Record<DisplayTone, { face: string; edge: string }> = {
  surface: { face: "light-dark(var(--gz-surface), var(--gz-text))", edge: "var(--gz-outline)" },
  reward: { face: "var(--gz-reward)", edge: "var(--gz-outline)" },
  primary: { face: "var(--gz-primary)", edge: "var(--gz-primary-wall)" },
  success: { face: "var(--gz-success-bright)", edge: "var(--gz-success-wall)" },
  info: { face: "var(--gz-accent)", edge: "var(--gz-outline)" },
};

const round3 = (x: number) => Math.round(x * 1000) / 1000;

/** The font size in design px for a size. \`width\` is the nearest surface's width (hero only); null is none. */
export function displaySize(size: DisplaySize = "lg", width: number | null = null): number {
  if (size !== "hero") return DISPLAY_SIZE_PX[size];
  const share = width === null ? DISPLAY_HERO.cap : Math.max(DISPLAY_HERO.floor, Math.min(DISPLAY_HERO.cap, width * DISPLAY_HERO.share));
  return round3(share);
}

/** The outline of the letters: -webkit-text-stroke-width max(3px, 0.075em) in px, in the tone's edge. */
export function displayStroke(size: number, edge: string): string {
  return \`\${round3(Math.max(3, 0.075 * size))}px \${edge}\`;
}

/** The wall under the letters: text-shadow 0 0.07em 0 var(--edge) in px, in the tone's edge. */
export function displayShadow(size: number, edge: string): string {
  return \`0 \${round3(0.07 * size)}px 0 \${edge}\`;
}
`;export{e as default};