// The Goozz Spatial pages, collected from the entry files next to this folder: one file per component
// (../spatial-<slug>.ts), and nothing registers a component by hand. The same files feed scripts/spatial-collect.mjs,
// which keeps the package index, the registry and the READMEs in step with them.
import { SPATIAL_SECTION_ORDER, type SpatialSection } from "./sections";
import type { ComponentDoc } from "../../content";

/** What a Spatial entry states beyond any component page: where it stands in the sidebar, its line in the registry and its card on the Spatial overview page. */
export type SpatialDoc = ComponentDoc & {
  section: SpatialSection;
  /** Where the page stands inside its section, among the pages of that section. */
  order: number;
  /** One line for the shadcn registry and the search results. */
  short: string;
  card: { what: string; props: string };
};

// Every component page, read at once: a page is plain data.
const entryModules = import.meta.glob<{ doc: SpatialDoc }>("../spatial-*.ts", { eager: true });

/** Where a page stands in the sidebar: its section's place in the reading order, then its order in that section. */
const place = (doc: SpatialDoc) => {
  const section = SPATIAL_SECTION_ORDER.indexOf(doc.section);
  if (section < 0 || typeof doc.order !== "number") {
    throw new Error(`spatial entry ${doc.slug}: it needs a section from SPATIAL_SECTION_ORDER and an order (pnpm spatial:check names what is missing)`);
  }
  return section * 1000 + doc.order;
};

/** Every Spatial component page in sidebar order. The foundation each is installed with is attached by content.ts. */
export const SPATIAL_DOCS: SpatialDoc[] = Object.values(entryModules)
  .map(({ doc }) => {
    place(doc);
    return doc;
  })
  .sort((a, b) => place(a) - place(b) || a.slug.localeCompare(b.slug));

/** Sidebar sections and index sections, as [title, slugs]. */
export const SPATIAL_SECTIONS: [string, string[]][] = SPATIAL_SECTION_ORDER
  .map((title) => [title, SPATIAL_DOCS.filter((doc) => doc.section === title).map((doc) => doc.slug)] as [string, string[]])
  .filter(([, slugs]) => slugs.length > 0);
export const SPATIAL_COMPONENTS = SPATIAL_SECTIONS.flatMap(([, slugs]) => slugs);
