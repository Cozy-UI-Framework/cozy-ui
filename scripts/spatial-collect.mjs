#!/usr/bin/env node
// Collects the Spatial components from their entry files into the four files that list them as text: the
// package index, the shadcn registry, the README and the package README. A new component is four new files
// (component, entry, demo, tests) and this command, so nothing shared is edited by hand and two components added
// in parallel never conflict.
//   node --import ./tests/resolve-ts.mjs scripts/spatial-collect.mjs           rewrite the four files
//   node --import ./tests/resolve-ts.mjs scripts/spatial-collect.mjs --check   exit 1 if a file would change
// It also writes the icon count (<!-- icons:count:start -->N<!-- icons:count:end -->) into the README, the skill and the icons README,
// from the icon data, so those documents never type it.
// The docs sidebar, the Spatial overview page and each page's foundation file list are derived when the docs
// load (src/docs/entries/spatial/index.ts), so they need nothing here. The built registry in public/r is not
// written here either: pnpm spatial:collect runs the shadcn build after this script, and the tests compare it.
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const at = (path) => join(ROOT, path);
const read = (path) => readFileSync(at(path), "utf8");
const list = (path) => readdirSync(at(path)).sort();
const REGISTRY = "goozz-ui/goozz-ui";
const DOCS = "https://www.goozz.io/docs";
const problems = [];
const complain = (message) => problems.push(message);

// ---- what exists

const entries = list("src/docs/entries").filter((file) => /^spatial-[a-z0-9-]+\.ts$/.test(file));
const components = list("src/spatial/components").filter((file) => /^spatial-[a-z0-9-]+\.tsx$/.test(file));
const foundation = list("src/spatial")
  .filter((file) => /\.tsx?$/.test(file) && file !== "index.ts")
  .map((file) => "spatial/" + file);
const { SPATIAL_SECTION_ORDER } = await import(pathToFileURL(at("src/docs/entries/spatial/sections.ts")).href);

// How many component pages the docs have: the pages written out in content.ts (one starts a line with `slug:`)
// and one file per other entry. Read the same way the docs load them; scripts/prerender.mjs compares the result
// with what the docs really list.
const contentPath = "src/docs/content.ts";
const inline = (read(contentPath).split("export const components: ComponentDoc[] = [")[1] ?? "").split("\n];")[0];
const inlinePages = (inline.match(/^\s+slug: "[a-z0-9-]+", title:/gm) ?? []).length;
const otherEntries = list("src/docs/entries").filter((file) => /^(?!spatial-)[a-z0-9-]+\.ts$/.test(file)).length;
const pages = inlinePages + otherEntries + entries.length;

/** The names a component file exports, read from its one `export { … }` statement; the first is the component itself. */
const exportedNames = (name) => read(`src/spatial/components/${name}.tsx`).match(/^export \{ ([\w, ]+) \};$/m)?.[1].split(", ") ?? [];
/** The component's export name is its title without spaces: "Spatial Radio Group" is SpatialRadioGroup. */
const exportName = (doc) => doc.title.replace(/\s+/g, "");

// ---- what the entry files say

const docs = [];
for (const file of entries) {
  const name = file.replace(/\.ts$/, "");
  const { doc } = await import(pathToFileURL(at("src/docs/entries/" + file)).href);
  if (!doc) {
    complain(`${file} exports no \`doc\``);
    continue;
  }
  if (doc.slug !== name) complain(`${file} has slug "${doc.slug}"`);
  if (doc.file !== name) complain(`${file} has file "${doc.file}"`);
  if (!components.includes(`${name}.tsx`)) complain(`${name}: src/spatial/components/${name}.tsx is missing`);
  else if (exportedNames(name)[0] !== exportName(doc)) {
    complain(`${name}: its title "${doc.title}" does not name the component it exports (${exportedNames(name)[0] ?? "no export { … } statement"})`);
  }
  if (!SPATIAL_SECTION_ORDER.includes(doc.section ?? "Components")) complain(`${name}: section "${doc.section}" is not one of ${SPATIAL_SECTION_ORDER.join(", ")}`);
  if (typeof doc.order !== "number") complain(`${name}: order is not a number`);
  if (typeof doc.short !== "string" || !doc.short.trim()) complain(`${name}: short (the registry line) is missing`);
  if (!doc.card?.what || !doc.card?.props) complain(`${name}: card { what, props } for the Spatial overview page is missing`);
  for (const example of doc.examples ?? []) {
    const demo = `src/docs/examples/${example.id}.tsx`;
    if (!existsSync(at(demo))) complain(`${name}: example ${example.id} has no ${demo}`);
    else if (!read(demo).includes("SpatialDemoFrame")) complain(`${name}: ${demo} does not use SpatialDemoFrame, the frame every Spatial demo shares`);
  }
  docs.push(doc);
}
for (const file of components) {
  const entry = `${file.replace(/\.tsx$/, ".ts")}`;
  if (!entries.includes(entry)) complain(`${file} has no entry src/docs/entries/${entry}`);
}

const rank = (doc) => SPATIAL_SECTION_ORDER.indexOf(doc.section ?? "Components");
docs.sort((a, b) => rank(a) - rank(b) || a.order - b.order || a.slug.localeCompare(b.slug));
for (let i = 1; i < docs.length; i++) {
  if (rank(docs[i]) === rank(docs[i - 1]) && docs[i].order === docs[i - 1].order) complain(`${docs[i].slug} and ${docs[i - 1].slug} share order ${docs[i].order} in one section`);
}

// ---- the registry

/** The npm packages a component needs: what its entry names, and Goozz Icons where the component imports it. */
const npmDependencies = (doc) => {
  const deps = [...(doc.dependencies ?? [])];
  if (/from "@goozz-ui\/icons"/.test(read(`src/spatial/components/${doc.file}.tsx`)) && !deps.includes("@goozz-ui/icons")) deps.push("@goozz-ui/icons");
  return deps.length ? deps : doc.dependencies;
};

/** What a component imports from the kit: a sibling Spatial component, or a 2D module for its types or helpers. */
const kitDependencies = (name) => {
  const source = read(`src/spatial/components/${name}.tsx`);
  const found = [];
  for (const [, sibling] of source.matchAll(/from "\.\/(spatial-[a-z0-9-]+)"/g)) if (!found.includes(sibling)) found.push(sibling);
  for (const [, module] of source.matchAll(/from "@\/components\/ui\/([a-z0-9-]+)"/g)) if (!found.includes(module)) found.push(module);
  return found;
};

const registryPath = "registry.json";
const registry = JSON.parse(read(registryPath));
const core = registry.items.find((item) => item.name === "spatial-core");
if (!core) complain("registry.json has no spatial-core item");
// A person chose the order of the foundation files: it is kept, and what is new is appended to it.
const coreFiles = core ? core.files.filter((file) => foundation.includes(file.target)) : [];
for (const file of foundation) {
  if (!coreFiles.some((existing) => existing.target === file)) coreFiles.push({ path: "src/" + file, type: "registry:file", target: file });
}

const items = [];
if (core) items.push({ ...core, files: coreFiles });
for (const doc of docs) {
  items.push({
    name: doc.slug,
    type: "registry:ui",
    title: doc.title,
    description: doc.short,
    dependencies: npmDependencies(doc),
    registryDependencies: [`${REGISTRY}/spatial-core`, ...kitDependencies(doc.file).map((name) => `${REGISTRY}/${name}`)],
    files: [{ path: `src/spatial/components/${doc.file}.tsx`, type: "registry:file", target: `spatial/components/${doc.file}.tsx` }],
  });
}
const others = registry.items.filter((item) => !item.name.startsWith("spatial-"));
const firstSpatial = registry.items.findIndex((item) => item.name.startsWith("spatial-"));
const insertAt = firstSpatial < 0 ? others.length : registry.items.slice(0, firstSpatial).filter((item) => !item.name.startsWith("spatial-")).length;
const nextRegistry = JSON.stringify({ ...registry, items: [...others.slice(0, insertAt), ...items, ...others.slice(insertAt)] }, null, 2) + "\n";

// ---- the package index and the README

const literal = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
/** Replaces what stands between two whole markers, comment syntax included. The markers stay; the body brings its own line breaks. */
const between = (source, file, [start, end], body) => {
  const pattern = new RegExp(`${literal(start)}[^]*?${literal(end)}`);
  if (!pattern.test(source)) {
    complain(`${file}: the markers ${start} and ${end} are missing`);
    return source;
  }
  return source.replace(pattern, () => `${start}${body}${end}`);
};
const code = (text) => "`" + text + "`";
const bySection = SPATIAL_SECTION_ORDER.map((title) => [title, docs.filter((doc) => (doc.section ?? "Components") === title)]).filter(([, section]) => section.length);

const indexPath = "src/spatial/index.ts";
const nextIndex = between(
  read(indexPath),
  indexPath,
  ["// spatial:components:start", "// spatial:components:end"],
  `\n${docs.map((doc) => `export * from "./components/${doc.file}";`).join("\n")}\n`,
);

const html = (name) => [`<!-- spatial:${name}:start -->`, `<!-- spatial:${name}:end -->`];
/** The first few components by export name, then how many more there are: for the package README's one sentence. */
const SHOWN = 8;
const firstNames = (of) => {
  const shown = docs.slice(0, SHOWN).map(of);
  return docs.length > SHOWN ? `${shown.join(", ")} and ${docs.length - SHOWN} more` : shown.join(", ");
};

// Goozz Icons: the count of icons the README, the skill and the icons README say, from the package's own data.
const ICON_MARKERS = ["<!-- icons:count:start -->", "<!-- icons:count:end -->"];
const { ICON_DATA } = await import(pathToFileURL(at("packages/goozz-ui-icons/src/data/index.ts")).href);
const iconCount = Object.keys(ICON_DATA).length;
const nextIconDocs = ["skills/goozz-ui/SKILL.md", "packages/goozz-ui-icons/README.md"].map((path) => [path, between(read(path), path, ICON_MARKERS, String(iconCount))]);

const readmePath = "README.md";
let nextReadme = between(
  read(readmePath),
  readmePath,
  html("components"),
  // A table, one row per section in the order of the docs; the first section ("Components") is the core of it.
  `\n\n| Group | Components |\n| --- | --- |\n${bySection
    .map(([title, section]) => `| ${title === "Components" ? "Core" : title} | ${section.map((doc) => code(exportName(doc))).join(" · ")} |`)
    .join("\n")}\n\n`,
);
nextReadme = between(
  nextReadme,
  readmePath,
  html("links"),
  [`[Goozz Spatial](${DOCS}/spatial/)`, ...docs.slice(0, SHOWN).map((doc) => `[${doc.title}](${DOCS}/components/${doc.slug}/)`)]
    .concat(docs.length > SHOWN ? [`[${docs.length - SHOWN} more](${DOCS}/spatial/)`] : [])
    .join(" · "),
);
nextReadme = between(nextReadme, readmePath, html("count"), String(pages));
nextReadme = between(nextReadme, readmePath, ICON_MARKERS, String(iconCount));

const packageReadmePath = "packages/goozz-ui/README.md";
let nextPackageReadme = between(read(packageReadmePath), packageReadmePath, html("count"), String(pages));
nextPackageReadme = between(nextPackageReadme, packageReadmePath, html("names"), firstNames(exportName));

// ---- write, or compare

if (problems.length) {
  console.error(problems.map((problem) => `spatial-collect: ${problem}`).join("\n"));
  process.exit(1);
}
const check = process.argv.includes("--check");
let changed = 0;
for (const [path, next] of [[indexPath, nextIndex], [registryPath, nextRegistry], [readmePath, nextReadme], [packageReadmePath, nextPackageReadme], ...nextIconDocs]) {
  if (read(path) === next) continue;
  changed++;
  if (check) console.log(`spatial-collect: ${path} is out of date (run: pnpm spatial:collect)`);
  else {
    writeFileSync(at(path), next);
    console.log(`spatial-collect: wrote ${path}`);
  }
}
if (!changed) console.log(`spatial-collect: ${docs.length} Spatial components, ${foundation.length} foundation files, ${pages} component pages, everything is in step`);
process.exit(check && changed ? 1 : 0);
