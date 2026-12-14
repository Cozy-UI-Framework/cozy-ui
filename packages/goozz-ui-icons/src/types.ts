// What an icon source holds. Dependency-free.
import type { TintRole } from "./roles";

/** One filled shape of the tint layer: drawn under the line, in the colour of its role. */
export type TintPath = {
  role: TintRole;
  /** Drawn only when the icon renders at this many px or more (a detail that would blob at 16 px). */
  minSize?: number;
  /** The colour the icon was drawn with: the var() fallback when nothing sets the role. A #rrggbb hex. */
  natural: string;
  d: string;
};

export type IconCategory = "actions" | "arrows" | "status" | "files" | "people" | "commerce" | "media" | "world" | "goozz";

/**
 * A line path: path data, or path data with a `minSize`, a detail drawn only when the icon renders at that many px or
 * more (the coin's star, the sun's face), so small icons stay clean.
 */
export type LinePath = string | { readonly d: string; readonly minSize: number };

/** The path data of a line path. */
export const lineD = (line: LinePath) => (typeof line === "string" ? line : line.d);

/** One icon as drawn: centreline paths on the 24 grid, stroked at render time, and an optional tint layer under them. */
export type IconSource = {
  /** Lucide's kebab name where Lucide has the icon; a Goozz name for the extras. */
  name: string;
  /** Other names that resolve to this icon (Lucide's own aliases, for drop-in swaps). */
  aliases: readonly string[];
  tags: readonly string[];
  category: IconCategory;
  /**
   * "plain" icons (x, check, chevrons, arrows) stay untinted so they read at 16 px; "cozy" icons carry a small story
   * and a tint layer.
   */
  style: "plain" | "cozy";
  /** Centreline paths: stroked in currentColor, never filled. */
  line: readonly LinePath[];
  /** Filled paths under the line, each naming a colour role. Empty on plain icons. */
  tint: readonly TintPath[];
  /** Where the drawing came from (RB-004 step 7): who drew it, how, and when. */
  provenance: string;
};
