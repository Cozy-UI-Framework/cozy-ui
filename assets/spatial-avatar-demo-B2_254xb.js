var e=`import { withBase } from "../site/router";
import { SpatialAvatar } from "@/spatial";
import { GoozzConsole, SpatialDemoFrame } from "@/docs/spatial/demo-stage";

/** Where the discs of the row have their centres, in metres. */
const COLUMNS = [-0.75, -0.3, 0.18, 0.7];
const ROW = 0.3;

export default function SpatialAvatarDemo() {
  return (
    <SpatialDemoFrame
      status="Hover a disc: it leans 6deg back and stands 2px taller."
      camera={{ position: [0.02, 0.42, 1.62], fov: 38 }}
      target={[0, 0.26, 0]}
      orbit={{ minDistance: 0.7, maxDistance: 4.8 }}
    >
      <GoozzConsole />
      {/* The three sizes with their initials, as the 2D demo lays them out. */}
      <SpatialAvatar fallback="M" size="sm" position={[COLUMNS[0], ROW, 0.02]} />
      <SpatialAvatar fallback="Ox" position={[COLUMNS[1], ROW, 0.02]} />
      <SpatialAvatar fallback="Cat" size="lg" position={[COLUMNS[2], ROW, 0.02]} />
      {/* A disc with a picture in it, the kit's own mark fitted to the circle. */}
      <SpatialAvatar src={withBase("/favicon.svg")} fallback="Barn" size="lg" position={[COLUMNS[3], ROW, 0.02]} />
    </SpatialDemoFrame>
  );
}
`;export{e as default};