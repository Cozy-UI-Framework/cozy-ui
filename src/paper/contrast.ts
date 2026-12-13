// Label safety for the Paper painter. Ported from prototypes/paper/paper-pencil.js (lines 371-382).
// Change from the prototype: the target is a parameter (the painter passes --cz-paper-cta-contrast).
import type { RGB } from "./types";
import { mix, PAPER, shade } from "./color";

export const relL = (c: RGB): number => {
  const f = (v: number): number => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; };
  return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]);
};
export const contrast = (a: RGB, b: RGB): number => {
  const x = relL(a), y = relL(b);
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
};
// The pencil leaves paper specks, so a pencilled face reads lighter than its token. For a CTA we solve the label zone
// against a target that keeps WCAG AA with margin (CTA_CONTRAST), moving only lightness toward the side away from the label.
export const CTA_CONTRAST = 6;
export function labelSafe(fill: RGB, label: RGB, target: number = CTA_CONTRAST): RGB {
  if (contrast(fill, label) >= target) return fill;
  const dark = relL(label) > relL(fill);
  let t = fill;
  for (let i = 1; i <= 40 && contrast(t, label) < target; i++) t = dark ? shade(fill, -i * 0.02) : mix(fill, [255, 255, 255], i * 0.02);
  return t;
}

/** The sheet the pencil draws on. Light palettes: the cream paper (specks are paper-white, the face is solved around them).
 *  Dark palettes: bare grain must not light up a dark face under pale text (the near-white specks measured ~2.7:1 against
 *  the Lantern text), so the sheet is the face colour pulled toward black and the specks stay dark. */
export const DARK_SHEET = 0.45;
export function sheetFor(fill: RGB, surface: RGB): RGB {
  return relL(surface) < 0.2 ? mix(fill, [0, 0, 0], DARK_SHEET) : PAPER;
}
