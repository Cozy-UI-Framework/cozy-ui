# Toggle Group

A tray of keys: pressed keys stay pressed. Single or multiple choice, plus a standalone Toggle.

Docs: https://framework.solo.engineer/goozz-ui/docs/components/toggle-group/

Install: `npx shadcn@latest add goozz-ui/goozz-ui/toggle-group`

### Usage

```tsx
import { Toggle, ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
```

### Example

```tsx
import { Toggle, ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { RainGlyph } from "@/components/ui/glyphs";

export default function ToggleGroupDemo() {
  return (
    <div className="grid justify-items-center gap-5">
      <ToggleGroup type="single" defaultValue="day" aria-label="Time of day">
        <ToggleGroupItem value="dawn">Dawn</ToggleGroupItem>
        <ToggleGroupItem value="day">Day</ToggleGroupItem>
        <ToggleGroupItem value="dusk">Dusk</ToggleGroupItem>
        <ToggleGroupItem value="night">Night</ToggleGroupItem>
      </ToggleGroup>
      <ToggleGroup type="multiple" defaultValue={["chickens", "fish"]} aria-label="Show on map">
        <ToggleGroupItem value="chickens">Chickens</ToggleGroupItem>
        <ToggleGroupItem value="fish">Fish</ToggleGroupItem>
        <ToggleGroupItem value="friends">Friends</ToggleGroupItem>
      </ToggleGroup>
      <Toggle aria-label="Rain forecast"><RainGlyph /> Rain forecast</Toggle>
    </div>
  );
}
```

### Source (components/ui/toggle-group.tsx)

```tsx
import * as React from "react";
import { ToggleGroup as ToggleGroupPrimitive, Toggle as TogglePrimitive } from "radix-ui";
import { cn } from "@/lib/utils";

function Toggle({ className, ...props }: React.ComponentProps<typeof TogglePrimitive.Root>) {
  return <TogglePrimitive.Root data-slot="toggle" className={cn("gz-toggle", className)} {...props} />;
}
function ToggleGroup({ className, ...props }: React.ComponentProps<typeof ToggleGroupPrimitive.Root>) {
  return <ToggleGroupPrimitive.Root data-slot="toggle-group" className={cn("gz-toggle-group", className)} {...props} />;
}
function ToggleGroupItem({ className, ...props }: React.ComponentProps<typeof ToggleGroupPrimitive.Item>) {
  return <ToggleGroupPrimitive.Item data-slot="toggle-group-item" className={cn("gz-toggle", className)} {...props} />;
}

export { Toggle, ToggleGroup, ToggleGroupItem };
```

npm: `import { Toggle, ToggleGroup, ToggleGroupItem } from "@0xtrou/goozz-ui"` (after `npm install @0xtrou/goozz-ui`, `import "@0xtrou/goozz-ui/fonts.css"` and `import "@0xtrou/goozz-ui/styles.css"`, or `"@0xtrou/goozz-ui/goozz.css"` on Tailwind CSS v4).
