import * as React from "react";
import {
  SpatialStage,
  SpatialDiorama,
} from "../spatial/components/spatial-world";
import { parseScene } from "./schema";
export function SpatialDocument({
  document,
  ...props
}: { document: unknown } & Omit<
  React.ComponentProps<typeof SpatialStage>,
  "children" | "mode"
>) {
  const d = parseScene(document),
    world = d.children[0];
  if (world.type !== "World") throw Error("Expected a spatial, AR or VR scene");
  return (
    <SpatialStage
      mode={d.surface === "ar" || d.surface === "vr" ? d.surface : "desktop"}
      {...props}
    >
      <SpatialDiorama preset={world.preset} />
    </SpatialStage>
  );
}
