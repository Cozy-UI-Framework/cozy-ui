var e=`// A group a pose carries on the frame loop: where an animation of the kit has moved a piece, how it has scaled
// and turned it about its centre, how solid it is and how bright. The piece puts its meshes inside, laid out about
// the group's origin, and reads nothing else: useSpatialPose and useSpatialLoop give the pose, this applies it.
import * as React from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { brightenGroup, fadeGroup } from "./group-effects";
import type { SpatialExtent, SpatialKeyframes, SpatialPose } from "./material";
import { useGoozzSpatialTheme } from "./theme";
import { useKitAnimation, useSpatialLoop } from "./use-motion";

export type SpatialPoseGroupProps = {
  /** The pose, read on the frame loop: useSpatialPose or useSpatialLoop. */
  pose: React.RefObject<SpatialPose>;
  /** One design px in metres at the scale of the piece: px(1) of useGoozzSpatialTheme. The theme's by default. */
  unit?: number;
  children?: React.ReactNode;
};

/**
 * Carries what it holds as \`pose\` says, every frame: slid in design px (y up), scaled about the centre, turned
 * clockwise in degrees, faded whole by its opacity and brightened by its filter's brightness. A pose at rest
 * leaves everything as it was.
 */
function SpatialPoseGroup({ pose, unit, children }: SpatialPoseGroupProps) {
  const theme = useGoozzSpatialTheme();
  const each = unit ?? theme.px(1);
  const ref = React.useRef<THREE.Group>(null);
  const faded = React.useRef(1);
  const lit = React.useRef(1);

  useFrame(() => {
    const group = ref.current;
    if (!group) return;
    const carried = pose.current;
    group.position.set(carried.x * each, -carried.y * each, 0);
    group.scale.set(carried.scaleX, carried.scaleY, 1);
    group.rotation.set(0, 0, (-carried.turn * Math.PI) / 180);
    // While a fade or a brightness is on, it is laid on every frame, so what is put under the group meanwhile
    // gets it too; at rest each material is given its own back once.
    if (carried.opacity !== 1 || faded.current !== 1) fadeGroup(group, carried.opacity);
    faded.current = carried.opacity;
    if (carried.brightness !== 1 || lit.current !== 1) brightenGroup(group, carried.brightness);
    lit.current = carried.brightness;
  });

  return <group ref={ref}>{children}</group>;
}

export { SpatialPoseGroup };

export type SpatialLoopProps = {
  /**
   * The looping animation: the \`animation:\` its rule plays, written as the stylesheet has it ("gz-spin 0.8s
   * linear infinite"), or what kitAnimation already made of it.
   */
  animation: string | SpatialKeyframes;
  /**
   * What the lengths the keyframes write in % are taken of, in design px: the piece's own size for a translate,
   * and, with \`image\`, one image of its background for a position. Left out for a piece that only scales, turns,
   * fades or brightens.
   */
  size?: SpatialExtent;
  /** Plays while true, and starts over whenever it comes back. Default true. */
  when?: boolean;
  /** One design px in metres at the scale of the piece. The theme's by default. */
  unit?: number;
  children?: React.ReactNode;
};

/** What it holds, carried by a looping animation of the kit for as long as \`when\` holds: useSpatialLoop in a SpatialPoseGroup. */
function SpatialLoop({ animation, size, when = true, unit, children }: SpatialLoopProps) {
  const read = typeof animation === "string" ? useKitAnimation(animation) : animation;
  const pose = useSpatialLoop(read, size, when);
  return (
    <SpatialPoseGroup pose={pose} unit={unit}>
      {children}
    </SpatialPoseGroup>
  );
}

export { SpatialLoop };
`;export{e as default};