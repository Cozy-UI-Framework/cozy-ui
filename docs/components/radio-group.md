# Radio Group

Marbles dropped into sunken cups. Works as plain rows or as choice cards.

Docs: https://framework.solo.engineer/goozz-ui/docs/components/radio-group/

Install: `npx shadcn@latest add goozz-ui/goozz-ui/radio-group`

### Usage

```tsx
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
```

### Example

```tsx
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";

export default function RadioGroupDemo() {
  return (
    <RadioGroup defaultValue="normal" aria-label="Difficulty">
      <Label className="cursor-pointer"><RadioGroupItem value="relaxed" /> Relaxed: crops never wilt</Label>
      <Label className="cursor-pointer"><RadioGroupItem value="normal" /> Normal</Label>
      <Label className="cursor-pointer"><RadioGroupItem value="busy" /> Busy farmer: more orders, more weather</Label>
    </RadioGroup>
  );
}
```

### Source (components/ui/radio-group.tsx)

```tsx
import * as React from "react";
import { RadioGroup as RadioGroupPrimitive } from "radix-ui";
import { cn } from "@/lib/utils";

function RadioGroup({ className, ...props }: React.ComponentProps<typeof RadioGroupPrimitive.Root>) {
  return <RadioGroupPrimitive.Root data-slot="radio-group" className={cn("grid gap-3", className)} {...props} />;
}
function RadioGroupItem({ className, ...props }: React.ComponentProps<typeof RadioGroupPrimitive.Item>) {
  return (
    <RadioGroupPrimitive.Item data-slot="radio-group-item" className={cn("gz-radio", className)} {...props}>
      <RadioGroupPrimitive.Indicator data-slot="radio-group-indicator">
        <span className="gz-radio__dot" />
      </RadioGroupPrimitive.Indicator>
    </RadioGroupPrimitive.Item>
  );
}

export { RadioGroup, RadioGroupItem };
```

npm: `import { RadioGroup, RadioGroupItem } from "@goozz-ui/ui"` (after `npm install @goozz-ui/ui`, `import "@goozz-ui/ui/fonts.css"` and `import "@goozz-ui/ui/styles.css"`, or `"@goozz-ui/ui/goozz.css"` on Tailwind CSS v4).
