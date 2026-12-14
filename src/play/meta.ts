// Titles and descriptions of the store's pages (client navigation and the prerender read the same function).
import type { PlayItem } from "./data/inventory";
import { SHELVES } from "./data/inventory";

export type PlayMeta = { title: string; description: string };

/** The store's indexable routes, relative to PLAY_BASE: "/", "/collection", "/how-to" and "/<item id>". */
export const playRoutes = (items: readonly PlayItem[]) => ["/", "/how-to", "/collection", ...items.map((i) => `/${i.id}`)];

/** The player routes ("/<item id>/play"), one per game or app. They are prerendered (so a direct visit works) but noindex and not in the sitemap. */
export const playerRoutes = (items: readonly PlayItem[]) => items.filter((i) => i.game).map((i) => `/${i.id}/play`);

/** The item id of a player route ("/tiny-farm/play" -> "tiny-farm"), else null. */
export const playerIdOf = (path: string): string | null => path.match(/^\/([a-z0-9-]+)\/play$/)?.[1] ?? null;

export function playMeta(path: string, items: readonly PlayItem[]): PlayMeta {
  if (path === "/") return { title: "Goozz Play: everything made with Goozz", description: `A game-store style showcase of finished things made with Goozz UI: ${items.length} games, apps and films, all free and open source. Play them, collect them, learn how to use Goozz UI yourself.` };
  if (path === "/how-to") return { title: "How to use Goozz · Goozz Play", description: "Install Goozz UI with npm, the shadcn registry, plain CSS, Goozz Icons, the MCP server or one AI-agent prompt, then theme it with materials, palettes and --gz-* tokens. Verified code samples for people and agents." };
  if (path === "/collection") return { title: "Your collection · Goozz Play", description: "Your Goozz Play progress: items collected, achievements, rank and the getting-started quest. Saved on your device only." };
  const playing = playerIdOf(path);
  if (playing) {
    const game = items.find((i) => i.id === playing && i.game);
    if (game) return { title: `Play ${game.title} · Goozz Play`, description: `Play ${game.title} in your browser, in fullscreen if you like: ${game.pitch}` };
  }
  const item = items.find((i) => `/${i.id}` === path);
  if (item) return { title: `${item.title} · Goozz Play`, description: `${item.pitch} ${SHELVES.find((s) => s.id === item.category)!.title}: free and open source (MIT).` };
  return { title: "Not found · Goozz Play", description: "That page is not in the Goozz Play store." };
}
