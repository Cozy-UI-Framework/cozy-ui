// The natural colours of the tint layer: what each role shows when nothing sets it. Dependency-free.
import type { TintRole } from "../roles";
import type { TintPath } from "../types";

const tint = (role: TintRole, natural: string) => (d: string, minSize?: number): TintPath => (minSize ? { role, natural, d, minSize } : { role, natural, d });

/** Peach body (house wall, mail, user's head). */
export const peach = tint("primary", "#F6C9A8");
/** Deeper peach for a second primary part (a handle, a lid). */
export const clay = tint("primary", "#E7A97F");
/** Honey (bell, door, sun, coin). */
export const honey = tint("secondary", "#F4D98B");
/** Rose highlights (hearts, seals). */
export const rose = tint("accent", "#F4BFBF");
/** Sky (lens, cloud, water). */
export const sky = tint("soft", "#BFE3EE");
/** Sage (leaves, the trash bin). */
export const sage = tint("soft", "#C8DDB0");

/** Where the drawings came from (RB-004 step 7). */
export const DRAFTED_2026_12_14 =
  "Original Goozz drawing: path data written by hand in code with AI assistance (Claude), from the direction B drafts the founder approved on 2026-12-14. Not traced or copied from any icon set.";

/** Provenance of the icons drawn in phase 3, in the hand of the approved drafts. */
export const DRAWN_PHASE_3 =
  "Original Goozz drawing: path data written by hand in code with AI assistance (Claude) on 2026-12-14, in the hand of the approved direction B drafts. Not traced or copied from any icon set.";
