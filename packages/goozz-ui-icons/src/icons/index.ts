// Every icon source, in gallery order. Dependency-free: the generator, the lint and the kit's tests read it.
import { check, search, x } from "./actions";
import { chevronDown } from "./arrows";
import { chest, coin } from "./goozz";
import { heart, mail } from "./people";
import { bell } from "./status";
import type { IconSource } from "../types";
import { cloud, house, sun } from "./world";

export const ICONS: readonly IconSource[] = [x, check, chevronDown, search, house, heart, bell, mail, sun, cloud, coin, chest];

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
