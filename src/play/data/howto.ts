// The "How to use Goozz" section as data: the install paths, the quest steps and the code samples. The page and its
// tests read it; every import and attribute in a sample is checked against the real exports by
// tests/made-howto.test.mjs. Long texts that already exist elsewhere are NOT copied here: the agent prompt comes from
// agent-prompt.ts, the icons sentence from @goozz-ui/icons and the install procedure from llms.txt.
// Dependency-free.

export type InstallPath = { id: string; who: string; how: string; docs: { to: string; label: string } };

/** The install paths, as short commands. `ns` is the registry namespace (REGISTRY_NAMESPACE of content.ts). */
export const installPaths = (ns: string): InstallPath[] => [
  { id: "agent", who: "Any project, with an AI coding agent", how: "Paste the one-prompt setup below. The agent reads llms.txt, picks a path and installs.", docs: { to: "/docs/installation#agent-prompt", label: "Agent prompt" } },
  { id: "npm", who: "React 18 or 19 (Vite, Next.js, Remix), no Tailwind needed", how: "npm install @goozz-ui/ui", docs: { to: "/docs/installation#npm", label: "npm package" } },
  { id: "shadcn", who: "A shadcn/ui project with Tailwind CSS v4", how: `npx shadcn@latest add ${ns}/goozz-theme ${ns}/button`, docs: { to: "/docs/installation#shadcn", label: "shadcn registry" } },
  { id: "css", who: "Vue, Svelte, plain HTML", how: `<link rel="stylesheet" href="https://unpkg.com/@goozz-ui/ui/dist/goozz.css" />`, docs: { to: "/docs/installation#css", label: "CSS only" } },
  { id: "icons", who: "Icons only, or moving off lucide-react", how: "npm install @goozz-ui/icons", docs: { to: "/docs/icons", label: "Goozz Icons" } },
  { id: "mcp", who: "An AI assistant that should read the real docs", how: "claude mcp add goozz-ui -- npx -y @goozz-ui/mcp", docs: { to: "/docs/mcp", label: "MCP server" } },
];

export type CodeSample = { title: string; code: string };
export type QuestStep = { id: string; title: string; text: string; samples: CodeSample[]; docs: { to: string; label: string } };

export const SAMPLES = {
  install: { title: "Terminal", code: "npm install @goozz-ui/ui" },
  styles: { title: "src/main.tsx", code: `import "@goozz-ui/ui/fonts.css";\nimport "@goozz-ui/ui/styles.css"; // Tailwind CSS v4: import "@goozz-ui/ui/goozz.css" instead` },
  look: { title: "index.html", code: `<!-- Plastic is the default: no attribute. Materials: glass, paper, business (2D). Palettes: village, meadow, lotus, river, lantern (dark). -->\n<html data-material="glass" data-palette="lantern">` },
  component: { title: "Harvest.tsx", code: `import { Button, Progress } from "@goozz-ui/ui";\n\nexport function Harvest() {\n  return (\n    <>\n      <Button variant="reward">Harvest</Button>\n      <Progress value={60} tone="success" aria-label="Harvest progress" />\n    </>\n  );\n}` },
  icon: { title: "Terminal and Icon.tsx", code: `npm install @goozz-ui/icons\n\nimport { Sparkles } from "@goozz-ui/icons";\n\n<Sparkles size={24} />                // tint on, in your palette's colours\n<Sparkles size={24} tint={false} />   // a plain line icon` },
  gamekit: { title: "Card.tsx", code: `import { ItemCard, type CardData } from "@goozz-ui/ui";\n\nconst carp: CardData = {\n  id: "carp", name: "River Carp", rarity: "rare", type: "Fish · River",\n  footer: { number: "012/120", set: "Village Set" },\n};\n\nexport const Card = () => <ItemCard card={carp} flipOnClick />;` },
  tokens: { title: "styles.css", code: `.panel {\n  background: var(--gz-surface);\n  color: var(--gz-text);\n  border-radius: var(--gz-radius-md);\n}` },
  section: { title: "Theme one section", code: `<section data-material="paper" data-palette="village">\n  <!-- everything in here is Paper, in Village colours -->\n</section>` },
  fontsCss: { title: "src/main.tsx", code: `import "@goozz-ui/ui/fonts.css";` },
  fontFamily: { title: "styles.css", code: `body {\n  font-family: var(--gz-font-family);\n}` },
  sound: { title: "Sound.tsx", code: `import { Button, GoozzSoundProvider, useGoozzSound } from "@goozz-ui/ui";\n\nfunction Chime() {\n  const { play } = useGoozzSound();\n  return <Button onClick={(e) => play("press", e.currentTarget)}>Chime</Button>;\n}\n\nexport const App = () => (\n  <GoozzSoundProvider>\n    <Chime />\n  </GoozzSoundProvider>\n);` },
  spatial: { title: "Scene.tsx", code: `import { Canvas } from "@react-three/fiber";\nimport { SpatialProvider, SpatialA11yMirror, SpatialButton, SpatialOrbitControls } from "@goozz-ui/ui/spatial";\n\nexport const Scene = () => (\n  <SpatialProvider>\n    <Canvas camera={{ position: [0, 0.5, 2.2], fov: 38 }}>\n      <SpatialButton label="Test" variant="reward" position={[0, 0.3, 0]} onPress={() => {}} />\n      <SpatialOrbitControls />\n    </Canvas>\n    <SpatialA11yMirror />\n  </SpatialProvider>\n);` },
  mcp: { title: "Terminal", code: "claude mcp add goozz-ui -- npx -y @goozz-ui/mcp" },
  mcpJson: { title: "Other MCP clients (Cursor, VS Code, Claude Desktop)", code: `{ "goozz-ui": { "command": "npx", "args": ["-y", "@goozz-ui/mcp"] } }` },
} satisfies Record<string, CodeSample>;

export const QUEST_STEPS: QuestStep[] = [
  { id: "install", title: "Install the package", text: "One package holds the core components, the Game Kit, simulation controls, UI sound and the optional 3D / VR / AR subpath.", samples: [SAMPLES.install], docs: { to: "/docs/installation#npm", label: "Installation" } },
  { id: "styles", title: "Import the styles once", text: "In your root entry file, so every component gets its face, wall and shadow.", samples: [SAMPLES.styles], docs: { to: "/docs/installation#npm", label: "Installation" } },
  { id: "look", title: "Pick a material and a palette", text: "Two plain attributes, on the page or on any section.", samples: [SAMPLES.look], docs: { to: "/docs/materials", label: "Materials and palettes" } },
  { id: "component", title: "Render a component", text: "Components keep shadcn/ui's APIs, so Button, Progress, Dialog and the rest read the way you expect.", samples: [SAMPLES.component], docs: { to: "/docs/components/button", label: "Components" } },
  { id: "icon", title: "Add an icon", text: "Goozz Icons use lucide-react's names and props: swap the import line.", samples: [SAMPLES.icon], docs: { to: "/docs/icons", label: "Goozz Icons" } },
  { id: "gamekit", title: "Drop in a Game Kit piece", text: "Game components take plain data in and call you back with events out; your game keeps its own state.", samples: [SAMPLES.gamekit], docs: { to: "/docs/components/item-card", label: "Item Card" } },
  { id: "agent", title: "Hand it to an agent", text: "Give an AI assistant the real docs with the MCP server, or paste the one-prompt setup and let it do steps 1 to 6.", samples: [SAMPLES.mcp, SAMPLES.mcpJson], docs: { to: "/docs/mcp", label: "MCP server" } },
];

export const DEEPER: { to: string; label: string; text: string }[] = [
  { to: "/docs/installation", label: "Installation", text: "Every path, with the CSS-only and 3D / VR / AR setups." },
  { to: "/docs/components/button", label: "Components", text: "Every component with props, examples and source." },
  { to: "/docs/game-ui", label: "Game Kit", text: "Inventory, quests, shops, moments and more." },
  { to: "/docs/spatial", label: "Spatial (3D / VR / AR)", text: "The kit on React Three Fiber and WebXR." },
  { to: "/docs/tokens", label: "Tokens", text: "Radius, depth, spacing, type and motion as --gz-* variables." },
  { to: "/docs/motion", label: "Motion", text: "Springy motion and how reduced motion is honoured." },
];
