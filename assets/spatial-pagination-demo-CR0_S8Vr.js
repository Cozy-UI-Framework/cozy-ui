var e=`import * as React from "react";
import { SpatialPagination } from "@/spatial";
import { GoozzConsole, SpatialDemoFrame } from "@/docs/spatial/demo-stage";

/** The pager of the demo, inside the scene: ten pages, as the 2D demo's run is. */
function Pager({ onGo }: { onGo: (page: number) => void }) {
  const [page, setPage] = React.useState(2);
  const go = (to: number) => {
    const held = Math.min(10, Math.max(1, to));
    setPage(held);
    onGo(held);
  };
  return <SpatialPagination page={page} pageCount={10} onPageChange={go} position={[0, 0.52, 0.02]} />;
}

export default function SpatialPaginationDemo() {
  const [page, setPage] = React.useState(2);
  return (
    <SpatialDemoFrame
      status={\`Page \${page} of 10 · Press a page or the steps; the dots stand where pages hide.\`}
      camera={{ position: [0.02, 0.5, 1.72], fov: 38 }}
      target={[0, 0.42, 0]}
      orbit={{ minDistance: 0.6, maxDistance: 4.8 }}
    >
      <GoozzConsole />
      <Pager onGo={setPage} />
    </SpatialDemoFrame>
  );
}
`;export{e as default};