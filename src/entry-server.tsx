import { StrictMode } from "react";
import { renderToString } from "react-dom/server";
import { prerenderToNodeStream } from "react-dom/static";
import { App } from "@/docs/App";

export { pages, SITE, COMPONENT_SECTIONS, GAME_SECTIONS, GAME_COMPONENTS, SPATIAL_SECTIONS, SPATIAL_COMPONENTS, components, blocks, demos, REGISTRY_NAMESPACE, REGISTRY_URL, example, exampleFile, loadUiSource, sourceFilePath } from "@/docs/content";
export { FONT_FAMILIES } from "@/docs/fonts";
export { faq } from "@/docs/pages/Home";
export { AGENT_PROMPT, AGENT_PROCEDURE, AGENT_PALETTES, AGENT_MATERIALS } from "@/docs/agent-prompt";
export { ICON_COUNT } from "@/docs/pages/home/icon-count";
export { ITEMS as PLAY_ITEMS } from "@/play/data/source";
export { playMeta, playRoutes, playerRoutes, playerIdOf } from "@/play/meta";
export { PLAY_BASE, PLAY_ORIGIN, playUrl, docsUrl } from "@/play/config";
export { SHELVES as PLAY_SHELVES, sourceUrl as playSourceUrl, LAUNCH_VIDEO, PAPER_VIDEO, AEGON_VIDEO } from "@/play/data/inventory";
export { installPaths, QUEST_STEPS, DEEPER } from "@/play/data/howto";
export { default as tokens } from "@/tokens/tokens.json";

const app = (path: string) => (
  <StrictMode>
    <App path={path} />
  </StrictMode>
);

/** Renders a route to complete HTML. The first pass waits for every lazy page and example to load;
 *  the second renders synchronously, so the content is inline (not a streamed, script-revealed boundary)
 *  and readable by crawlers that don't run JavaScript. */
export async function render(path: string) {
  const { prelude } = await prerenderToNodeStream(app(path));
  for await (const _ of prelude) void _; // drain
  return renderToString(app(path));
}
