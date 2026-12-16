# Tooltip

A little hanging tag that swings into place.

Docs: https://www.goozz.io/docs/components/tooltip/

Install: `npx shadcn@latest add goozz-ui/goozz-ui/tooltip`

### Usage

```tsx
import { Tooltip, TooltipTrigger, TooltipContent, TooltipProvider } from "@/components/ui/tooltip"
```

### Example

```tsx
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";

// Wrap your app once in <TooltipProvider>.
export default function TooltipDemo() {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button variant="outline">Hover or focus me</Button>
      </TooltipTrigger>
      <TooltipContent>Village well: draw water for the fields</TooltipContent>
    </Tooltip>
  );
}
```

### Source (components/ui/tooltip.tsx)

```tsx
import { PortalTheme } from "./portal-theme";
import * as React from "react";
import { Tooltip as TooltipPrimitive } from "radix-ui";
import { cn } from "@/lib/utils";

function TooltipProvider({ delayDuration = 120, ...props }: React.ComponentProps<typeof TooltipPrimitive.Provider>) {
  return <TooltipPrimitive.Provider data-slot="tooltip-provider" delayDuration={delayDuration} {...props} />;
}
function Tooltip(props: React.ComponentProps<typeof TooltipPrimitive.Root>) {
  return <TooltipPrimitive.Root data-slot="tooltip" {...props} />;
}
function TooltipTrigger(props: React.ComponentProps<typeof TooltipPrimitive.Trigger>) {
  return <TooltipPrimitive.Trigger data-slot="tooltip-trigger" {...props} />;
}
function TooltipContent({ className, sideOffset = 6, children, ...props }: React.ComponentProps<typeof TooltipPrimitive.Content>) {
  return (
    <PortalTheme>{(theme) => (
      <TooltipPrimitive.Portal>
        <TooltipPrimitive.Content {...theme} data-slot="tooltip-content" sideOffset={sideOffset} className={cn("gz-tooltip", className)} {...props}>
          {children}
          <TooltipPrimitive.Arrow className="gz-tooltip__arrow" width={14} height={7} />
        </TooltipPrimitive.Content>
      </TooltipPrimitive.Portal>
    )}</PortalTheme>
  );
}

export { Tooltip, TooltipTrigger, TooltipContent, TooltipProvider };
```

npm: `import { Tooltip, TooltipTrigger, TooltipContent, TooltipProvider } from "@goozz-ui/ui"` (after `npm install @goozz-ui/ui`, `import "@goozz-ui/ui/fonts.css"` and `import "@goozz-ui/ui/styles.css"`, or `"@goozz-ui/ui/goozz.css"` on Tailwind CSS v4).
