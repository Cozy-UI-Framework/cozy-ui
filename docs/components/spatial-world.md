# Spatial World

Build a miniature world from a preset or supply your own meshes. SpatialStage owns the canvas, accessible control mirror and optional XR session. SpatialWorld and SpatialDiorama run inside an existing canvas. The demos share the docs XR host.

Docs: https://www.goozz.io/docs/components/spatial-world/

Install: `npx shadcn@latest add goozz-ui/goozz-ui/spatial-world`

### Usage

```tsx
import { SpatialStage, SpatialDiorama } from "@goozz-ui/ui/spatial"

<SpatialStage mode="auto">
  <SpatialDiorama preset="forest-cottage" mood="golden-hour" weather="leaves" />
</SpatialStage>
```

### Props

| Prop | Type | Default | Description |
|---|---|---|---|
| preset | `forest-cottage \| paper-kingdom \| toy-workshop \| tea-room` | – | SpatialDiorama defaults to the cottage. Omit on SpatialWorld for an empty stage with lighting. |
| camera | `orbit \| slow-orbit \| cinematic \| isometric \| follow \| false` | `orbit` | Disable for an external camera. Use SpatialCamera with target for tracking. Isometric uses a perspective lens at an isometric angle. |
| material | `paper \| clay \| plastic \| metal \| fabric \| glass \| wood` | `clay` | Default SpatialSurface finish. Explicit part finishes override it. |
| weather | `leaves \| snow \| rain \| fireflies \| burst \| none` | `none` | Instanced field. Set time in seconds to seek, or use SpatialWeather with seed and at. |
| mood | `morning \| golden-hour \| moonlight` | `morning` | Palette lighting, fog and shadows. Enable shadows on a custom canvas. |
| quality | `low \| balanced \| high` | `balanced` | Caps geometry, particles, shadows and adaptive pixel ratio. Small screens and immersive sessions use low. |
| mode | `desktop \| vr \| ar \| auto` | `auto` | SpatialStage offers supported entry buttons. In AR aim at a tracked surface and select to place. Select again to reposition. |
| comfort | `boolean` | – | Freeze automatic motion. Defaults on in immersive sessions. Pass time for deterministic desktop frames. |

SpatialStage requires a secure WebXR context and a user gesture to enter XR. The desktop canvas remains available when XR is unavailable. Enable teleport on SpatialStage for VR landing rings. Test on your target headset.

Use SpatialGrab with a controlled position and onMove to drag on a horizontal plane. Supply a keyboard alternative. SpatialBillboard faces the camera.

Wrap SpatialModel in Suspense while loading a GLB. Its optional material replaces PBR response and retains base colour and texture.

### Example

```tsx
import * as React from "react";
import { SpatialDiorama } from "@/spatial";
import { SpatialDemoFrame } from "@/docs/spatial/demo-stage";
import { Button } from "@/components/ui/button";
const scenes = [
  ["forest-cottage", "Cozy Cottage", "golden-hour", "leaves", "clay"],
  ["paper-kingdom", "Paper Kingdom", "moonlight", "snow", "paper"],
  ["toy-workshop", "Toy Workshop", "morning", "none", "plastic"],
  ["tea-room", "VR Tea Room", "golden-hour", "fireflies", "wood"],
] as const;
export default function SpatialWorldDemo() {
  const [index, setIndex] = React.useState(0);
  const [preset, title, mood, weather, material] = scenes[index];
  const [x, setX] = React.useState(0.56);
  const [moving, setMoving] = React.useState(false);
  return (
    <SpatialDemoFrame
      title={title}
      phoneLayout
      camera={{ position: [1.8, 2.8, 4.65], fov: 42, fixedLens: true }}
      target={[0, 0.52, 0]}
      orbit={{ enabled: !moving, minDistance: 2, maxDistance: 14 }}
      status={title + " · " + material}
      primary={
        <Button onClick={() => setIndex((index + 1) % 4)}>Next scene</Button>
      }
      controls={
        <div className="flex flex-wrap gap-2">
          {scenes.map((s, i) => (
            <Button
              key={s[0]}
              aria-pressed={i === index}
              onClick={() => setIndex(i)}
            >
              {s[1]}
            </Button>
          ))}
          <Button onClick={() => setMoving(!moving)}>
            {moving ? "Manual camera" : "Slow orbit"}
          </Button>
          {index >= 2 && (
            <Button onClick={() => setX(-x)}>
              {index === 2 ? "Move block" : "Move cup"}
            </Button>
          )}
        </div>
      }
    >
      <SpatialDiorama
        preset={preset}
        mood={mood}
        material={material}
        weather={weather}
        camera={moving ? "slow-orbit" : false}
        itemX={x}
        onMove={setX}
      />
    </SpatialDemoFrame>
  );
}
```

### Source (spatial/components/spatial-world.tsx)

```tsx
import { SpatialLabel } from "./spatial-label";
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
```

npm: `import { SpatialWorld, SpatialWorkspace, SpatialDock, SpatialAnchor, SpatialInteractionHint, SpatialStage, SpatialDiorama, SpatialCamera, SpatialEnvironment, SpatialLighting, SpatialPerformance, SpatialModel, SpatialSurface, SpatialWeather, SpatialGrab, SpatialBillboard, SpatialGround, SpatialGlow, SpatialTrail, SpatialLOD, worldView, worldBudget, worldParticle, worldMaterials, snapWorld } from "@goozz-ui/ui/spatial"` (after `npm install @goozz-ui/ui three @react-three/fiber @react-three/xr`, `import "@goozz-ui/ui/fonts.css"` and `import "@goozz-ui/ui/styles.css"`, or `"@goozz-ui/ui/goozz.css"` on Tailwind CSS v4).
