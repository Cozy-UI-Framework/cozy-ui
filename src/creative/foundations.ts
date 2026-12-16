import tokens from "../tokens/tokens.json" with { type: "json" };
export const formats = {
  social: [1200, 630],
  square: [1080, 1080],
  story: [1080, 1920],
  wide: [1280, 720],
  capsule: [616, 353],
  cinema: [3840, 2160],
} as const;
export type Format = keyof typeof formats;
export const palettes = tokens.palettes;
export type Palette = keyof typeof palettes;
export const surfaces = {
  plastic: {
    depth: 0.013,
    bevel: 0.009,
    roughness: 0.34,
    grain: 0,
    opacity: 1,
    shadow: 0.24,
  },
  paper: {
    depth: 0.006,
    bevel: 0.002,
    roughness: 0.98,
    grain: 0.095,
    opacity: 1,
    shadow: 0.16,
  },
  glass: {
    depth: 0.008,
    bevel: 0.006,
    roughness: 0.13,
    grain: 0,
    opacity: 0.78,
    shadow: 0.12,
  },
} as const;
export type Finish = keyof typeof surfaces;
/** Relative distances use the shorter artboard edge. Time uses seconds, volume is linear. */
export function foundation(
  palette: Palette = "village",
  material: Finish = "plastic",
  low = false,
) {
  const face = surfaces[material];
  return {
    colors: palettes[palette].colors,
    ...face,
    opacity: low ? 1 : face.opacity,
    grain: low ? 0 : face.grain,
    safe: 0.065,
    heading: 0.084,
    body: 0.038,
    lineLength: 42,
    light: [-0.4, -0.8, 1] as const,
    spring: 0.32,
    damping: 6,
    particles: low ? 12 : 48,
    volume: 0.32,
  };
}
export function dimensions(format: Format, bleed = 0) {
  if (!Number.isInteger(bleed) || bleed < 0 || bleed > 128)
    throw RangeError("Bleed must be 0–128 whole pixels");
  const [width, height] = formats[format];
  return {
    width,
    height,
    short: Math.min(width, height),
    outerWidth: width + 2 * bleed,
    outerHeight: height + 2 * bleed,
  };
}
