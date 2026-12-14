// The ONLY file of the store that reads the docs site's data (content.ts, fonts.ts, the agent prompt, the icon count). To
// split the store into its own repository, replace this file with a copy of that data (see ../README.md).
import { blocks, components, example, demos, GAME_COMPONENTS, GAME_SECTIONS, REGISTRY_NAMESPACE, SPATIAL_COMPONENTS, SPATIAL_DEMOS, SPATIAL_SECTIONS } from "@/docs/content";
import { FONT_FAMILIES } from "@/docs/fonts";
import { AGENT_MATERIALS, AGENT_PALETTES, AGENT_PROMPT } from "@/docs/agent-prompt";
import { ICON_COUNT } from "@/docs/pages/home/icon-count";
import { buildInventory, libraryItems, storeItems } from "./inventory";

/** Every piece made with the kit in this repo: the store sells the finished games and apps, the docs' library showcase lists the rest. */
export const ALL_ITEMS = buildInventory({
  demos, blocks, spatialDemos: SPATIAL_DEMOS, fonts: FONT_FAMILIES, gameSections: GAME_SECTIONS, spatialSections: SPATIAL_SECTIONS,
  palettes: AGENT_PALETTES, materials: AGENT_MATERIALS,
  counts: { components: components.length, gameComponents: GAME_COMPONENTS.length, spatialComponents: SPATIAL_COMPONENTS.length, icons: ICON_COUNT },
});

/** The store: finished games, apps, scenes and films. */
export const ITEMS = storeItems(ALL_ITEMS);
/** The library pieces, shown in the docs (/showcase). */
export const LIBRARY = libraryItems(ALL_ITEMS);

export { AGENT_PROMPT, ICON_COUNT, REGISTRY_NAMESPACE };

/** The component of a store game or app: the docs example the item names (one source for the docs' demos and the store's player), loaded when first rendered. */
export const gameComponent = (exampleId: string) => example(exampleId).Component;
