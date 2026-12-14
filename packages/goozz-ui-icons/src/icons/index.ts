// Every icon source, in gallery order (by group). Dependency-free: the generator, the lint and the kit's tests read it.
import type { IconCategory, IconSource } from "../types";
import * as actions from "./actions";
import * as arrows from "./arrows";
import * as commerce from "./commerce";
import * as files from "./files";
import * as goozz from "./goozz";
import * as media from "./media";
import * as people from "./people";
import * as status from "./status";
import * as world from "./world";

const isIcon = (value: unknown): value is IconSource =>
  typeof value === "object" && value !== null && "name" in value && "line" in value && "tint" in value;
const group = (module: Record<string, unknown>) => Object.values(module).filter(isIcon);

/** The groups in gallery order. */
export const CATEGORIES: readonly IconCategory[] = ["actions", "arrows", "status", "files", "people", "commerce", "media", "world", "goozz"];

const all = [actions, arrows, status, files, people, commerce, media, world, goozz].flatMap(group);

export const ICONS: readonly IconSource[] = CATEGORIES.flatMap((category) => all.filter((icon) => icon.category === category));

/** The icon a name or an alias resolves to. */
export const resolveIcon = (name: string): IconSource | undefined =>
  ICONS.find((icon) => icon.name === name) ?? ICONS.find((icon) => icon.aliases.includes(name));

/** "chevron-down" → "ChevronDown", "trash-2" → "Trash2": the export name, as Lucide names its components. */
export const pascalName = (name: string) =>
  name
    .split("-")
    .filter(Boolean)
    .map((part) => part[0].toUpperCase() + part.slice(1))
    .join("");
