# Select

A raised trigger that presses in while open, and a floating board of options. The highlighted option lifts.

Docs: https://www.goozz.io/docs/components/select/

Install: `npx shadcn@latest add goozz-ui/goozz-ui/select`

### Usage

```tsx
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select"
```

### Example

```tsx
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectSeparator, SelectTrigger, SelectValue } from "@/components/ui/select";

export default function SelectDemo() {
  return (
    <div className="grid w-full max-w-xs gap-2">
      <Label>Crop to plant</Label>
      <Select>
        <SelectTrigger aria-label="Crop"><SelectValue placeholder="Pick a crop…" /></SelectTrigger>
        <SelectContent>
          <SelectGroup>
            <SelectLabel>Fields</SelectLabel>
            <SelectItem value="rice">Rice</SelectItem>
            <SelectItem value="corn">Corn</SelectItem>
            <SelectItem value="sweet-potato">Sweet potato</SelectItem>
          </SelectGroup>
          <SelectSeparator />
          <SelectGroup>
            <SelectLabel>Garden</SelectLabel>
            <SelectItem value="luffa">Luffa gourd</SelectItem>
            <SelectItem value="spinach">Water spinach</SelectItem>
            <SelectItem value="pumpkin" disabled>Pumpkin (level 9)</SelectItem>
          </SelectGroup>
        </SelectContent>
      </Select>
    </div>
  );
}
```

### Source (components/ui/select.tsx)

```tsx
import { PortalTheme } from "./portal-theme";
import * as React from "react";
import { Select as SelectPrimitive } from "radix-ui";
import { cn } from "@/lib/utils";
import { CheckGlyph, ChevronGlyph } from "./glyphs";

function Select(props: React.ComponentProps<typeof SelectPrimitive.Root>) {
  return <SelectPrimitive.Root data-slot="select" {...props} />;
}
function SelectGroup(props: React.ComponentProps<typeof SelectPrimitive.Group>) {
  return <SelectPrimitive.Group data-slot="select-group" {...props} />;
}
function SelectValue(props: React.ComponentProps<typeof SelectPrimitive.Value>) {
  return <SelectPrimitive.Value data-slot="select-value" {...props} />;
}
function SelectTrigger({ className, children, ...props }: React.ComponentProps<typeof SelectPrimitive.Trigger>) {
  return (
    <SelectPrimitive.Trigger data-slot="select-trigger" className={cn("gz-select", className)} {...props}>
      {children}
      <SelectPrimitive.Icon asChild>
        <ChevronGlyph />
      </SelectPrimitive.Icon>
    </SelectPrimitive.Trigger>
  );
}
function SelectContent({ className, children, position = "popper", sideOffset = 6, ...props }: React.ComponentProps<typeof SelectPrimitive.Content>) {
  return (
    <PortalTheme>{(theme) => (
      <SelectPrimitive.Portal>
        <SelectPrimitive.Content {...theme}
          data-slot="select-content"
          position={position}
          sideOffset={sideOffset}
          className={cn("gz-menu", position === "popper" && "gz-menu--select", className)}
          {...props}
        >
          <SelectPrimitive.Viewport>{children}</SelectPrimitive.Viewport>
        </SelectPrimitive.Content>
      </SelectPrimitive.Portal>
    )}</PortalTheme>
  );
}
function SelectLabel({ className, ...props }: React.ComponentProps<typeof SelectPrimitive.Label>) {
  return <SelectPrimitive.Label data-slot="select-label" className={cn("gz-menu__label", className)} {...props} />;
}
function SelectItem({ className, children, ...props }: React.ComponentProps<typeof SelectPrimitive.Item>) {
  return (
    <SelectPrimitive.Item data-slot="select-item" className={cn("gz-menu__item", className)} {...props}>
      <span className="gz-menu__indicator">
        <SelectPrimitive.ItemIndicator>
          <CheckGlyph />
        </SelectPrimitive.ItemIndicator>
      </span>
      <SelectPrimitive.ItemText>{children}</SelectPrimitive.ItemText>
    </SelectPrimitive.Item>
  );
}
function SelectSeparator({ className, ...props }: React.ComponentProps<typeof SelectPrimitive.Separator>) {
  return <SelectPrimitive.Separator data-slot="select-separator" className={cn("gz-menu__separator", className)} {...props} />;
}

export { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectSeparator, SelectTrigger, SelectValue };
```

npm: `import { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectSeparator, SelectTrigger, SelectValue } from "@goozz-ui/ui"` (after `npm install @goozz-ui/ui`, `import "@goozz-ui/ui/fonts.css"` and `import "@goozz-ui/ui/styles.css"`, or `"@goozz-ui/ui/goozz.css"` on Tailwind CSS v4).
