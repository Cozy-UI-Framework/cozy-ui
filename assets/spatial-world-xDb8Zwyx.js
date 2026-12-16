var e=`import { SpatialLabel } from "./spatial-label";
import { SpatialWindow } from "../window";
import { useGoozzSpatialTheme } from "../theme";
import type { WorldPoint } from "../world-state";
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
  SpatialGlow,
  SpatialTrail,
  SpatialLOD,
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
  profileBase?: string;
};
function SpatialStage({
  mode = "auto",
  height = 480,
  children,
  teleport = false,
  profileBase,
  fallback = "WebGL is unavailable.",
}: SpatialStageProps) {
  const { store, xrState, enterAR, enterVR, exitXR } = useGoozzXR(profileBase);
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
function SpatialAnchor({
  position,
  children,
  rotation,
}: {
  position: WorldPoint;
  rotation?: WorldPoint;
  children: React.ReactNode;
}) {
  return (
    <group position={position} rotation={rotation}>
      {children}
    </group>
  );
}
function SpatialDock({
  children,
  spacing = 0.28,
}: {
  children: React.ReactNode;
  spacing?: number;
}) {
  const items = React.Children.toArray(children);
  return (
    <group>
      {items.map((item, i) => (
        <group
          key={React.isValidElement(item) ? item.key ?? i : i}
          position={[(i - (items.length - 1) / 2) * spacing, 0, 0]}
        >
          {item}
        </group>
      ))}
    </group>
  );
}
function SpatialInteractionHint({
  text,
  position,
}: {
  text: string;
  position: WorldPoint;
}) {
  return (
    <SpatialBillboard position={position}>
      <SpatialLabel text={text} facing="fixed" occlusion="fade" />
    </SpatialBillboard>
  );
}
function SpatialWorkspace({
  position = [0, 1.3, -1.6],
  children,
  dock,
  ...windowProps
}: React.ComponentProps<typeof SpatialWindow> & {
  position?: WorldPoint;
  dock?: React.ReactNode;
}) {
  const each = useGoozzSpatialTheme().px(1);
  return (
    <SpatialAnchor position={position}>
      <SpatialWindow {...windowProps}>{children}</SpatialWindow>
      {dock && (
        <group
          position={[
            0,
            (-windowProps.size.height * (windowProps.unit ?? each)) / 2 - 0.15,
            0.05,
          ]}
        >
          <SpatialDock>{dock}</SpatialDock>
        </group>
      )}
    </SpatialAnchor>
  );
}

export { SpatialWorld, SpatialWorkspace, SpatialDock, SpatialAnchor, SpatialInteractionHint, SpatialStage, SpatialDiorama, SpatialCamera, SpatialEnvironment, SpatialLighting, SpatialPerformance, SpatialModel, SpatialSurface, SpatialWeather, SpatialGrab, SpatialBillboard, SpatialGround, SpatialGlow, SpatialTrail, SpatialLOD, worldView, worldBudget, worldParticle, worldMaterials, snapWorld };
export type {
  WorldPreset,
  WorldQuality,
  WorldCamera,
  WorldMaterial,
  WorldMood,
  WorldWeather,
};
`;export{e as default};