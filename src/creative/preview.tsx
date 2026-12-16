import * as React from "react";
import {
  GameShell,
  GameShellStage,
  GameShellHud,
} from "../components/ui/game-shell";
import { Dashboard, MetricCard } from "../components/ui/dashboard";
import { Button } from "../components/ui/button";
import {
  Artboard,
  DecorativeFrame,
  Pattern,
  TypographyLockup,
  Seal,
  Ribbon,
  AssetSlot,
  useArtboard,
} from "./artwork";
import { Composition, Sequence, CaptionTrack } from "./video";
import { parseScene, type SceneNode } from "./schema";
export type Bindings = {
  actions?: Record<string, () => void>;
  assets?: Record<string, string>;
};
function Picture({ src }: { src: string }) {
  const b = useArtboard(),
    s = b.short * 0.42;
  return (
    <AssetSlot
      src={src}
      width={s}
      height={s}
      x={(b.width - s) / 2}
      y={b.height * 0.43 - s / 2}
    />
  );
}
function renderNodes(nodes: SceneNode[], bindings: Bindings): React.ReactNode {
  return nodes.map((n, i) => {
    switch (n.type) {
      case "Group":
        return (
          <React.Fragment key={i}>
            {renderNodes(n.children, bindings)}
          </React.Fragment>
        );
      case "Pattern":
        return <Pattern key={i} />;
      case "Frame":
        return <DecorativeFrame key={i} />;
      case "Title":
        return <TypographyLockup key={i} title={n.text} />;
      case "Ribbon":
        return <Ribbon key={i} text={n.text} />;
      case "Seal":
        return <Seal key={i} text={n.text} />;
      case "Caption":
        return <CaptionTrack key={i} cues={[n]} />;
      case "Cut":
        return (
          <Sequence key={i} from={n.from} until={n.until}>
            {renderNodes(n.children, bindings)}
          </Sequence>
        );
      case "Image": {
        const src = bindings.assets?.[n.asset];
        if (
          typeof src !== "string" ||
          src.length > 6_000_000 ||
          !/^data:image\/(png|webp|jpeg);base64,[a-z0-9+/=]+$/i.test(src)
        )
          throw Error("Missing or invalid embedded asset: " + n.asset);
        return <Picture key={i} src={src} />;
      }
      case "Metric":
        return <MetricCard key={i} label={n.label} value={n.value} />;
      case "Action": {
        const fn = bindings.actions?.[n.action];
        if (typeof fn !== "function")
          throw Error("Missing action: " + n.action);
        return (
          <Button key={i} onClick={() => fn()}>
            {n.label}
          </Button>
        );
      }
      case "World":
        throw Error("Use SpatialDocument from @goozz-ui/ui/creative/spatial");
    }
  });
}
export function ScenePreview({
  document,
  frame = 0,
  label,
  ...bindings
}: Bindings & { document: unknown; frame?: number; label: string }) {
  const d = parseScene(document);
  if (d.surface === "video" && frame >= d.frames!)
    throw RangeError("Frame outside composition");
  const nodes = renderNodes(d.children, bindings);
  if (d.surface === "app")
    return <Dashboard aria-label={label}>{nodes}</Dashboard>;
  if (d.surface === "game")
    return (
      <GameShell>
        <GameShellStage label={label}>
          <GameShellHud>{nodes}</GameShellHud>
        </GameShellStage>
      </GameShell>
    );
  const board = (
    <Artboard
      format={d.format}
      material={d.material}
      palette={d.palette}
      label={label}
    >
      {nodes}
    </Artboard>
  );
  return d.surface === "video" ? (
    <Composition frame={frame} fps={d.fps}>
      {board}
    </Composition>
  ) : (
    board
  );
}
