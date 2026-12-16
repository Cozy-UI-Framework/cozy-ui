import * as React from "react";
import { createRoot } from "react-dom/client";
import { SpatialDocument } from "../src/creative/spatial";
import { getRecipe } from "../src/creative/recipes";
import {
  SpatialStage,
  SpatialDiorama,
} from "../src/spatial/components/spatial-world";
import { SpatialEffects } from "../src/spatial/world-effects";

const root = createRoot(document.querySelector("main")!);
Object.assign(window, {
  show(surface: "spatial" | "ar" | "vr" | "effects") {
    root.render(
      surface === "effects" ? (
        <SpatialStage mode="desktop" height={360}>
          <SpatialDiorama
            comfort={false}
            adaptive={false}
            time={1}
            camera="isometric"
          >
            <SpatialEffects />
          </SpatialDiorama>
        </SpatialStage>
      ) : (
        <SpatialDocument height={360} document={getRecipe(surface).scene} />
      ),
    );
  },
});
