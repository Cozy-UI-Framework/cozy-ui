var e=`import * as React from "react";
import { SpatialBreadcrumb } from "@/spatial";
import { GoozzConsole, SpatialDemoFrame } from "@/docs/spatial/demo-stage";

/** The trail the demo walks, root last when the user walks back up it. */
const TRAIL = [
  { label: "Farm" },
  { label: "Fields" },
  { label: "Orchard" },
  { label: "Terraces" },
  { label: "Rice paddies" },
];

/** The two trails of the demo, centred on the scene. The second one is wrapped to a narrow room, 150px wide,
 * as the 2D trail wraps in a narrow container. */
function Trails({ onWalk }: { onWalk: (where: string) => void }) {
  const [page, setPage] = React.useState("Rice paddies");
  const walk = (to: string) => {
    setPage(to);
    onWalk(to);
  };
  const at = TRAIL.findIndex((step) => step.label === page);
  const behind = TRAIL.slice(0, Math.max(0, at));
  return (
    <>
      <SpatialBreadcrumb
        crumbs={behind.map((step) => ({ label: step.label, onPress: () => walk(step.label) }))}
        page={page}
        position={[0, 0.62, 0.02]}
      />
      <SpatialBreadcrumb
        crumbs={behind.map((step) => ({ label: step.label, onPress: () => walk(step.label) }))}
        page={page}
        position={[0, 0.42, 0.02]}
        box={{ x: -75, y: 0, width: 150, height: 90 }}
      />
    </>
  );
}

export default function SpatialBreadcrumbDemo() {
  const [where, setWhere] = React.useState("Rice paddies");
  return (
    <SpatialDemoFrame
      status={\`On: \${where} · Press a link to walk back up the trail. The lower trail wraps, as it would in a narrow room.\`}
      camera={{ position: [0.02, 0.5, 1.72], fov: 38 }}
      target={[0, 0.42, 0]}
      orbit={{ minDistance: 0.6, maxDistance: 4.8 }}
    >
      <GoozzConsole />
      <Trails onWalk={setWhere} />
    </SpatialDemoFrame>
  );
}
`;export{e as default};