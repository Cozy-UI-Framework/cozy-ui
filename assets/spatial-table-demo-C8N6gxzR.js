var e=`import * as React from "react";
import { SpatialTable, type SpatialTableRow } from "@/spatial";
import { GoozzConsole, SpatialDemoFrame } from "@/docs/spatial/demo-stage";
import { fitStage } from "@/docs/spatial/stage-fit";

/** The fields of the 2D table demo, and a few more of the village's, so the body scrolls under the header. */
const FIELDS: SpatialTableRow[] = [
  { id: "plot-1", cells: ["Plot 1", "Rice", { text: "Ripe", ink: "success" }, "120 coins"] },
  { id: "plot-2", cells: ["Plot 2", "Sweet potato", { text: "Growing", ink: "muted" }, "260 coins"] },
  { id: "plot-3", cells: ["Plot 3", "Luffa gourd", { text: "Growing", ink: "muted" }, "640 coins"] },
  { id: "plot-4", cells: ["Plot 4", "Bananas", { text: "Ripe", ink: "success" }, "380 coins"] },
  { id: "plot-5", cells: ["Plot 5", "Water spinach", { text: "Wilted", ink: "danger" }, "90 coins"] },
  { id: "plot-6", cells: ["Plot 6", "Corn", { text: "Growing", ink: "muted" }, "540 coins"] },
  { id: "plot-7", cells: ["Plot 7", "Peanuts", { text: "Ripe", ink: "success" }, "310 coins"] },
  { id: "plot-8", cells: ["Plot 8", "Rice", { text: "Ripe", ink: "success" }, "470 coins"] },
  { id: "plot-9", cells: ["Plot 9", "Sweet potato", { text: "Empty", ink: "muted" }, "0 coins"] },
  { id: "plot-10", cells: ["Plot 10", "Luffa gourd", { text: "Growing", ink: "muted" }, "220 coins"] },
  { id: "plot-11", cells: ["Plot 11", "Bananas", { text: "Growing", ink: "muted" }, "330 coins"] },
  { id: "plot-12", cells: ["Plot 12", "Corn", { text: "Wilted", ink: "danger" }, "60 coins"] },
  { id: "plot-13", cells: ["Plot 13", "Peanuts", { text: "Ripe", ink: "success" }, "410 coins"] },
  { id: "plot-14", cells: ["Plot 14", "Water spinach", { text: "Growing", ink: "muted" }, "280 coins"] },
];

const words = (cell: SpatialTableRow["cells"][number]) => (typeof cell === "string" ? cell : cell.text);
const total = \`\${FIELDS.reduce((sum, row) => sum + Number(words(row.cells[3]).replace(" coins", "")), 0).toLocaleString("en")} coins\`;

/** The board in design px: 640 wide, and as tall as its head, its 250px body, its footer row and its caption make it. */
const BOARD = { width: 640, height: 389 };

export default function SpatialTableDemo() {
  const [opened, setOpened] = React.useState("Plot 3");
  const [sorted, setSorted] = React.useState<{ column: number; dir: "asc" | "desc" } | null>({ column: 3, dir: "desc" });
  // The board fills the stage, standing on the console's wall.
  const stage = fitStage(BOARD.width, BOARD.height);
  return (
    <SpatialDemoFrame
      status={\`Last opened: \${opened} · press a head to sort its column, a row to open it; the body scrolls under the header\`}
      camera={stage.camera}
      target={stage.target}
      orbit={stage.orbit}
    >
      <GoozzConsole />
      <SpatialTable
        label="Today's fields"
        caption="Today's fields."
        width={640}
        height={250}
        scale={stage.scale}
        position={stage.position}
        columns={[
          { title: "Plot", sortable: true },
          { title: "Crop" },
          { title: "Status" },
          { title: "Yield", align: "end", sortable: true },
        ]}
        rows={FIELDS}
        sort={sorted}
        onSortChange={setSorted}
        selectedIds={["plot-4"]}
        footer={[{ text: "Total", span: 3 }, { text: total, align: "end" }]}
        onRowPress={(row) => setOpened(String(row.cells[0]))}
      />
    </SpatialDemoFrame>
  );
}
`;export{e as default};