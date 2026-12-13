var e=`import { SpatialSkeleton, SpatialText } from "@/spatial";
import { GoozzConsole, SpatialDemoFrame } from "@/docs/spatial/demo-stage";

/** The block of the 2D demo (max-w-sm) and the disc of its left column, in metres. */
const BLOCK = 1.44;
const DISC = 0.21;
/** tokens.radius.full: the whole placeholder of the 2D demo's \`rounded-full\`. */
const FULL = 999;

export default function SpatialSkeletonDemo() {
  return (
    <SpatialDemoFrame
      status="A sunken placeholder whose sheen slides across it, round after round."
      camera={{ position: [0.02, 0.42, 1.62], fov: 38 }}
      target={[0, 0.26, 0]}
      orbit={{ minDistance: 0.7, maxDistance: 4.8 }}
    >
      <GoozzConsole />
      {/* The shape the 2D demo lays out: a round placeholder and two lines, sized like the content they hold. */}
      <SpatialSkeleton width={DISC} height={DISC} radius={FULL} position={[-BLOCK / 2 + DISC / 2, 0.34, 0.02]} />
      <SpatialSkeleton width={0.72} height={0.075} position={[-BLOCK / 2 + DISC + 0.04 + 0.36, 0.375, 0.02]} />
      <SpatialSkeleton width={0.48} height={0.075} position={[-BLOCK / 2 + DISC + 0.04 + 0.24, 0.27, 0.02]} />
      {/* What the placeholder holds the place of, beside it. */}
      <SpatialText variant="small" tone="muted" position={[BLOCK / 2 - 0.12, 0.34, 0.02]}>
        loading…
      </SpatialText>
    </SpatialDemoFrame>
  );
}
`;export{e as default};