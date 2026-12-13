# Spatial Label

High-DPI 3D anchor pill pinned to objects in WebGL, VR and AR scenes. Supports camera billboarding or fixed orientation, deterministic occlusion rules (hide, fade or depth) when geometry blocks the view, status tones and click selection.

Docs: https://framework.solo.engineer/goozz-ui/docs/components/spatial-label/

Install: `npx shadcn@latest add goozz-ui/goozz-ui/spatial-label`

### Usage

```tsx
import { Canvas } from "@react-three/fiber"
import { SpatialLabel, SpatialOrbitControls } from "@0xtrou/goozz-ui/spatial"

<Canvas camera={{ position: [0.6, 0.9, 2.5], fov: 40 }}>
  {/* Mark solid scene meshes with userData.spatialOccluder for hide/fade occlusion */}
  <mesh position={[0, 0.45, 0]} userData={{ spatialOccluder: true }}>
    <boxGeometry args={[1, 0.9, 0.6]} />
    <meshStandardMaterial color="#c9a979" />
  </mesh>

  <SpatialLabel
    text="V-102"
    subtitle="5.8 bar · Open"
    position={[0, 0.8, 0.45]}
    facing="camera"
    occlusion="hide"
    tone="reward"
    selected={selectedId === "V-102"}
    onSelect={() => setSelectedId("V-102")}
  />
  <SpatialOrbitControls />
</Canvas>
```

### Props

| Prop | Type | Default | Description |
|---|---|---|---|
| text | `string` | – | Primary label text rendered on the Goozz pill. |
| subtitle | `string` | – | Optional second line for status, value or unit telemetry. |
| material | `"plastic" \| "glass"` | `inherits data-material` | Surface material: raised Goozz UI plastic pill or translucent frosted Liquid Glass capsule. |
| position / rotation | `[number, number, number]` | `[0, 0, 0]` | 3D anchor position and fixed-mode Euler rotation. |
| facing | `"camera" \| "fixed"` | `"camera"` | Billboard toward the active camera or stay locked to rotation. |
| occlusion | `"depth" \| "hide" \| "fade"` | `"hide"` | Depth-buffer occlusion, raycast hide behind spatialOccluder meshes, or fade to 22% opacity. |
| tone | `"surface" \| "primary" \| "reward" \| "success" \| "danger" \| "info"` | `"surface"` | Status dot and selected border accent tone from the active Goozz palette. |
| selected | `boolean` | `false` | Wears the 3px --gz-ring selection band of .gz-status[data-selected]. |
| width / height | `number` | `0.54 / auto` | Physical pill size in scene units (height auto-sizes for subtitle). |
| onSelect | `() => void` | – | Called when the user clicks or taps the 3D label. |

Set `userData={{ spatialOccluder: true }}` on machine housings or walls so `occlusion="hide"` and `occlusion="fade"` raycast cleanly against them.

Colors read from `--gz-*` CSS variables and update automatically across all five Goozz palettes including Lantern dark.

The pill follows the 2D `StatusIndicator` (`.gz-status`): a 12px jewel lamp in an outline ring, 8px before its label, set in the type of `.gz-status__label`. A selected label wears the same 3px `--gz-ring` band as `.gz-status[data-selected]`.

The text is the kit's font at `.gz-status__label` size and never wraps or squeezes. A line too wide for the pill, or a pair of lines too tall, shrinks in both directions alike.

### Example

```tsx
import * as React from "react";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { SpatialLabel, useGoozzSpatialColors, type SpatialLabelFacing, type SpatialLabelOcclusion } from "@/spatial";
import { DemoField, SpatialDemoFrame } from "@/docs/spatial/demo-stage";

function LabelScene({
  facing,
  occlusion,
  selected,
  onSelect,
}: {
  facing: SpatialLabelFacing;
  occlusion: SpatialLabelOcclusion;
  selected: string;
  onSelect: (id: string) => void;
}) {
  const colors = useGoozzSpatialColors();
  return (
    <>
      <color attach="background" args={[colors.page]} />
      <ambientLight intensity={0.78} />
      <hemisphereLight args={[colors.surfaceTop, colors.surfaceSunken, 0.55]} />
      <directionalLight position={[3, 4, 3.2]} intensity={1.1} castShadow />

      {/* Central machine housing marked as a spatialOccluder for hide/fade occlusion */}
      <mesh position={[0, 0.45, 0]} castShadow receiveShadow userData={{ spatialOccluder: true }}>
        <boxGeometry args={[0.96, 0.86, 0.62]} />
        <meshStandardMaterial color={colors.surfaceWall} roughness={0.5} />
      </mesh>
      <mesh position={[0, -0.02, 0]} receiveShadow>
        <boxGeometry args={[2.3, 0.08, 1.5]} />
        <meshStandardMaterial color={colors.surfaceSunken} roughness={0.75} />
      </mesh>

      <SpatialLabel
        text="V-101 Intake"
        subtitle="3.4 bar · Open"
        position={[-0.78, 0.72, 0.24]}
        facing={facing}
        occlusion={occlusion}
        tone="info"
        selected={selected === "V-101"}
        onSelect={() => onSelect("V-101")}
      />
      <SpatialLabel
        text="Pump Core"
        subtitle="5.8 bar · Active"
        position={[0, 0.78, 0.46]}
        facing={facing}
        occlusion={occlusion}
        tone="reward"
        selected={selected === "PUMP"}
        onSelect={() => onSelect("PUMP")}
      />
      <SpatialLabel
        text="V-103 Bypass"
        subtitle="Rear manifold"
        position={[0.76, 0.54, -0.34]}
        rotation={[0, Math.PI, 0]}
        facing={facing}
        occlusion={occlusion}
        tone="success"
        selected={selected === "V-103"}
        onSelect={() => onSelect("V-103")}
      />
    </>
  );
}


export default function SpatialLabelDemo() {
  const [facing, setFacing] = React.useState<SpatialLabelFacing>("camera");
  const [occlusion, setOcclusion] = React.useState<SpatialLabelOcclusion>("hide");
  const [selected, setSelected] = React.useState("PUMP");

  return (
    <SpatialDemoFrame
      controls={
        <>
          <DemoField label="Facing">
            <ToggleGroup type="single" value={facing} onValueChange={(v) => v && setFacing(v as SpatialLabelFacing)} aria-label="Label facing">
              <ToggleGroupItem value="camera">Camera</ToggleGroupItem>
              <ToggleGroupItem value="fixed">Fixed</ToggleGroupItem>
            </ToggleGroup>
          </DemoField>
          <DemoField label="Occlusion">
            <ToggleGroup type="single" value={occlusion} onValueChange={(v) => v && setOcclusion(v as SpatialLabelOcclusion)} aria-label="Occlusion mode">
              <ToggleGroupItem value="hide">Hide</ToggleGroupItem>
              <ToggleGroupItem value="fade">Fade</ToggleGroupItem>
              <ToggleGroupItem value="depth">Depth</ToggleGroupItem>
            </ToggleGroup>
          </DemoField>
        </>
      }
      status={`Selected: ${selected}`}
      camera={{ position: [0.65, 0.92, 2.55], fov: 40 }}
      target={[0, 0.48, 0]}
      orbit={{ minDistance: 1.6, maxDistance: 5.2 }}
    >
      <LabelScene facing={facing} occlusion={occlusion} selected={selected} onSelect={setSelected} />
    </SpatialDemoFrame>
  );
}
```

### Source (spatial/components/spatial-label.tsx)

```tsx
import * as React from "react";
import * as THREE from "three";
import { useFrame, useThree } from "@react-three/fiber";
import { spatialAccent, type GoozzSpatialMaterial, type SpatialAccent } from "../material";
import { SpatialDimContext } from "../materials";
import { fitText } from "../layout";
import { SpatialSurface } from "../surface";
import { SpatialText, useSpatialMeasure, type SpatialTextAnchor } from "../text";
import { useGoozzSpatialTheme } from "../theme";
import { paintLamp } from "../paint";

export type SpatialLabelFacing = "camera" | "fixed";
export type SpatialLabelOcclusion = "depth" | "hide" | "fade";

export type SpatialLabelProps = {
  text: string;
  subtitle?: string;
  /** Override surface material ("plastic" | "glass"). Inherits data-material / SpatialProvider by default. */
  material?: GoozzSpatialMaterial;
  position?: [number, number, number];
  rotation?: [number, number, number];
  facing?: SpatialLabelFacing;
  /** How the label behaves when scene geometry lies between it and the camera. */
  occlusion?: SpatialLabelOcclusion;
  selected?: boolean;
  tone?: SpatialAccent;
  width?: number;
  height?: number;
  onSelect?: () => void;
};

/** .gz-status__lamp is 12px wide; the pill keeps --gz-space-2 between the lamp and its label (.gz-status). */
const LAMP = { size: 12 } as const;
/** Opacity a faded label keeps when something stands in front of it. */
const FADED = 0.22;

/** A line that never wraps: its block at kit size, and the box it is drawn in once scaled to fit the pill. */
type Line = { block: { width: number; height: number }; anchor: SpatialTextAnchor };

function anchor(x: number, y: number, width: number, height: number): SpatialTextAnchor {
  return { x, y, width, height };
}

/**
 * 3D anchor label: a real pill (tactile plastic or Liquid Glass) with a status dot, a line of text and an
 * optional second line. It faces the camera or a fixed angle, and hides or fades behind scene geometry.
 */
function SpatialLabel({
  text,
  subtitle,
  material,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  facing = "camera",
  occlusion = "hide",
  selected = false,
  tone = "surface",
  width = 0.54,
  height,
  onSelect,
}: SpatialLabelProps) {
  const theme = useGoozzSpatialTheme(material);
  const { colors, tokens, px } = theme;
  const measure = useSpatialMeasure();
  const { camera, scene } = useThree();
  const groupRef = React.useRef<THREE.Group>(null);
  const raycaster = React.useMemo(() => new THREE.Raycaster(), []);
  const worldPos = React.useMemo(() => new THREE.Vector3(), []);
  const dir = React.useMemo(() => new THREE.Vector3(), []);
  const frameCounter = React.useRef(0);
  // A faded label is dimmed through the tree, not mesh by mesh, so it is restored exactly as it was.
  const [occluded, setOccluded] = React.useState(false);
  const occludedRef = React.useRef(false);

  const resolvedHeight = height ?? (subtitle ? 0.2 : 0.15);
  const accent = spatialAccent(colors, tone);

  // Layout in design px, as .gz-status--pill: 12px in from each end, the lamp, 8px, then the label, which has
  // the width left to it; the pill keeps 4px above and below its content.
  const padX = tokens.space["3"];
  const dot = LAMP.size;
  const textX = padX + dot + tokens.space["2"];
  const faceWidth = width / px(1);
  const faceHeight = resolvedHeight / px(1);
  const room = { width: Math.max(0, faceWidth - textX - padX), height: Math.max(0, faceHeight - 2 * tokens.space["1"]) };
  const lead = tokens.space["1"];
  const main = measure(text, "status");
  const second = subtitle ? measure(subtitle, "small") : null;
  // Both lines take one scale, so they stay in step: a line too wide for the pill, or a stack too tall for it,
  // shrinks in both directions alike and keeps its letterforms.
  const scale = Math.min(
    fitText(main, room),
    second ? fitText(second, room) : 1,
    fitText({ width: room.width, height: main.height + (second ? lead + second.height : 0) }, room),
  );
  const top = (faceHeight - (main.height + (second ? lead + second.height : 0)) * scale) / 2;
  const lines: Line[] = [
    { block: main, anchor: anchor(textX, top, room.width, main.height * scale) },
    ...(second ? [{ block: second, anchor: anchor(textX, top + (main.height + lead) * scale, room.width, second.height * scale) }] : []),
  ];
  const mutedSecond = Boolean(second);

  const paint = React.useCallback(
    (ctx: CanvasRenderingContext2D, k: number) => {
      // The jewel lamp, centred on the first line, in its outline ring under either material.
      paintLamp(ctx, k, { x: padX + dot / 2, y: top + (main.height * scale) / 2 }, dot, accent, { width: tokens.border.thin, colour: colors.outline });
    },
    [accent, colors.outline, dot, main.height, padX, scale, tokens.border.thin, top],
  );

  useFrame(() => {
    const group = groupRef.current;
    if (!group) return;
    if (facing === "camera") group.quaternion.copy(camera.quaternion);

    if (occlusion === "depth") return;
    // Raycast against scene occluders every 4 frames to determine visibility cleanly.
    frameCounter.current++;
    if (frameCounter.current % 4 !== 0) return;

    group.getWorldPosition(worldPos);
    dir.copy(worldPos).sub(camera.position);
    const dist = dir.length();
    if (dist < 0.05) return;
    dir.normalize();
    raycaster.set(camera.position, dir);
    raycaster.near = 0.05;
    raycaster.far = dist - 0.08;

    const occluders: THREE.Object3D[] = [];
    scene.traverse((obj) => {
      if (obj.userData?.spatialOccluder) occluders.push(obj);
    });
    const hidden = occluders.length ? raycaster.intersectObjects(occluders, false).length > 0 : false;
    if (occlusion === "hide") {
      group.visible = !hidden;
    } else {
      group.visible = true;
      if (occludedRef.current !== hidden) {
        occludedRef.current = hidden;
        setOccluded(hidden);
      }
    }
  });

  const handlers = onSelect
    ? {
        onClick: (event: { stopPropagation: () => void }) => {
          event.stopPropagation();
          onSelect();
        },
      }
    : undefined;

  return (
    <SpatialDimContext.Provider value={occluded ? FADED : 1}>
      <group ref={groupRef} position={position} rotation={facing === "fixed" ? rotation : [0, 0, 0]}>
        <SpatialSurface
          size={[width, resolvedHeight]}
          tone="surface"
          material={material}
          radius={tokens.radius.full}
          animate={false}
          selected={selected}
          paint={paint}
          handlers={handlers}
        >
          {lines.map((line, i) => (
            <SpatialText
              key={i}
              variant={i === 0 ? "status" : "small"}
              tone={i === 0 || !mutedSecond ? "auto" : "muted"}
              scale={scale}
              box={line.anchor}
            >
              {i === 0 ? text : (subtitle ?? "")}
            </SpatialText>
          ))}
        </SpatialSurface>
      </group>
    </SpatialDimContext.Provider>
  );
}

export { SpatialLabel };
```

npm: `import { SpatialLabel } from "@0xtrou/goozz-ui/spatial"` (after `npm install @0xtrou/goozz-ui three @react-three/fiber @react-three/xr`, `import "@0xtrou/goozz-ui/fonts.css"` and `import "@0xtrou/goozz-ui/styles.css"`, or `"@0xtrou/goozz-ui/goozz.css"` on Tailwind CSS v4).

Types: `import type { SpatialLabelFacing, SpatialLabelOcclusion } from "@0xtrou/goozz-ui/spatial"`
