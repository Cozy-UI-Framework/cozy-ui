var e=`// The arithmetic of the kit's character portrait (.gz-portrait in components.css, glass.css; drawn in 2D by
// src/components/ui/character-portrait.tsx): the default side, the framed badge's padding, border and its wall. The
// portrait's own words (its border, background and float under glass) are in character-state.ts and are reused there.
// Held to the stylesheet by tests/spatial-character-portrait.test.mjs.

/** \`<CharacterPortrait size>\` default: 96px. The art is the 2D svg's own 200 by 200 view. */
export const PORTRAIT_SIDE = 96;
/** \`.gz-portrait--framed\`: padding 6% of the side, a border of --gz-border-thick times 1.5, a round face in --gz-surface. */
export const PORTRAIT_FRAMED = { padShare: 0.06, borderFactor: 1.5, radius: "50%", wall: "var(--gz-primary-wall)" } as const;

/** The side of the art inside a framed badge of \`side\` design px: what is left of the padding on both sides. */
export function portraitArtSide(side: number, framed: boolean): number {
  return framed ? side * (1 - 2 * PORTRAIT_FRAMED.padShare) : side;
}

/** The kit class the portrait's svg is drawn with: its own custom properties (\`--portrait-skin\` …) are set on it. */
export const PORTRAIT_KIT = "gz-portrait";

/**
 * The fill and stroke of each class of the portrait's svg, as \`.gz-portrait__*\` writes them in components.css. A
 * rasterised icon has no stylesheet, so SpatialIcon writes these into the svg (\`classes\`). Read back from the sheet by
 * tests/spatial-character-portrait.test.mjs, so a changed rule fails it.
 */
export const PORTRAIT_CLASSES: Record<string, string> = {
  "gz-portrait__skin": "fill: var(--portrait-skin); stroke: var(--gz-outline)",
  "gz-portrait__hair": "fill: var(--portrait-hair); stroke: var(--gz-outline)",
  "gz-portrait__topper": "fill: var(--portrait-topper); stroke: var(--gz-outline)",
  "gz-portrait__band": "fill: var(--portrait-band); stroke: var(--gz-outline)",
  "gz-portrait__leaf": "fill: var(--portrait-leaf); stroke: var(--gz-outline)",
  "gz-portrait__stem": "stroke: var(--gz-success-wall); fill: none",
  "gz-portrait__ink": "fill: var(--gz-outline); stroke: none",
  "gz-portrait__line": "fill: none; stroke: var(--gz-outline)",
  "gz-portrait__glint": "fill: white; stroke: none",
  "gz-portrait__mouth": "fill: var(--gz-primary-wall); stroke: var(--gz-outline)",
  "gz-portrait__cheek": "fill: var(--portrait-cheek); stroke: none",
  "gz-portrait__drop": "fill: color-mix(in oklab, var(--gz-info) 35%, white); stroke: var(--gz-outline)",
};

/** The custom properties a portrait's colours set on its element, as the 2D component sets them from its props. */
export function portraitVars(colours: { skin?: string; hair?: string; topperColor?: string }): Record<string, string> {
  const vars: Record<string, string> = {};
  if (colours.skin) vars["--portrait-skin"] = colours.skin;
  if (colours.hair) vars["--portrait-hair"] = colours.hair;
  if (colours.topperColor) vars["--portrait-topper"] = colours.topperColor;
  return vars;
}
`;export{e as default};