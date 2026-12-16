import * as React from "react";
import * as THREE from "three";
import { Canvas, useThree } from "@react-three/fiber";
import { SpatialProvider, SpatialA11yMirror } from "../input";
import { XR, useGoozzXR } from "../xr";
import { SpatialSessionContext } from "../layer";
import { SpatialClock } from "../clock";
import { prefersReducedMotion } from "../material";
import { WorldArt, SpatialGround, type WorldPreset } from "../world-art";
import {
  SpatialGrab,
  SpatialBillboard,
  WorldHit,
  WorldOrigin,
} from "../world-input";
import {
  SpatialCamera,
  SpatialGlow, SpatialTrail, SpatialLOD,
  SpatialEnvironment,
  SpatialLighting,
  SpatialModel,
  SpatialPerformance,
  SpatialSurface,
  SpatialWeather,
  WorldContext,
} from "../world-render";
import {
  worldBudget,
  worldView,
  worldParticle,
  snapWorld,
  worldMaterials,
  type WorldQuality,
  type WorldCamera,
  type WorldMaterial,
  type WorldMood,
  type WorldWeather,
} from "../world-state";
import { Button } from "@/components/ui/button";

export type SpatialWorldProps = {
  preset?: WorldPreset | "cozy-village";
  quality?: WorldQuality;
  material?: WorldMaterial;
  mood?: WorldMood;
  camera?: WorldCamera | false;
  weather?: WorldWeather;
  comfort?: boolean;
  time?: number;
  adaptive?: boolean;
  children?: React.ReactNode;
  itemX?: number;
  onMove?: (x: number) => void;
};
function SpatialWorld({
  preset,
  quality = "balanced",
  material = preset === "paper-kingdom" ? "paper" : "clay",
  mood = preset === "paper-kingdom" ? "moonlight" : "morning",
  camera = "orbit",
  weather = "none",
  comfort,
  adaptive = true,
  time,
  children,
  itemX,
  onMove,
}: SpatialWorldProps) {
  const immersive = React.useContext(SpatialSessionContext);
  const width = useThree((s) => s.size.width);
  const quiet =
    comfort ?? (immersive || (time === undefined && prefersReducedMotion()));
  const content = (
    <WorldContext.Provider
      value={{
        quality: width < 600 || immersive ? "low" : quality,
        material,
        comfort: quiet,
      }}
    >
      {adaptive && time === undefined && <SpatialPerformance />}
      <SpatialEnvironment mood={mood} />
      {camera && !immersive && <SpatialCamera preset={camera} />}
      {preset && (
        <WorldArt
          preset={preset === "cozy-village" ? "forest-cottage" : preset}
          itemX={itemX}
          onMove={onMove}
        />
      )}
      {children}
      {weather !== "none" && <SpatialWeather type={weather} />}
    </WorldContext.Provider>
  );
  return time === undefined ? (
    content
  ) : (
    <SpatialClock time={time}>{content}</SpatialClock>
  );
}
function SpatialDiorama({
  preset = "forest-cottage",
  ...props
}: SpatialWorldProps) {
  return <SpatialWorld preset={preset} {...props} />;
}

export type SpatialStageProps = {
  mode?: "auto" | "desktop" | "vr" | "ar";
  children: React.ReactNode;
  fallback?: React.ReactNode;
  height?: React.CSSProperties["height"];
  teleport?: boolean;
};
function SpatialStage({
  mode = "auto",
  height = 480,
  children,
  teleport = false,
  fallback = "WebGL is unavailable.",
}: SpatialStageProps) {
  const { store, xrState, enterAR, enterVR, exitXR } = useGoozzXR();
  const session = xrState.sessionMode;
  const ar = session === "immersive-ar",
    vr = session === "immersive-vr";
  const root = React.useRef<THREE.Group>(null);
  const [reset, setReset] = React.useState(0);
  const [ready, setReady] = React.useState(false);
  React.useEffect(() => setReady(true), []);
  return (
    <SpatialProvider mode={ar ? "ar" : vr ? "vr" : "desktop"}>
      <div style={{ height, width: "100%", touchAction: "none" }}>
        {ready && (
          <Canvas
            shadows
            dpr={[1, 1.5]}
            gl={{ alpha: true }}
            camera={{ position: [2, 3, 5], fov: 42 }}
            fallback={fallback}
          >
            <XR store={store}>
              <SpatialSessionContext.Provider value={ar || vr}>
                {vr && <WorldOrigin reset={reset} teleport={teleport} />}
                {ar && <WorldHit root={root} reset={reset} />}
                <group
                  ref={root}
                  visible={!ar}
                  position={[0, vr ? 0.75 : 0, 0]}
                  scale={ar ? 0.16 : vr ? 0.65 : 1}
                >
                  {children}
                </group>
              </SpatialSessionContext.Provider>
            </XR>
          </Canvas>
        )}
      </div>
      <SpatialA11yMirror />
      {ar || vr ? (
        <>
          <Button onClick={() => setReset((n) => n + 1)}>
            {ar ? "Reposition" : "Recenter"}
          </Button>
          <Button onClick={() => void exitXR()}>Exit XR</Button>
        </>
      ) : (
        <>
          {(mode === "auto" || mode === "vr") && xrState.supportedVR && (
            <Button onClick={() => void enterVR()}>Enter VR</Button>
          )}
          {(mode === "auto" || mode === "ar") && xrState.supportedAR && (
            <Button onClick={() => void enterAR()}>Enter AR</Button>
          )}
          {xrState.error && <span role="status">{xrState.error}</span>}
        </>
      )}
    </SpatialProvider>
  );
}
export { SpatialWorld, SpatialStage, SpatialDiorama, SpatialCamera, SpatialEnvironment, SpatialLighting, SpatialPerformance, SpatialModel, SpatialSurface, SpatialWeather, SpatialGrab, SpatialBillboard, SpatialGround, SpatialGlow, SpatialTrail, SpatialLOD, worldView, worldBudget, worldParticle, worldMaterials, snapWorld };
export type {
  WorldPreset,
  WorldQuality,
  WorldCamera,
  WorldMaterial,
  WorldMood,
  WorldWeather,
};
