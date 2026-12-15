import { playHref } from "../../play/config";
import { STORE_DEMOS } from "../../play/data/inventory";
import { blocks, demos, example, SPATIAL_DEMOS } from "../content";
import { Preview } from "../site/Preview";

/** Demo games (/demos/...) and blocks (/blocks/...): one example, full width. */
export function ExamplePage({ path }: { path: string }) {
  const demo = demos.find((d) => `/demos/${d.slug}` === path);
  if (demo) {
    return (
      <>
        <h1 className="doc-h1">{demo.title}</h1>
        <p className="doc-lead">{demo.description}</p>
        <Preview play={STORE_DEMOS.some((id) => id === demo.slug) ? playHref(`/${demo.slug}/play`) : undefined} key={demo.slug} ex={example(demo.example)} stageClassName={SPATIAL_DEMOS.has(demo.slug) ? "doc-stage--flush" : undefined} />
        <p className="doc-note mt-6">Open Code to copy the example or Inspect to adjust the stage and appearance.</p>
      </>
    );
  }
  const block = blocks.find((b) => `/blocks/${b.slug}` === path)!;
  return (
    <>
      <h1 className="doc-h1">{block.title}</h1>
      <p className="doc-lead">{block.description}</p>
      <Preview ex={example(block.example)} stageClassName="doc-stage--flush" />
    </>
  );
}
