var e=`import * as React from "react";
import { SpatialDataTable } from "@/spatial";
import { GoozzConsole, SpatialDemoFrame } from "@/docs/spatial/demo-stage";
import { fitStage } from "@/docs/spatial/stage-fit";
import { plots } from "./data-table-plots";
import { BOARD, columns } from "./spatial-data-table-demo";

/** The states of the 2D data-table demo: loading draws bars at the real cell sizes; empty and error keep the frame, say what happened and offer the next step. */
export default function SpatialDataTableStates() {
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState(false);
  const [empty, setEmpty] = React.useState(false);
  // The same table, framed as the first demo frames it.
  const stage = fitStage(BOARD.width, BOARD.height);
  return (
    <SpatialDemoFrame
      toggles={[
        { id: "loading", label: "Loading", checked: loading, onChange: setLoading },
        { id: "error", label: "Error", checked: error, onChange: setError },
        { id: "empty", label: "Empty", checked: empty, onChange: setEmpty },
      ]}
      status="Loading draws bars at the real cell sizes; empty and error keep the frame, with their next step at hand."
      camera={stage.camera}
      target={stage.target}
      orbit={stage.orbit}
    >
      <GoozzConsole />
      <SpatialDataTable
        label="Plots (states)"
        width={720}
        bodyHeight={260}
        scale={stage.scale}
        position={stage.position}
        columns={columns}
        data={empty ? [] : plots.slice(0, 5)}
        facets={[{ column: "status", title: "Status" }]}
        pageSizes={[5, 10]}
        status={loading ? "loading" : error ? "error" : "ready"}
        errorText="Couldn’t load plots: the village server didn’t answer."
        onRetry={() => setError(false)}
      />
    </SpatialDemoFrame>
  );
}
`;export{e as default};