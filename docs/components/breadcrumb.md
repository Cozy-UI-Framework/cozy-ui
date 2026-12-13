# Breadcrumb

Where you are, and the way back. Used on detail screens opened from a table.

Docs: https://framework.solo.engineer/goozz-ui/docs/components/breadcrumb/

Install: `npx shadcn@latest add goozz-ui/goozz-ui/breadcrumb`

### Usage

```tsx
import { Breadcrumb, BreadcrumbList, BreadcrumbItem, BreadcrumbLink, BreadcrumbPage, BreadcrumbSeparator } from "@/components/ui/breadcrumb"
```

### Example

```tsx
import { useMemo, useState } from "react";
import { toast } from "sonner";
import type { ColumnDef } from "@tanstack/react-table";
import { Badge } from "@/components/ui/badge";
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from "@/components/ui/breadcrumb";
import { DataTable, DataTableColumnHeader, IconAction, facetFilter, type DataTableColumnMeta } from "@/components/ui/data-table";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { DotsGlyph, DropGlyph, OpenGlyph, RiceGlyph, TrashGlyph } from "@/components/ui/glyphs";
import { Button } from "@/components/ui/button";
import { plots, statusTone, type Plot } from "./data-table-plots";

const fmt = new Intl.NumberFormat("en");

function PlotDetail({ plot, onBack }: { plot: Plot; onBack: () => void }) {
  const fields: [string, string][] = [
    ["Crop", plot.crop], ["Owner", plot.owner], ["Area", `${plot.area} tiles`], ["Planted", plot.planted], ["Yield", `${fmt.format(plot.yield)} coins`],
  ];
  return (
    <div className="gz-motion-rise grid gap-4">
      <Breadcrumb>
        <BreadcrumbList>
          <BreadcrumbItem><BreadcrumbLink asChild><button type="button" onClick={onBack}>Plots</button></BreadcrumbLink></BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem><BreadcrumbPage>{plot.id}</BreadcrumbPage></BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>
      <div className="flex flex-wrap items-center gap-3">
        <h3 className="m-0 text-2xl font-normal">{plot.name}</h3>
        <Badge variant={statusTone[plot.status]}>{plot.status}</Badge>
      </div>
      <dl className="gz-card m-0 grid grid-cols-2 gap-4 sm:grid-cols-5">
        {fields.map(([k, v]) => (
          <div key={k} className="grid gap-1"><dt className="text-xs text-text-muted">{k}</dt><dd className="m-0">{v}</dd></div>
        ))}
      </dl>
      <div><Button variant="outline" size="sm" onClick={onBack}>Back to plots</Button></div>
    </div>
  );
}

export default function DataTableDemo() {
  const [open, setOpen] = useState<Plot | null>(null);

  const columns = useMemo<ColumnDef<Plot, any>[]>(() => [
    {
      accessorKey: "id", size: 96, meta: { title: "ID", skeleton: "48px" } satisfies DataTableColumnMeta, enableHiding: false,
      header: ({ column }) => <DataTableColumnHeader column={column} title="ID" />,
    },
    {
      accessorKey: "name", size: 170, meta: { title: "Plot" }, enableHiding: false,
      header: ({ column }) => <DataTableColumnHeader column={column} title="Plot" />,
    },
    {
      accessorKey: "crop", meta: { title: "Crop" }, filterFn: facetFilter as never,
      header: ({ column }) => <DataTableColumnHeader column={column} title="Crop" />,
    },
    {
      accessorKey: "owner", meta: { title: "Owner" }, filterFn: facetFilter as never,
      header: ({ column }) => <DataTableColumnHeader column={column} title="Owner" />,
    },
    {
      accessorKey: "status", meta: { title: "Status", skeleton: "64px" }, filterFn: facetFilter as never,
      header: ({ column }) => <DataTableColumnHeader column={column} title="Status" />,
      cell: ({ row }) => <Badge variant={statusTone[row.original.status]}>{row.original.status}</Badge>,
    },
    {
      accessorKey: "area", meta: { title: "Area", align: "end", skeleton: "40px" },
      header: ({ column }) => <DataTableColumnHeader column={column} title="Area" />,
      cell: ({ getValue }) => `${getValue()} tiles`,
    },
    {
      accessorKey: "planted", meta: { title: "Planted", align: "end", skeleton: "84px" },
      header: ({ column }) => <DataTableColumnHeader column={column} title="Planted" />,
    },
    {
      accessorKey: "yield", meta: { title: "Yield", align: "end", skeleton: "56px" },
      header: ({ column }) => <DataTableColumnHeader column={column} title="Yield" />,
      cell: ({ getValue }) => fmt.format(getValue() as number),
    },
    {
      id: "actions", size: 100, enableSorting: false, enableHiding: false, meta: { title: "Actions", align: "end", skeleton: "60px" },
      header: () => <span className="sr-only">Actions</span>,
      cell: ({ row }) => (
        <div className="gz-dt__row-actions">
          <IconAction label="Open" onClick={() => setOpen(row.original)}><OpenGlyph /></IconAction>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button type="button" className="gz-button gz-button--ghost gz-button--icon gz-button--sm" aria-label={`More for ${row.original.id}`}><DotsGlyph /></button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onSelect={() => toast(`Watered ${row.original.name}`)}><DropGlyph className="size-4" /> Water</DropdownMenuItem>
              <DropdownMenuItem onSelect={() => toast.success(`Harvested ${row.original.name}`)}><RiceGlyph className="size-4" /> Harvest</DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem variant="destructive" onSelect={() => toast.error(`Cleared ${row.original.name}`)}><TrashGlyph className="size-4" /> Clear plot</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      ),
    },
  ], []);

  if (open) return <div className="w-full"><PlotDetail plot={open} onBack={() => setOpen(null)} /></div>;

  return (
    <DataTable
      label="Plots"
      className="w-full"
      columns={columns}
      data={plots}
      getRowId={(p) => p.id}
      pin={{ left: ["id", "name"], right: ["actions"] }}
      facets={[{ column: "status", title: "Status" }, { column: "crop", title: "Crop" }, { column: "owner", title: "Owner" }]}
      searchPlaceholder="Search plots, crops, owners…"
      initialSort={[{ id: "yield", desc: true }]}
      urlKey="plots"
      onRowClick={setOpen}
      bulkActions={(rows, clear) => (
        <>
          <IconAction label="Water selected" onClick={() => { toast(`Watered ${rows.length} plots`); clear(); }}><DropGlyph /></IconAction>
          <IconAction label="Harvest selected" onClick={() => { toast.success(`Harvested ${rows.length} plots`); clear(); }}><RiceGlyph /></IconAction>
        </>
      )}
    />
  );
}
```

### Source (components/ui/breadcrumb.tsx)

```tsx
import * as React from "react";
import { Slot } from "radix-ui";
import { cn } from "@/lib/utils";
import { ChevronGlyph } from "./glyphs";

function Breadcrumb(props: React.ComponentProps<"nav">) {
  return <nav aria-label="Breadcrumb" data-slot="breadcrumb" {...props} />;
}
function BreadcrumbList({ className, ...props }: React.ComponentProps<"ol">) {
  return <ol data-slot="breadcrumb-list" className={cn("gz-breadcrumb", className)} {...props} />;
}
function BreadcrumbItem({ className, ...props }: React.ComponentProps<"li">) {
  return <li data-slot="breadcrumb-item" className={cn("gz-breadcrumb__item", className)} {...props} />;
}
function BreadcrumbLink({ asChild, className, ...props }: React.ComponentProps<"a"> & { asChild?: boolean }) {
  const Comp = asChild ? Slot.Root : "a";
  return <Comp data-slot="breadcrumb-link" className={cn("gz-breadcrumb__link", className)} {...props} />;
}
function BreadcrumbPage({ className, ...props }: React.ComponentProps<"span">) {
  return <span data-slot="breadcrumb-page" role="link" aria-disabled="true" aria-current="page" className={cn("gz-breadcrumb__page", className)} {...props} />;
}
function BreadcrumbSeparator({ children, className, ...props }: React.ComponentProps<"li">) {
  return (
    <li data-slot="breadcrumb-separator" role="presentation" aria-hidden className={cn("gz-breadcrumb__sep", className)} {...props}>
      {children ?? <ChevronGlyph />}
    </li>
  );
}

export { Breadcrumb, BreadcrumbList, BreadcrumbItem, BreadcrumbLink, BreadcrumbPage, BreadcrumbSeparator };
```

npm: `import { Breadcrumb, BreadcrumbList, BreadcrumbItem, BreadcrumbLink, BreadcrumbPage, BreadcrumbSeparator } from "@0xtrou/goozz-ui"` (after `npm install @0xtrou/goozz-ui`, `import "@0xtrou/goozz-ui/fonts.css"` and `import "@0xtrou/goozz-ui/styles.css"`, or `"@0xtrou/goozz-ui/goozz.css"` on Tailwind CSS v4).
