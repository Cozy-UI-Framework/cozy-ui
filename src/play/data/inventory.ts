// Everything made with Goozz that lives in this repo and on this site, as plain data: the store's catalogue. The store sells only the finished games and apps; the library pieces go to the docs' library showcase. The pages,
// the prerendered catalog.json / catalog.md, llms.txt and the tests all read it. Dependency-free (tests load it without
// node_modules).
//
// Nothing here is typed twice: demos, blocks and font families come from content.ts and fonts.ts and are passed in, so a
// new demo, block or font family shows up on its own. The rest (Game Kit, Spatial, palettes, materials, icons, sound, MCP,
// skills, the agent prompt, the videos) are fixed entries whose docs routes, source paths and code samples
// tests/play-inventory.test.mjs checks against the tree and the package's real exports. No ratings, no download counts, no
// third-party projects: every item is something that is in this repository.
import { SAMPLES, type CodeSample } from "./howto";
import { TINT_DEFAULT_SENTENCE } from "../../../packages/goozz-ui-icons/src/roles";
import { AEGON_VIDEO, LAUNCH_VIDEO, PAPER_VIDEO, YOUTUBE_FILMS } from "./videos";

export { AEGON_VIDEO, LAUNCH_VIDEO, PAPER_VIDEO, YOUTUBE_FILMS };
export type { CodeSample };

/** The store's shelves hold only finished games and apps; the library pieces (Game Kit, Spatial, looks, fonts, icons, sound, agent tools) live in the docs' library showcase. */
export type PlayCategory = "games" | "apps" | "spatial" | "films" | "art";
/** The library pieces' groups, for the docs' library showcase. */
export type LibraryCategory = "kits" | "style" | "agents";

export const SHELVES: { id: PlayCategory; title: string; short: string; blurb: string; icon: string }[] = [
  { id: "games", title: "Games", short: "Games", blurb: "Small games you can play right now, built only from kit parts.", icon: "Gamepad2" },
  { id: "apps", title: "Apps and HUDs", short: "Apps", blurb: "Full game screens and a 3D control room: open them, read them, copy them.", icon: "InventoryBag" },
  { id: "spatial", title: "3D and Parallax", short: "3D", blurb: "Scenes with depth: a camera over layered paper, and the same village in 3D, VR and AR.", icon: "Globe" },
  { id: "films", title: "Films", short: "Films", blurb: "Films made with the kit itself, frame by frame.", icon: "Play" },
  { id: "art", title: "Artworks", short: "Art", blurb: "Finished pictures drawn for the kit, in all three materials.", icon: "Palette" },
];

export const LIBRARY_GROUPS: { id: LibraryCategory; title: string; blurb: string }[] = [
  { id: "kits", title: "Kits and engines", blurb: "The collections and engine guides behind the games and apps." },
  { id: "style", title: "Look and feel", blurb: "Materials, palettes, fonts, icons and sound, all made for the kit." },
  { id: "agents", title: "Made for AI agents", blurb: "The tools an AI coding agent uses to install and write Goozz UI." },
];

/** Colour role of a capsule's fallback cover (a palette's accent colours); the image art, when it exists, replaces it. */
export type Tone = "primary" | "success" | "reward" | "info" | "danger";

export type PlayItem = {
  /** The URL slug too: /play/<id>. */
  id: string;
  category: PlayCategory | LibraryCategory;
  title: string;
  /** A few words, printed on the capsule. */
  tagline: string;
  /** One line: what it is (the capsule and the catalog). */
  pitch: string;
  /** A short paragraph for the item page. */
  description: string;
  /** A sentence that must be said word for word wherever the item is described (the icons' tint default); the showcase prints it under the pitch. */
  fact?: string;
  tags: string[];
  /** What is inside, as short lines (real counts and names). */
  inside: string[];
  /** The capsule's styled fallback: an icon of @goozz-ui/icons, a colour role and, optionally, a kit image (public/art/<material>/<file>.webp). */
  art: { icon: string; tone: Tone; kit?: string };
  /** The big button: a route of the docs site (opens www.goozz.io), or a store page. */
  play: { to: string; label: string; store?: true };
  /** The docs page, when it differs from `play`. */
  docs?: { to: string; label: string };
  /** A repo path (file or folder) of the source. */
  source: string;
  external?: { href: string; label: string };
  /** Replaces "Free and open source (MIT)." on the item page, for an item whose own licence is not stated here (a video published elsewhere). */
  terms?: string;
  /** The Get panel. */
  get: { install?: string; samples: CodeSample[]; note?: string };
  /** Components a demo or block is built from; tests check each one appears in its source. */
  parts?: string[];
};

export type InventoryInput = {
  demos: readonly { slug: string; title: string; example: string; description: string }[];
  blocks: readonly { slug: string; title: string; example: string; description: string }[];
  spatialDemos: ReadonlySet<string>;
  fonts: readonly { slug: string; name: string; kind: string; summary: string; weights: readonly unknown[]; faces?: readonly { family: string }[]; characters: number }[];
  /** Section titles and slugs of the Game Kit and of Spatial, as content.ts lists them. */
  gameSections: readonly (readonly [string, readonly string[]])[];
  spatialSections: readonly (readonly [string, readonly string[]])[];
  /** Palette and material names, from the tokens and the agent prompt. */
  palettes: readonly string[];
  materials: readonly string[];
  /** Real counts, read by the page from the same data the rest of the site uses. */
  counts: { components: number; gameComponents: number; spatialComponents: number; icons: number };
};

/** A sentence's first line: what it is. */
export const firstSentence = (text: string) => {
  const m = text.match(/^.*?[.!?](?=\s|$)/);
  return (m ? m[0] : text).trim();
};
const clip = (text: string, n: number) => (text.length <= n ? text : `${text.slice(0, n - 1).trimEnd()}…`);

const DEMO_META: Record<string, { tagline: string; art: PlayItem["art"]; tags: string[]; parts: string[]; inside: string[] }> = {
  parallax: { tagline: "Camera, depth, paper tear", art: { icon: "Camera", tone: "info", kit: "soil" }, tags: ["2D", "camera", "parallax"], parts: ["ParallaxScene", "ParallaxLayer", "PaperTear", "Slider"],
    inside: ["A layered village under one camera", "Drag to pan, scroll to zoom", "A keyframed camera path with a cut and an impact shake", "A Next scene button that tears the paper"] },
  "spatial-parallax": { tagline: "A village in 3D / VR / AR", art: { icon: "Globe", tone: "info", kit: "burrow" }, tags: ["3D", "VR", "AR", "camera"], parts: ["SpatialParallax", "SpatialPaperTear", "SpatialClock"],
    inside: ["The same village as layers at real depths", "A camera path with a cut and an impact shake", "Hand-held drift and tilt", "Orbit the diorama while it plays"] },
  "pump-station": { tagline: "3D control room", art: { icon: "Activity", tone: "info", kit: "barn" }, tags: ["3D", "VR", "AR", "simulation"], parts: ["SpatialProvider", "SpatialA11yMirror", "Knob", "Gauge", "StatusIndicator", "GoozzSoundProvider"],
    inside: ["Synced 2D and 3D valve selection", "3D buttons and gauges mounted on the pump body", "A live time-series chart", "Desktop 3D, VR and AR modes"] },
  "tiny-farm": { tagline: "Idle farming game", art: { icon: "Sprout", tone: "success", kit: "sprout" }, tags: ["game", "idle", "2D"], parts: ["Button", "Progress", "Sheet", "Dialog", "ToggleGroup"],
    inside: ["Plant, wait, harvest", "Upgrades in a sheet", "A pick-a-reward card when you level up"] },
  "memory-match": { tagline: "Flip and match", art: { icon: "Gamepad2", tone: "reward", kit: "card-back" }, tags: ["game", "cards", "2D"], parts: ["Button", "Dialog", "Select", "Badge"],
    inside: ["Cards flip in 3D", "Matches wobble", "A dialog scores you with stars"] },
  "bop-the-mole": { tagline: "Tap before they hide", art: { icon: "Gamepad2", tone: "danger", kit: "mole" }, tags: ["game", "arcade", "2D"], parts: ["Button", "Progress", "Dialog", "ToggleGroup"],
    inside: ["30 seconds a round", "Three difficulties", "A timer bar and a score dialog"] },
};
const BLOCK_META: Record<string, { tagline: string; art: PlayItem["art"]; tags: string[]; parts: string[]; inside: string[] }> = {
  "village-shop": { tagline: "In-game store", art: { icon: "Coin", tone: "reward", kit: "pumpkin" }, tags: ["screen", "economy"], parts: ["Shop", "PurchaseDialog", "CurrencyBar"],
    inside: ["A wallet with animated amounts", "Shelves with tabs, deals and stock", "Gem packs and a purchase dialog with quantity"] },
  "character-screen": { tagline: "Gear, bag, collection", art: { icon: "InventoryBag", tone: "primary", kit: "tools" }, tags: ["screen", "inventory"], parts: ["CharacterInfo", "Inventory", "ItemInfo", "Gallery"],
    inside: ["A character sheet with equipment", "A drag-and-drop backpack", "Item details with equip and sell", "A collection tab"] },
  "village-hud": { tagline: "HUD over a village", art: { icon: "Map", tone: "success", kit: "corn" }, tags: ["screen", "HUD"], parts: ["GameMap", "MiniMap", "Progress", "Dialog"],
    inside: ["Resource chips", "A minimap that opens the village map", "A floating harvest button", "A pick-one-of-three level-up sheet"] },
};

/** The import lines of the parts a demo is built from: Spatial* names come from the /spatial entry, the rest from the package root. */
const partsSample = (names: readonly string[]): CodeSample => {
  const spatial = names.filter((n) => n.startsWith("Spatial")), core = names.filter((n) => !n.startsWith("Spatial"));
  return { title: "Parts this one is built from", code: [core.length ? `import { ${core.join(", ")} } from "@goozz-ui/ui";` : "", spatial.length ? `import { ${spatial.join(", ")} } from "@goozz-ui/ui/spatial";` : ""].filter(Boolean).join("\n") };
};

/** Which store shelf a demo or block sits on: games, apps (screens and the pump-station control room), or 3D and parallax scenes. */
const appCategory = (slug: string, route: "demos" | "blocks", spatial: boolean): PlayCategory =>
  route === "blocks" || slug === "pump-station" ? "apps" : spatial || slug === "parallax" ? "spatial" : "games";

export function buildInventory(input: InventoryInput): PlayItem[] {
  const { demos, blocks, spatialDemos, fonts, counts, gameSections, spatialSections, palettes, materials } = input;
  const npm = "npm install @goozz-ui/ui";
  const demoItem = (d: InputExample, meta: typeof DEMO_META, route: "demos" | "blocks", spatialSet?: ReadonlySet<string>): PlayItem => {
    const m = meta[d.slug];
    const spatial = !!spatialSet?.has(d.slug);
    return {
      id: d.slug, category: appCategory(d.slug, route, spatial), title: d.title.replace(/\s*\(.*\)$/, ""),
      tagline: m?.tagline ?? clip(firstSentence(d.description), 28), pitch: clip(firstSentence(d.description), 140), description: d.description,
      tags: m?.tags ?? [route === "blocks" ? "screen" : "demo"], inside: m?.inside ?? [],
      art: m?.art ?? { icon: "Gamepad2", tone: "primary" },
      play: { to: `/${route}/${d.slug}`, label: spatial ? "Launch" : "Play" }, source: `src/docs/examples/${d.example}.tsx`,
      parts: m?.parts,
      get: {
        install: spatial ? "npm install @goozz-ui/ui three @react-three/fiber @react-three/xr" : npm,
        samples: m?.parts ? [partsSample(m.parts)] : [],
        note: "The full source of this scene is the file below: read it, copy it, change it.",
      },
    };
  };
  type InputExample = InventoryInput["demos"][number];
  const fontItems: PlayItem[] = fonts.map((f) => ({
    id: f.slug, category: "style", title: f.name, tagline: f.kind, pitch: clip(f.summary, 140), description: f.summary,
    tags: ["font", "OFL"], inside: [`${f.weights.length} weights${f.faces ? ` in ${f.faces.length} optical sizes` : ""}`, `${f.characters} characters`, "A type tester, CSS snippets and TTF / WOFF2 downloads"],
    art: { icon: f.slug === "goozz-paper" ? "Pencil" : "FileText", tone: f.slug === "goozz-paper" ? "reward" : "primary", kit: f.slug === "goozz-paper" ? "tree" : "rice" },
    play: { to: `/docs/fonts/${f.slug}`, label: "Type tester" }, source: `public/fonts/${f.slug}`,
    get: { install: npm, samples: [SAMPLES.fontsCss, SAMPLES.fontFamily] },
  }));
  const demoItems = demos.map((d) => demoItem(d, DEMO_META, "demos", spatialDemos));
  const blockItems = blocks.map((b) => demoItem(b, BLOCK_META, "blocks"));
  const sectionNames = (list: InventoryInput["gameSections"]) => list.map(([title, slugs]) => `${title} (${slugs.length})`);

  return [
    {
      id: "game-kit", category: "kits", title: "Game Kit", tagline: `${counts.gameComponents} game components`, art: { icon: "InventoryBag", tone: "reward", kit: "coin" },
      pitch: `${counts.gameComponents} components made for games, from inventory and item cards to shops, quests and victory banners.`,
      description: `The Game Kit is the part of Goozz UI made for games: GameShell, inventory, collectible cards, a world map, shop, perks, a skill tree, quests, achievements, daily rewards, dialogue and moments. Each takes plain data in and calls you back with events out, so your game keeps its own state. The Goozz Play store is built from them.`,
      tags: ["React", "game UI", "MIT"], inside: sectionNames(gameSections),
      play: { to: "/docs/game-ui", label: "See the Game Kit" }, source: "src/components/ui",
      get: { install: npm, samples: [SAMPLES.install, SAMPLES.gamekit] },
    },
    {
      id: "materials", category: "style", title: "Materials", tagline: "Plastic, Glass, Paper", art: { icon: "Droplet", tone: "info", kit: "tree" },
      pitch: `${materials.length} materials for every component: soft Plastic, Liquid Glass and Paper, a coloured-pencil look.`,
      description: `One attribute re-skins everything. Plastic is the default (no attribute), Liquid Glass is data-material="glass" and Paper is data-material="paper", with a pencil painter that can draw components in. Switch it with the look button in the site header.`,
      tags: ["theming", "Plastic", "Glass", "Paper"], inside: materials.map((m) => m[0].toUpperCase() + m.slice(1)),
      play: { to: "/docs/materials", label: "Try materials" }, source: "src/styles/paper.css",
      get: { install: npm, samples: [SAMPLES.look, SAMPLES.section] },
    },
    {
      id: "palettes", category: "style", title: "Palettes", tagline: `${palettes.length} palettes, one dark`, art: { icon: "Palette", tone: "primary", kit: "sun" },
      pitch: `${palettes.length} colour palettes (Village, Meadow, Lotus, River and the dark Lantern) on one set of colour roles.`,
      description: `Every palette fills the same colour roles, so a component never changes, only its colours do. With no attribute the page follows the system (Village in light mode, Lantern in dark mode). Switch with data-palette on the page or any section.`,
      tags: ["theming", "dark mode", "tokens"], inside: palettes.map((p) => p[0].toUpperCase() + p.slice(1)),
      play: { to: "/docs/palettes", label: "Try palettes" }, source: "src/tokens/tokens.json",
      get: { install: npm, samples: [SAMPLES.look, SAMPLES.tokens] },
    },
    {
      id: "spatial", category: "kits", title: "Goozz Spatial", tagline: `${counts.spatialComponents} controls in 3D`, art: { icon: "Globe", tone: "info", kit: "village-scene" },
      pitch: `The kit as real meshes for 3D, VR and AR: ${counts.spatialComponents} spatial twins of the 2D components.`,
      description: `${counts.spatialComponents} spatial twins of the 2D components on React Three Fiber and WebXR, with one input model for desktop, VR ray and AR, and accessible DOM mirrors. The 2D app pays nothing: the Spatial entry is a separate import.`,
      tags: ["3D", "VR", "AR", "WebXR"], inside: [...sectionNames(spatialSections).slice(0, 6), "One input model for desktop, VR ray and AR", "Accessible DOM mirrors"],
      play: { to: "/docs/spatial", label: "Explore Spatial" }, source: "src/spatial",
      get: { install: "npm install @goozz-ui/ui three @react-three/fiber @react-three/xr", samples: [SAMPLES.spatial] },
    },
    ...demoItems,
    ...blockItems,
    ...fontItems,
    {
      id: "icons", category: "style", title: "Goozz Icons", tagline: `${counts.icons} line icons`, art: { icon: "Sparkles", tone: "reward", kit: "corn" },
      pitch: `${counts.icons} original line icons on Lucide's grid with lucide-react names and props, and a soft tint under the line.`,
      fact: TINT_DEFAULT_SENTENCE,
      description: `${counts.icons} original line icons with lucide-react's names and props, so moving over is one import line. ${TINT_DEFAULT_SENTENCE}`,
      tags: ["icons", "MIT", "lucide names"], inside: [`${counts.icons} icons`, "lucide-react names and props", "Four tint colour roles that follow the palette"],
      play: { to: "/docs/icons", label: "Browse the gallery" }, source: "packages/goozz-ui-icons",
      get: { install: "npm install @goozz-ui/icons", samples: [SAMPLES.icon] },
    },
    {
      id: "sound", category: "style", title: "UI Sound", tagline: "Procedural Web Audio", art: { icon: "Volume2", tone: "success", kit: "fish" },
      pitch: "Optional tactile cues (press, panel, drag, tick, success, error) synthesized with Web Audio: no sound files.",
      description: "Sound is optional and procedural: every cue is synthesized with Web Audio, so there are no files to ship or license. The default pack follows the material of the piece that made the cue. Mute, volume and per-cue overrides are built in.",
      tags: ["audio", "Web Audio", "no samples"], inside: ["Cues: press, release, hover, panel, drag, tick, success, error", "Plastic, Glass and Paper packs", "Mute, volume and per-cue overrides"],
      play: { to: "/docs/sound", label: "Hear it" }, source: "src/components/ui/sound.tsx",
      get: { install: npm, samples: [SAMPLES.sound] },
    },
    {
      id: "launch-film", category: "films", title: LAUNCH_VIDEO.title, tagline: "37 s, made with the kit", art: { icon: "Play", tone: "reward", kit: "village-scene" },
      pitch: "The launch film, rendered frame by frame from the kit's real CSS. Loads from YouTube only when you press play.",
      description: LAUNCH_VIDEO.summary,
      tags: ["film", "Remotion", "1080p"], inside: ["37 seconds, 1920 by 1080", "Every component is the real kit CSS", "Every sound synthesized in code"],
      play: { to: "/launch-film", label: "Watch", store: true }, source: "video/src/GoozzLaunch.tsx", external: { href: LAUNCH_VIDEO.url, label: "On YouTube" },
      get: { samples: [], note: "A film, not a package: the composition that renders it is in video/ and uses the same CSS as the kit." },
    },
    {
      id: "paper-film", category: "films", title: PAPER_VIDEO.title, tagline: "40 s of coloured pencil", art: { icon: "Pencil", tone: "primary", kit: "village-scene" },
      pitch: "The Paper material in motion, drawn by the kit's own pencil painter. Served from this site, no third party.",
      description: PAPER_VIDEO.summary,
      tags: ["film", "Paper", "pencil"], inside: ["40 seconds, rendered at 2x", "Three ways components appear", "Switching material and palette"],
      play: { to: "/paper-film", label: "Watch", store: true }, docs: { to: "/docs/materials", label: "About Paper" }, source: "video/src/paper",
      get: { samples: [SAMPLES.look], note: "The painter in this film is the one the Paper material ships." },
    },
    {
      id: "aegon-film", category: "films", title: AEGON_VIDEO.title, tagline: "A short animated story", art: { icon: "Play", tone: "danger" },
      pitch: "A short animated story made with Goozz UI, published by Solo Engineer. Loads from YouTube only when you press play.",
      description: AEGON_VIDEO.summary,
      tags: ["film", "animation", "Solo Engineer"], inside: ["Made with Goozz UI components", "Published on YouTube by Solo Engineer", "Poster is the video's own thumbnail"],
      play: { to: "/aegon-film", label: "Watch", store: true }, source: "src/play/data/videos.ts", external: { href: AEGON_VIDEO.url, label: "Watch on YouTube" },
      terms: "The video is published by Solo Engineer on YouTube; its licence is not stated here.",
      get: { samples: [], note: "A film, not a package. It is a video published by Solo Engineer; nothing is requested from YouTube until you press play." },
    },
    {
      id: "village-scene", category: "art", title: "Village scene", tagline: "An illustrated village", art: { icon: "Palette", tone: "success", kit: "village-scene" },
      pitch: "The kit's illustrated village scene, 1600 by 900, painted once for each material: Plastic, Glass and Paper.",
      description: "A finished illustration drawn for Goozz UI: a toy village under one light, painted in all three materials. It is the home picture of the Spatial world-map demo, and ships in the repository as WebP files you can open, reuse and restyle (MIT, like the rest of the kit).",
      tags: ["illustration", "WebP", "MIT"], inside: ["1600 by 900 pixels", "One file per material: plastic, glass and paper", "Served from this site at /art/<material>/village-scene.webp"],
      play: { to: "/village-scene", label: "View", store: true }, source: "public/art",
      get: { samples: [], note: "Nothing to install: the pictures are plain files in public/art/<material>/. Copy them from the repository." },
    },
    {
      id: "mcp", category: "agents", title: "MCP server", tagline: "@goozz-ui/mcp", art: { icon: "Terminal", tone: "primary", kit: "tools" },
      pitch: "Gives an AI assistant the real docs: components, props, install commands and tokens, for Claude, Cursor, VS Code and other MCP clients.",
      description: "An MCP server that answers from the same docs this site is built from, so an assistant looks props up instead of inventing them. Tools: list_components, get_component, get_guide, search_docs and get_install_command.",
      tags: ["MCP", "agents", "npm"], inside: ["list_components", "get_component", "get_guide", "search_docs", "get_install_command"],
      play: { to: "/docs/mcp", label: "Set it up" }, source: "packages/goozz-ui-mcp",
      get: { install: SAMPLES.mcp.code, samples: [SAMPLES.mcpJson] },
    },
    {
      id: "unity", category: "kits", title: "Unity UI Toolkit", tagline: "Tokens and classes in USS", art: { icon: "Wrench", tone: "success", kit: "barn" },
      pitch: "How the kit's tokens and class names map to Unity UI Toolkit (USS), so a Unity game can wear the same look.",
      description: "A guide, not a package: the kit's tokens (colour roles, radius, depth, spacing) and class names mapped to USS, so a Unity UI Toolkit game can wear the same look as its web companion.",
      tags: ["Unity", "USS", "tokens"], inside: ["Token to USS variable mapping", "Class names for the kit's parts"],
      play: { to: "/docs/unity", label: "Read the guide" }, source: "src/docs/pages/Unity.tsx",
      get: { samples: [SAMPLES.tokens], note: "The guide lists the USS side; the CSS variables are the web side of the same tokens." },
    },
    {
      id: "skills", category: "agents", title: "Agent skill", tagline: "skills/goozz-ui", art: { icon: "QuestScroll", tone: "reward", kit: "rice" },
      pitch: "A skill file that teaches an agent the one rule (the kit is the UI layer only), how to install it and how to look things up.",
      description: "A skill for Claude Code and other agents: the one rule (Goozz UI is the UI layer, your game keeps its own state), the install steps and how to look things up with the MCP server instead of guessing props.",
      tags: ["skill", "agents"], inside: ["SKILL.md with the rules and install steps", "A references/ folder of lookups"],
      play: { to: "/docs/installation#agent-prompt", label: "Install prompt" }, source: "skills/goozz-ui",
      get: { samples: [SAMPLES.mcp], note: "Copy skills/goozz-ui from the repository into your agent's skills folder." },
    },
    {
      id: "agent-prompt", category: "agents", title: "One-prompt setup", tagline: "Paste, then build", art: { icon: "Code", tone: "info", kit: "burrow" },
      pitch: "One prompt that sends an agent to llms.txt, where it detects your stack, picks the npm, shadcn or CSS path, installs and verifies.",
      description: "Paste one prompt into Claude Code, Cursor or Copilot. The agent reads llms.txt, detects your stack, picks the npm, shadcn or CSS path, installs, and verifies with one sample.",
      tags: ["agents", "llms.txt", "install"], inside: ["The prompt itself, copyable", "llms.txt with the install procedure", "llms-full.txt with every component"],
      play: { to: "/docs/installation#agent-prompt", label: "Copy the prompt" }, source: "src/docs/agent-prompt.ts",
      get: { samples: [SAMPLES.mcp], note: "The prompt is printed in full on the How to use Goozz page." },
    },
    {
      id: "playground", category: "kits", title: "Playground", tagline: "Every demo in one place", art: { icon: "Play", tone: "success", kit: "fish" },
      pitch: "The hub of every playable game, 3D / VR / AR scene and screen block, each with live source and a fullscreen toggle.",
      description: "The original hub on the docs site: every playable game, 3D / VR / AR scene and game screen, each with live source and a fullscreen toggle.",
      tags: ["demos", "source"], inside: [`${demos.length} demos`, `${blocks.length} game screens`, "Live source and fullscreen"],
      play: { to: "/playground", label: "Open the Playground" }, source: "src/docs/pages/Playground.tsx",
      get: { samples: [], note: "Nothing to install: open it in the browser." },
    },
  ];
}

/** Ids of each shelf, for the achievements. */
export const groupsOf = (items: readonly PlayItem[]): Record<string, string[]> => {
  const out: Record<string, string[]> = Object.fromEntries(SHELVES.map((c) => [c.id, [] as string[]]));
  for (const e of items) (out[e.category] ??= []).push(e.id);
  return out;
};

/** The store sells only finished games and apps; the rest of the inventory is the library the docs showcase. */
const SHELF_IDS: readonly string[] = SHELVES.map((s) => s.id);
export const isStoreItem = (i: PlayItem) => SHELF_IDS.includes(i.category);
export const storeItems = (all: readonly PlayItem[]) => all.filter(isStoreItem);
export const libraryItems = (all: readonly PlayItem[]) => all.filter((i) => !isStoreItem(i));

export { REPO } from "../config";
import { REPO } from "../config";
/** GitHub URL of a repo path: a file with an extension is a blob, anything else a tree. */
export const sourceUrl = (path: string, repo = REPO) => `${repo}/${/\.[a-z0-9]+$/i.test(path) ? "blob" : "tree"}/main/${path}`;
