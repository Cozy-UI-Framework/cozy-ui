var e=`import * as React from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { Vector2 } from "three";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { SSAOPass } from "three/examples/jsm/postprocessing/SSAOPass.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { WorldContext } from "./world-render";

/** Mount once in a desktop canvas. Owns the render pass while mounted. */
export function SpatialEffects({
  bloom = 0.23,
  occlusion = true,
}: {
  bloom?: number;
  occlusion?: boolean;
}) {
  const { gl, camera, scene, size, viewport } = useThree();
  const { quality, comfort } = React.useContext(WorldContext);
  const composer = React.useRef<EffectComposer | null>(null);
  const enabled =
    quality !== "low" && !comfort && size.width >= 600 && !gl.xr.isPresenting;
  React.useEffect(() => {
    if (!enabled) return;
    const fx = new EffectComposer(gl);
    fx.setPixelRatio(viewport.dpr);
    fx.setSize(size.width, size.height);
    // SSAO multiplies the colour buffer, so the scene must be drawn first.
    fx.addPass(new RenderPass(scene, camera));
    if (occlusion) {
      const ao = new SSAOPass(scene, camera, size.width, size.height, 12);
      ao.kernelRadius = 5;
      ao.minDistance = 0.003;
      ao.maxDistance = 0.12;
      fx.addPass(ao);
    }
    if (bloom > 0)
      fx.addPass(
        new UnrealBloomPass(
          new Vector2(size.width, size.height),
          Math.min(bloom, 2),
          0.28,
          0.78,
        ),
      );
    fx.addPass(new OutputPass());
    composer.current = fx;
    return () => {
      composer.current = null;
      for (const p of fx.passes) p.dispose();
      fx.dispose();
    };
  }, [
    enabled,
    bloom,
    occlusion,
    camera,
    scene,
    gl,
    size.width,
    size.height,
    viewport.dpr,
  ]);
  useFrame((_, dt) => {
    if (enabled && composer.current && !gl.xr.isPresenting)
      composer.current.render(dt);
    else gl.render(scene, camera);
  }, 1);
  return null;
}
`;export{e as default};