var e=`import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardTitle } from "@/components/ui/card";
import { DataTable, DataTableColumnHeader } from "@/components/ui/data-table";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const accounts = [
  { name: "Juniper Studio", owner: "Minh", seats: 48 },
  { name: "Harbour Books", owner: "An", seats: 12 },
  { name: "Orchid Labs", owner: "Linh", seats: 96 },
];

export function BusinessDemo() {
  const [rows, setRows] = useState(accounts);
  const [message, setMessage] = useState("");
  return (
    <Card className="w-full min-w-0">
      <CardTitle>Customer accounts</CardTitle>
      <p role="status">
        {rows.length} accounts · {rows.reduce((sum, row) => sum + row.seats, 0)} seats {message}
      </p>
      <form className="flex flex-wrap items-end gap-3" onSubmit={(event) => {
        event.preventDefault();
        const form = event.currentTarget;
        const data = new FormData(form);
        const name = String(data.get("name")).trim();
        const owner = String(data.get("owner")).trim();
        setRows([{ name, owner, seats: Number(data.get("seats")) }, ...rows]);
        setMessage(\`· Added \${name}\`);
        form.reset();
      }}>
        <Label className="grid min-w-36 flex-1 gap-1">Company<Input name="name" required pattern=".*\\S.*" maxLength={60} /></Label>
        <Label className="grid min-w-36 flex-1 gap-1">Owner<Input name="owner" required pattern=".*\\S.*" maxLength={40} /></Label>
        <Label className="grid w-24 gap-1">Seats<Input name="seats" type="number" min={1} max={9999} required defaultValue={1} /></Label>
        <Button type="submit">Add account</Button>
      </form>
      <DataTable label="Customer accounts" data={rows} searchPlaceholder="Find a company or owner"
        columns={[
          { accessorKey: "name", header: ({ column }) => <DataTableColumnHeader column={column} title="Company" />, meta: { title: "Company" } },
          { accessorKey: "owner", header: ({ column }) => <DataTableColumnHeader column={column} title="Owner" />, meta: { title: "Owner" } },
          { accessorKey: "seats", header: ({ column }) => <DataTableColumnHeader column={column} title="Seats" />, meta: { title: "Seats", align: "end" } },
        ]} />
    </Card>
  );
}
`;export{e as default};