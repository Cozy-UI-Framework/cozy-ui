// The docs' Paper motion choice and the painter options it maps to. Dependency-free (the tests load it without node_modules);
// the store that keeps the choice is in palette.ts.
export type PaperMotionChoice = "off" | "draw" | "pencil";
export const isPaperMotionChoice = (v: unknown): v is PaperMotionChoice => v === "off" || v === "draw" || v === "pencil";
/** The painter options for a choice: "off" draws at once, "draw" draws in without the pencil, "pencil" draws in with it. */
export function paperOptionsFor(choice: PaperMotionChoice): { motion: "none" | "draw" | "cartoon"; pencil: boolean } {
  return choice === "draw" ? { motion: "draw", pencil: false } : choice === "pencil" ? { motion: "cartoon", pencil: true } : { motion: "none", pencil: false };
}
