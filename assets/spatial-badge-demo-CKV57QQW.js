var e=`import { SpatialBadge } from "@/spatial";
import { GoozzConsole, SpatialDemoFrame } from "@/docs/spatial/demo-stage";

/** Where the columns of chips have their centres, in metres. */
const COLUMNS = [-0.63, -0.21, 0.21, 0.63];
/** Where the three rows stand. */
const ROWS = [0.44, 0.29, 0.13];
const AT = (column: number, row: number): [number, number, number] => [COLUMNS[column], ROWS[row], 0.02];

export default function SpatialBadgeDemo() {
  return (
    <SpatialDemoFrame
      status="The chip of the kit: its eight faces, and one that bounces."
      camera={{ position: [0.05, 0.4, 1.62], fov: 38 }}
      target={[0, 0.26, 0]}
      orbit={{ minDistance: 0.7, maxDistance: 4.8 }}
    >
      <GoozzConsole />
      {/* The variants of the chip, as the 2D demo lays them out. */}
      <SpatialBadge label="Reward" position={AT(0, 0)} />
      <SpatialBadge label="New" variant="primary" position={AT(1, 0)} />
      <SpatialBadge label="Level 7" variant="secondary" position={AT(2, 0)} />
      <SpatialBadge label="Ripe" variant="success" position={AT(3, 0)} />
      <SpatialBadge label="Rain soon" variant="info" position={AT(0, 1)} />
      <SpatialBadge label="Sunny" variant="accent" position={AT(1, 1)} />
      <SpatialBadge label="Wilted" variant="destructive" position={AT(2, 1)} />
      <SpatialBadge label="Plot 4" variant="outline" position={AT(3, 1)} />
      {/* One chip that bobs, as the 2D docs' BadgeBounce does. */}
      <SpatialBadge label="+120" variant="outline" bounce position={[0, ROWS[2], 0.02]} />
    </SpatialDemoFrame>
  );
}
`;export{e as default};