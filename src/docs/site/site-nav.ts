// The site's top navigation and the icons of the sidebar's labels, as plain data. Header.tsx (desktop menus),
// Sidebar.tsx (the phone drawer's "Browse" list and the section icons) and nav-icons.tsx (name → component) read it.
// Dependency-free: tests/site-nav.test.mjs loads it without node_modules. Icons are named as in @goozz-ui/icons
// (lucide-react names); the test checks every name is exported by packages/goozz-ui-icons.
import { FONT_FAMILIES } from "../fonts";

/** The area of the site a path belongs to: it picks the highlighted top-nav group and the sidebar's groups. */
export type SiteArea = "home" | "docs" | "components" | "game" | "spatial" | "theming" | "fonts" | "made" | "playground";

export type NavLink = { to: string; label: string; icon: string; /** One short line under the label in the menu. */ hint?: string };
export type NavGroupMenu = { id: string; label: string; icon: string; /** Areas that light this group up. */ areas: SiteArea[]; items: NavLink[] };
export type NavTopLink = { id: string; label: string; icon: string; areas: SiteArea[]; to: string };
export type NavEntry = NavGroupMenu | NavTopLink;

export const isNavMenu = (e: NavEntry): e is NavGroupMenu => "items" in e;

/** The icon of each font family's menu item (a new family falls back to FileText). */
const FONT_ICONS: Record<string, string> = { "goozz-sans": "FileText", "goozz-paper": "QuestScroll" };

const THEMING_PATHS = ["/docs/palettes", "/docs/materials", "/docs/motion", "/docs/tokens", "/docs/icons", "/docs/sound"];

/** Where a path stands. `gameComponents` is GAME_COMPONENTS of content.ts (passed in so this module stays dependency-free). */
export function siteArea(path: string, gameComponents: readonly string[]): SiteArea {
  if (path === "/") return "home";
  const compSlug = path.startsWith("/docs/components/") ? path.slice("/docs/components/".length) : "";
  if (path === "/docs/spatial" || compSlug.startsWith("spatial-")) return "spatial";
  if (path === "/docs/game-ui" || path === "/docs/unity" || (compSlug !== "" && gameComponents.includes(compSlug))) return "game";
  if (compSlug !== "") return "components";
  if (path === "/made-with-goozz") return "made";
  if (path === "/playground" || path.startsWith("/demos") || path.startsWith("/blocks")) return "playground";
  if (path === "/docs/fonts" || path.startsWith("/docs/fonts/")) return "fonts";
  if (THEMING_PATHS.includes(path)) return "theming";
  return "docs";
}

/**
 * The top navigation, in reading order: five menus. Every destination of the old flat bar (Docs,
 * Components, Game Kit, Spatial, Made with Goozz (the Playground lives under it), Palettes, Fonts) is in it, with the rest of the theming pages and each
 * font family beside them.
 */
export const SITE_NAV: NavEntry[] = [
  {
    id: "docs", label: "Docs", icon: "QuestScroll", areas: ["docs"],
    items: [
      { to: "/docs", label: "Introduction", icon: "Sprout", hint: "What Goozz UI is" },
      { to: "/docs/installation", label: "Installation", icon: "Download", hint: "npm, shadcn registry, CSS" },
      { to: "/docs/mcp", label: "MCP server", icon: "Terminal", hint: "The docs for AI assistants" },
    ],
  },
  {
    id: "components", label: "Components", icon: "LayoutDashboard", areas: ["components", "game", "spatial"],
    items: [
      { to: "/docs/components/button", label: "Core components", icon: "Grid3x3", hint: "Forms, overlays, data, motion" },
      { to: "/docs/game-ui", label: "Game Kit", icon: "Gamepad2", hint: "Inventory, quests, shops, moments" },
      { to: "/docs/spatial", label: "Spatial (3D / VR / AR)", icon: "Globe", hint: "The kit on React Three Fiber" },
      { to: "/docs/unity", label: "Unity UI Toolkit", icon: "Wrench", hint: "Tokens and classes in USS" },
    ],
  },
  {
    id: "theming", label: "Theming", icon: "Palette", areas: ["theming"],
    items: [
      { to: "/docs/palettes", label: "Palettes", icon: "Palette", hint: "Five palettes, Lantern is dark" },
      { to: "/docs/materials", label: "Materials", icon: "Droplet", hint: "Plastic, Liquid Glass, Paper" },
      { to: "/docs/motion", label: "Motion", icon: "Zap", hint: "Springy motion, reduced motion" },
      { to: "/docs/tokens", label: "Tokens", icon: "Coin", hint: "Radius, depth, spacing, type" },
      { to: "/docs/icons", label: "Icons", icon: "Sparkles", hint: "Goozz Icons, lucide names" },
      { to: "/docs/sound", label: "UI Sound", icon: "Volume2", hint: "Procedural Web Audio cues" },
    ],
  },
  {
    id: "fonts", label: "Fonts", icon: "Pencil", areas: ["fonts"],
    items: [
      { to: "/docs/fonts", label: "All fonts", icon: "List", hint: "The Goozz font kit" },
      ...FONT_FAMILIES.map((f) => ({ to: `/docs/fonts/${f.slug}`, label: f.name, icon: FONT_ICONS[f.slug] ?? "FileText", hint: f.kind })),
    ],
  },
  {
    id: "made", label: "Made with Goozz", icon: "Trophy", areas: ["made", "playground"],
    items: [
      { to: "/made-with-goozz", label: "Made with Goozz", icon: "Trophy", hint: "Everything built with the kit" },
      { to: "/made-with-goozz#how-to", label: "How to use Goozz", icon: "QuestScroll", hint: "For people and AI agents" },
      { to: "/playground", label: "Playground", icon: "Play", hint: "Games, 3D scenes, game screens" },
    ],
  },
];

/** Every path the top navigation links to. */
export const siteNavPaths = (nav: NavEntry[] = SITE_NAV) => nav.flatMap((e) => (isNavMenu(e) ? e.items.map((i) => i.to) : [e.to]));

/** The top-nav entry an area lights up, if any (the home page lights none). */
export const activeNavId = (area: SiteArea, nav: NavEntry[] = SITE_NAV) => nav.find((e) => e.areas.includes(area))?.id;

/** Icons of the sidebar's group headings (h4) and section labels (h5). A label not listed takes SIDEBAR_ICON_FALLBACK. */
export const SIDEBAR_ICONS: Record<string, string> = {
  // groups
  "Getting started": "Sprout",
  "Fonts": "Pencil",
  "Core components": "LayoutDashboard",
  "Game kit": "Gamepad2",
  "Spatial (3D / VR / AR)": "Globe",
  "Theming": "Palette",
  "Made with Goozz": "Trophy",
  "Playground": "Play",
  // core component sections (the Spatial sections reuse these titles)
  "Components": "Grid3x3",
  "Forms": "SlidersHorizontal",
  "Simulation & controls": "Activity",
  "Layout": "Columns3",
  "Overlays": "PanelLeft",
  "Feedback": "Bell",
  "Data display": "Table",
  "Navigation": "Compass",
  "Motion & video": "Zap",
  "Props & camera": "Camera",
  // game kit sections
  "Items": "InventoryBag",
  "Characters and progression": "SkillNode",
  "Quests and goals": "QuestScroll",
  "World": "Map",
  "Farm and time": "Sprout",
  "Story and screens": "MessageCircle",
  "Moments": "Sparkles",
  "Economy": "Coin",
  "Social": "Users",
  "Screens": "Monitor",
  "Engines": "Wrench",
  // playground sections
  "3D / VR / AR & Simulation": "Globe",
  "Camera and parallax": "Camera",
  "Playable games": "Trophy",
  "Game screens": "Monitor",
};
export const SIDEBAR_ICON_FALLBACK = "Sparkle";
export const sidebarIcon = (label: string) => SIDEBAR_ICONS[label] ?? SIDEBAR_ICON_FALLBACK;

/** Every icon name this module uses. */
export const siteNavIconNames = () => [
  ...new Set([
    ...SITE_NAV.flatMap((e) => [e.icon, ...(isNavMenu(e) ? e.items.map((i) => i.icon) : [])]),
    ...Object.values(SIDEBAR_ICONS),
    SIDEBAR_ICON_FALLBACK,
  ]),
];
