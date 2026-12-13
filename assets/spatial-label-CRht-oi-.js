var e=`import * as React from "react";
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
`;export{e as default};