// The typeface choices of the header's font menu. Dependency-free (the tests read it).
// "auto" follows the material (Goozz Sans on Plastic and Liquid Glass, Goozz Paper on Paper) and puts no attribute on
// <html>; the others set data-font, which the kit's tokens.css reads (any element, like data-material).
export type FontChoice = { id: "auto" | "sans" | "paper"; name: string; tagline: string; family: string };

export const FONT_CHOICES: FontChoice[] = [
  { id: "auto", name: "Auto", tagline: "Follows the material: Goozz Sans, and Goozz Paper on Paper.", family: "var(--gz-font-family)" },
  { id: "sans", name: "Goozz Sans", tagline: "The soft, round UI sans, on every material.", family: "\"Goozz Sans Text\", sans-serif" },
  { id: "paper", name: "Goozz Paper", tagline: "The hand-drawn rounded face, on every material.", family: "\"Goozz Paper\", sans-serif" },
];

export const DEFAULT_FONT = "auto";
/** The data-font values the page may carry (auto is the absence of the attribute). */
export const FONT_ATTRS = FONT_CHOICES.filter((f) => f.id !== DEFAULT_FONT).map((f) => f.id);
export const isFontChoice = (v: string | null | undefined): v is FontChoice["id"] => FONT_CHOICES.some((f) => f.id === v);
export const resolveFont = (v: string | null | undefined): FontChoice => FONT_CHOICES.find((f) => f.id === v) ?? FONT_CHOICES[0];
/** The data-font value to put on <html>, or null for auto (the attribute is removed). */
export const fontAttrFor = (id: string): string | null => (id === DEFAULT_FONT || !isFontChoice(id) ? null : id);
