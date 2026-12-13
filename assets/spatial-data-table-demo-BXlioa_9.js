var e=`import * as React from "react";
import { SpatialDataTable, type SpatialDataTableColumn } from "@/spatial";
import { GoozzConsole, SpatialDemoFrame } from "@/docs/spatial/demo-stage";
import { fitStage } from "@/docs/spatial/stage-fit";
import { plots, type Plot } from "./data-table-plots";
import { DT, dataTableLines } from "@/spatial/data-table-state";
import { TABLE } from "@/spatial/table-state";
import { SPATIAL_TOKEN_DEFAULTS } from "@/spatial/tokens";

const fmt = new Intl.NumberFormat("en");

/** The columns of the 2D data table demo, as words: ID and Plot, the Status a facet filters by, Area and Yield right-aligned. */
export const columns: SpatialDataTableColumn<Plot>[] = [
  { id: "id", title: "ID", accessor: (plot) => plot.id, width: 90 },
  { id: "name", title: "Plot", accessor: (plot) => plot.name, width: 180 },
  { id: "status", title: "Status", accessor: (plot) => plot.status },
  { id: "area", title: "Area", accessor: (plot) => \`\${plot.area} tiles\`, align: "end", width: 80 },
  { id: "yield", title: "Yield", accessor: (plot) => fmt.format(plot.yield), align: "end" },
];

/** The table in design px: 720 wide, and as tall as the rule makes it once rows are chosen — its toolbar, its board
 * with the 260px body and the 48px bar of the bulk actions, and its pager (dataTableLines: the numbers of .gz-dt). */
const LINES = dataTableLines(SPATIAL_TOKEN_DEFAULTS, { border: SPATIAL_TOKEN_DEFAULTS.border.thick, selectBar: DT.selectBarHeight, headHeight: TABLE.headHeight, bodyHeight: 260 });
export const BOARD = { width: 720, height: LINES.height };

export default function SpatialDataTableDemo() {
  const [line, setLine] = React.useState("nothing yet");
  // The table fills the stage, standing on the console's wall.
  const stage = fitStage(BOARD.width, BOARD.height);
  return (
    <SpatialDemoFrame
      status={\`Last done: \${line} · sort a head, search, filter by Status, select rows for the bulk actions, page under the board\`}
      camera={stage.camera}
      target={stage.target}
      orbit={stage.orbit}
    >
      <GoozzConsole />
      <SpatialDataTable<Plot>
        label="Plots"
        width={720}
        bodyHeight={260}
        scale={stage.scale}
        position={stage.position}
        columns={columns}
        data={plots}
        getRowId={(plot) => plot.id}
        facets={[{ column: "status", title: "Status" }]}
        searchPlaceholder="Search plots, statuses…"
        initialSort={{ id: "yield", desc: true }}
        bulkActions={[
          { label: "Water selected", glyph: "drop", onPress: (rows) => setLine(\`watered \${rows.length} plots\`) },
          { label: "Harvest selected", glyph: "rice", onPress: (rows) => setLine(\`harvested \${rows.length} plots\`) },
        ]}
        onRowPress={(plot) => setLine(\`opened \${plot.id}\`)}
      />
    </SpatialDemoFrame>
  );
}
`;export{e as default};