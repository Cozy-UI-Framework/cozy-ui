// Builders for icon sources, so each group file reads as drawings. Dependency-free.
import type { IconCategory, IconSource, LinePath, TintPath } from "../types";
import { DRAWN_PHASE_3 } from "./tints";

type Extra = { aliases?: readonly string[]; provenance?: string };
const words = (tags: string) => tags.split(/\s+/).filter(Boolean);

/** A plain icon: line only, no tint, so it reads at 16 px (arrows, chevrons, math, menus). */
export const plain =
  (category: IconCategory) =>
  (name: string, tags: string, line: readonly LinePath[], extra: Extra = {}): IconSource => ({
    name,
    aliases: extra.aliases ?? [],
    tags: words(tags),
    category,
    style: "plain",
    line,
    tint: [],
    provenance: extra.provenance ?? DRAWN_PHASE_3,
  });

/** A cozy icon: a small story in the line and a tint layer under it. */
export const cozy =
  (category: IconCategory) =>
  (name: string, tags: string, line: readonly LinePath[], tint: readonly TintPath[], extra: Extra = {}): IconSource => ({
    name,
    aliases: extra.aliases ?? [],
    tags: words(tags),
    category,
    style: "cozy",
    line,
    tint,
    provenance: extra.provenance ?? DRAWN_PHASE_3,
  });
