var e=`// The typeface a Goozz Spatial control paints with, by material: Goozz Sans on Plastic and Liquid Glass, Goozz Paper
// under Paper, as the 2D kit does (tokens.css: [data-material="paper"] and data-font). Dependency-free: the tests load it.
import type { SpatialTokens } from "./tokens";
import { SPATIAL_TOKEN_DEFAULTS } from "./tokens";

export type GoozzSpatialFont = "sans" | "paper";

/** The data-font value of an element ("sans" | "paper"), or null when it follows the material. */
export const spatialFontChoice = (attr: string | null | undefined): GoozzSpatialFont | null =>
  attr === "sans" || attr === "paper" ? attr : null;

/**
 * The tokens a control paints with. \`tokens\` are read from <html>, so they already hold its material and its data-font;
 * a control whose own material differs (a prop or a SpatialProvider) takes the face of that material, unless <html> has
 * a data-font choice, which wins over every material as it does in 2D.
 */
export function spatialTypeface(
  tokens: SpatialTokens,
  opts: { material: string; domMaterial: string; domFont?: GoozzSpatialFont | null },
): SpatialTokens {
  // <html>'s own tokens already hold its data-font choice and its material.
  if (opts.domFont || opts.material === opts.domMaterial) return tokens;
  const face: GoozzSpatialFont = opts.material === "paper" ? "paper" : "sans";
  const sans = SPATIAL_TOKEN_DEFAULTS.font;
  const family = face === "paper" ? tokens.font.familyPaper : sans.family;
  const familyDisplay = face === "paper" ? tokens.font.familyPaper : sans.familyDisplay;
  if (family === tokens.font.family && familyDisplay === tokens.font.familyDisplay) return tokens;
  return { ...tokens, font: { ...tokens.font, family, familyDisplay } };
}
`;export{e as default};