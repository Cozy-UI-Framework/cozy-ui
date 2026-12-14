// The store's inventory as the tests build it, without node_modules: content.ts is read as text (its demos, blocks and
// sections), the fonts and the inventory module are dependency-free. Shared by tests/play-inventory.test.mjs and
// tests/agent-files.test.mjs, so "the store" means the same thing in both.
import { readFileSync } from "node:fs";
import { buildInventory, libraryItems, storeItems } from "../src/play/data/inventory.ts";
import { FONT_FAMILIES } from "../src/docs/fonts.ts";

export { FONT_FAMILIES };
export const root = new URL("../", import.meta.url);
export const read = (p) => readFileSync(new URL(p, root), "utf8");
export const content = read("src/docs/content.ts");

const rows = (start, end) => {
  const block = content.slice(content.indexOf(start), content.indexOf(end));
  return [...block.matchAll(/\{ slug: "([^"]+)", title: "([^"]+)", example: "([^"]+)", description: "((?:[^"\\]|\\.)*)" \}/g)].map((m) => ({ slug: m[1], title: m[2], example: m[3], description: m[4] }));
};
export const demos = rows("export const demos = [", "/** The playground demos");
export const blocks = rows("export const blocks = [", "/** The published package");
export const spatialDemos = new Set(["pump-station", "spatial-parallax"]);
export const sections = (name) => {
  const src = content.slice(content.indexOf(`export const ${name}`));
  return [...src.slice(0, src.indexOf("];")).matchAll(/\["([^"]+)", \[([^\]]*)\]\]/g)].map((m) => [m[1], [...m[2].matchAll(/"([^"]+)"/g)].map((x) => x[1])]);
};
export const counts = { components: 100, gameComponents: 34, spatialComponents: 75, icons: 160 };
export const items = buildInventory({
  demos, blocks, spatialDemos, fonts: FONT_FAMILIES, gameSections: sections("GAME_SECTIONS"), spatialSections: [["Controls", ["spatial-button"]]],
  palettes: ["village", "meadow", "lotus", "river", "lantern"], materials: ["plastic", "glass", "paper"], counts,
});

export const store = storeItems(items), library = libraryItems(items);

