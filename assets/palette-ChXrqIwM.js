var e=`// The palette colours as plain values, for code that cannot read CSS custom properties: a canvas, a three.js
// material, an SVG built in JS, a video frame. Read from the same tokens.json the stylesheet is built from.
import tokens from "../tokens/tokens.json" with { type: "json" };

export type GoozzPaletteName = keyof typeof tokens.palettes;
export type GoozzColorRole = keyof (typeof tokens.palettes)["village"]["colors"];

export const GOOZZ_PALETTES = Object.keys(tokens.palettes) as GoozzPaletteName[];

/** Every colour role of a palette ("primary", "primary-wall", "outline", …) as a CSS colour string. */
export function goozzColors(palette: GoozzPaletteName = "village"): Record<GoozzColorRole, string> {
  const found = tokens.palettes[palette];
  if (!found) throw new Error(\`Unknown Goozz palette "\${palette}". Use one of: \${GOOZZ_PALETTES.join(", ")}\`);
  return found.colors as Record<GoozzColorRole, string>;
}

/** One colour role of a palette. */
export const goozzColor = (role: GoozzColorRole, palette: GoozzPaletteName = "village") => goozzColors(palette)[role];
`;export{e as default};