// Everything made with Goozz that lives in this repo and on this site, as plain data. The page, its prerendered
// Markdown twin, llms.txt and the tests all read it. Dependency-free (tests load it without node_modules).
//
// Nothing here is typed twice: demos, blocks and font families come from content.ts and fonts.ts and are passed in, so
// a new demo, block or font family shows up on its own. The rest (palettes, materials, icons, sound, MCP, skills, the
// videos) are fixed entries whose docs routes and source paths tests/made-inventory.test.mjs checks against the tree.

export type MadeCategory = "games" | "screens" | "spatial" | "kits" | "style" | "agents" | "video";

export const CATEGORIES: { id: MadeCategory; title: string; blurb: string }[] = [
  { id: "games", title: "Games and demos", blurb: "Small games and interactive scenes built only from kit parts." },
  { id: "screens", title: "Game screens", blurb: "Full game screens (blocks) you can open, read and copy." },
  { id: "spatial", title: "3D, VR and AR", blurb: "The same kit drawn in depth on React Three Fiber and WebXR." },
  { id: "kits", title: "Kits and engines", blurb: "The collections and engine guides behind the demos." },
  { id: "style", title: "Look and feel", blurb: "Palettes, materials, fonts, icons and sound, all made for the kit." },
  { id: "agents", title: "Made for AI agents", blurb: "The tools an AI coding agent uses to install and write Goozz UI." },
  { id: "video", title: "Videos", blurb: "Films made with the kit itself, frame by frame." },
];

/** The collectible "rarity" of an entry is its category: a game is common, a film legendary. Label and colour role of each. */
export const CATEGORY_RARITY: Record<MadeCategory, { label: string; color: string }> = {
  games: { label: "Game", color: "var(--gz-rarity-common)" },
  screens: { label: "Screen", color: "var(--gz-rarity-uncommon)" },
  spatial: { label: "3D / VR / AR", color: "var(--gz-rarity-rare)" },
  kits: { label: "Kit", color: "var(--gz-rarity-uncommon)" },
  style: { label: "Look and feel", color: "var(--gz-rarity-epic)" },
  agents: { label: "For agents", color: "var(--gz-rarity-epic)" },
  video: { label: "Film", color: "var(--gz-rarity-legendary)" },
};

/** Art for a card: an image of the kit's own art (the file name; the page picks the current material's folder), a poster
 *  served from public/, or an icon name from @goozz-ui/icons. */
export type MadeArt = { art: string } | { poster: string } | { icon: string };

export type MadeEntry = {
  id: string;
  category: MadeCategory;
  title: string;
  /** A few words, printed on the card. */
  tagline: string;
  /** One line: what it is. */
  summary: string;
  art: MadeArt;
  /** Route inside the site ("/demos/tiny-farm"), a place to try it. */
  try?: { to: string; label: string };
  /** The docs page, when it differs from `try`. */
  docs?: { to: string; label: string };
  /** A repo path (file or folder) of the source. */
  source: string;
  /** Anything outside the site (the launch video on YouTube). */
  external?: { href: string; label: string };
};

export type InventoryInput = {
  demos: readonly { slug: string; title: string; example: string; description: string }[];
  blocks: readonly { slug: string; title: string; example: string; description: string }[];
  spatialDemos: ReadonlySet<string>;
  fonts: readonly { slug: string; name: string; kind: string; summary: string }[];
  /** Real counts, read by the page from the same data the rest of the site uses. */
  counts: { components: number; gameComponents: number; spatialComponents: number; icons: number; palettes: number; materials: number };
};

/** A demo's first sentence: what it is, as one line. */
export const firstSentence = (text: string) => {
  const m = text.match(/^.*?[.!?](?=\s|$)/);
  return (m ? m[0] : text).trim();
};
const clip = (text: string, n: number) => (text.length <= n ? text : `${text.slice(0, n - 1).trimEnd()}…`);

/** Card art of the demos and blocks: the kit's own art files (public/art/<material>/<file>.webp). */
const DEMO_ART: Record<string, MadeArt> = {
  parallax: { art: "village-scene" },
  "spatial-parallax": { icon: "Camera" },
  "pump-station": { icon: "Activity" },
  "tiny-farm": { art: "sprout" },
  "memory-match": { art: "card-back" },
  "bop-the-mole": { art: "mole" },
};
const BLOCK_ART: Record<string, MadeArt> = {
  "village-shop": { art: "coin" },
  "character-screen": { art: "tools" },
  "village-hud": { art: "barn" },
};
const TAGLINES: Record<string, string> = {
  parallax: "Camera, depth, paper tear", "spatial-parallax": "A village in 3D / VR / AR", "pump-station": "3D control room",
  "tiny-farm": "Idle farming game", "memory-match": "Flip and match", "bop-the-mole": "Tap before they hide",
  "village-shop": "In-game store", "character-screen": "Gear, bag, collection", "village-hud": "HUD over a village",
};

export const LAUNCH_VIDEO = {
  id: "eufvzhyC2jE",
  url: "https://youtu.be/eufvzhyC2jE",
  embed: "https://www.youtube-nocookie.com/embed/eufvzhyC2jE",
  title: "Goozz UI launch video",
  /** A text summary for readers and agents. Facts from video/README.md and the kit; no claim about the film's audio beyond that file. */
  summary: "A 37-second, 1920 by 1080 launch film for X. Every component on screen is the real kit CSS (public/r/goozz.css), driven frame by frame with Remotion, and every sound is synthesized in code, so there are no samples or music licences. Source: video/ (the GoozzLaunch composition).",
} as const;

export const PAPER_VIDEO = {
  mp4: "/media/goozz-ui-paper.mp4",
  poster: "/media/goozz-ui-paper.jpg",
  title: "Goozz Paper video",
  summary: "A 40-second tour of the Paper material: the three ways components appear (at once, drawn in, drawn in with the pencil), switching material and palette, pressing buttons and toasts. Every piece is the kit's real painter (src/paper), rendered at 2x from video/ (the GoozzPaper composition). Served from this site, no third party.",
} as const;

export function buildInventory(input: InventoryInput): MadeEntry[] {
  const { demos, blocks, spatialDemos, fonts, counts } = input;
  const demoEntry = (d: InputDemo): MadeEntry => {
    const spatial = spatialDemos.has(d.slug);
    return {
      id: `demo-${d.slug}`, category: spatial ? "spatial" : "games", title: d.title.replace(/\s*\(.*\)$/, ""),
      tagline: TAGLINES[d.slug] ?? clip(firstSentence(d.description), 28), summary: clip(firstSentence(d.description), 140),
      art: DEMO_ART[d.slug] ?? { icon: "Gamepad2" },
      try: { to: `/demos/${d.slug}`, label: spatial ? "Launch it" : "Play it" }, source: `src/docs/examples/${d.example}.tsx`,
    };
  };
  type InputDemo = InventoryInput["demos"][number];
  const fontEntries: MadeEntry[] = fonts.map((f) => ({
    id: `font-${f.slug}`, category: "style", title: f.name, tagline: f.kind, summary: clip(f.summary, 200),
    art: { icon: f.slug === "goozz-paper" ? "Pencil" : "FileText" },
    try: { to: `/docs/fonts/${f.slug}`, label: "Type tester" }, source: `public/fonts/${f.slug}`,
  }));
  return [
    ...demos.map(demoEntry),
    ...blocks.map((b): MadeEntry => ({
      id: `block-${b.slug}`, category: "screens", title: b.title, tagline: TAGLINES[b.slug] ?? clip(firstSentence(b.description), 28),
      summary: clip(firstSentence(b.description), 140), art: BLOCK_ART[b.slug] ?? { icon: "Monitor" },
      try: { to: `/blocks/${b.slug}`, label: "Open it" }, source: `src/docs/examples/${b.example}.tsx`,
    })),
    {
      id: "spatial", category: "spatial", title: "Goozz Spatial", tagline: `${counts.spatialComponents} controls in 3D`, art: { icon: "Globe" },
      summary: `The kit as real meshes for 3D, VR and AR: ${counts.spatialComponents} spatial twins of the 2D components, one input model for desktop, VR ray and AR, and accessible DOM mirrors.`,
      try: { to: "/docs/spatial", label: "Explore Spatial" }, source: "src/spatial",
    },
    {
      id: "playground", category: "kits", title: "Playground", tagline: "Every demo in one place", art: { icon: "Play" },
      summary: "The original hub of every playable game, 3D / VR / AR scene and screen block, each with live source and a fullscreen toggle. It stays where it was.",
      try: { to: "/playground", label: "Open the Playground" }, source: "src/docs/pages/Playground.tsx",
    },
    {
      id: "game-kit", category: "kits", title: "Game Kit", tagline: `${counts.gameComponents} game components`, art: { icon: "InventoryBag" },
      summary: `${counts.gameComponents} components made for games: GameShell, inventory, collectible cards, world map, shop, perks, skill tree, quests, achievements, daily rewards, dialogue and moments. This page is built from them.`,
      try: { to: "/docs/game-ui", label: "See the Game Kit" }, source: "src/components/ui",
    },
    {
      id: "unity", category: "kits", title: "Unity UI Toolkit", tagline: "Tokens and classes in USS", art: { icon: "Wrench" },
      summary: "How the kit's tokens and class names map to Unity UI Toolkit (USS), so a Unity game can wear the same look.",
      try: { to: "/docs/unity", label: "Read the guide" }, source: "src/docs/pages/Unity.tsx",
    },
    {
      id: "palettes", category: "style", title: "Palettes", tagline: `${counts.palettes} palettes, one dark`, art: { icon: "Palette" },
      summary: `${counts.palettes} colour palettes (Village, Meadow, Lotus, River and the dark Lantern) on one set of colour roles. Switch with data-palette.`,
      try: { to: "/docs/palettes", label: "Try palettes" }, source: "src/tokens/tokens.json",
    },
    {
      id: "materials", category: "style", title: "Materials", tagline: "Plastic, Glass, Paper", art: { icon: "Droplet" },
      summary: `${counts.materials} materials for every component: soft Plastic, Liquid Glass and Paper, a coloured-pencil look. Switch with data-material.`,
      try: { to: "/docs/materials", label: "Try materials" }, source: "src/styles/paper.css",
    },
    ...fontEntries,
    {
      id: "icons", category: "style", title: "Goozz Icons", tagline: `${counts.icons} line icons`, art: { icon: "Sparkles" },
      summary: `${counts.icons} original line icons on Lucide's grid with lucide-react names and props, and a soft tint under the line in your palette's colours.`,
      try: { to: "/docs/icons", label: "Browse the gallery" }, source: "packages/goozz-ui-icons",
    },
    {
      id: "sound", category: "style", title: "UI Sound", tagline: "Procedural Web Audio", art: { icon: "Volume2" },
      summary: "Optional tactile cues (press, panel, drag, tick, success, error) synthesized with Web Audio: no sound files, with mute, volume and per-cue overrides.",
      try: { to: "/docs/sound", label: "Hear it" }, source: "src/components/ui/sound.tsx",
    },
    {
      id: "mcp", category: "agents", title: "MCP server", tagline: "@goozz-ui/mcp", art: { icon: "Terminal" },
      summary: "Gives an AI assistant the real docs: components, props, install commands and tokens, for Claude, Cursor, VS Code and other MCP clients.",
      try: { to: "/docs/mcp", label: "Set it up" }, source: "packages/goozz-ui-mcp",
    },
    {
      id: "skills", category: "agents", title: "Agent skill", tagline: "skills/goozz-ui", art: { icon: "QuestScroll" },
      summary: "A skill file that teaches an agent the one rule (the kit is the UI layer only), how to install it and how to look things up instead of inventing props.",
      docs: { to: "/docs/installation#agent-prompt", label: "Install prompt" }, source: "skills/goozz-ui",
    },
    {
      id: "agent-prompt", category: "agents", title: "One-prompt setup", tagline: "Paste, then build", art: { icon: "Code" },
      summary: "One prompt that sends an agent to llms.txt, where it detects your stack, picks the npm, shadcn or CSS path, installs and verifies with one sample.",
      try: { to: "/docs/installation#agent-prompt", label: "Copy the prompt" }, source: "src/docs/agent-prompt.ts",
    },
    {
      id: "video-launch", category: "video", title: LAUNCH_VIDEO.title, tagline: "37 s, made with the kit", art: { icon: "Play" },
      summary: "The launch film, rendered frame by frame from the kit's real CSS. Load it on this page without YouTube tracking until you press play.",
      try: { to: "/made-with-goozz#video", label: "Watch it here" }, source: "video/src/GoozzLaunch.tsx", external: { href: LAUNCH_VIDEO.url, label: "On YouTube" },
    },
    {
      id: "video-paper", category: "video", title: PAPER_VIDEO.title, tagline: "40 s of coloured pencil", art: { poster: PAPER_VIDEO.poster },
      summary: "The Paper material in motion, drawn by the kit's own pencil painter. It also plays on the home page.",
      try: { to: "/made-with-goozz#video", label: "Watch it here" }, docs: { to: "/docs/materials", label: "About Paper" }, source: "video/src/paper",
    },
  ];
}

/** Ids of each category, for the achievements. */
export const groupsOf = (entries: readonly MadeEntry[]): Record<MadeCategory, string[]> => {
  const out = Object.fromEntries(CATEGORIES.map((c) => [c.id, [] as string[]])) as Record<MadeCategory, string[]>;
  for (const e of entries) out[e.category].push(e.id);
  return out;
};

export const REPO = "https://github.com/goozz-ui/goozz-ui";
/** GitHub URL of a repo path: a file with an extension is a blob, anything else a tree. */
export const sourceUrl = (path: string, repo = REPO) => `${repo}/${/\.[a-z0-9]+$/i.test(path) ? "blob" : "tree"}/main/${path}`;
