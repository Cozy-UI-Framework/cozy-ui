var e=`import { PortalTheme } from "./portal-theme";
import * as React from "react";
import { Popover as PopoverPrimitive } from "radix-ui";
import { cn } from "@/lib/utils";

function Popover(props: React.ComponentProps<typeof PopoverPrimitive.Root>) {
  return <PopoverPrimitive.Root data-slot="popover" {...props} />;
}
function PopoverTrigger(props: React.ComponentProps<typeof PopoverPrimitive.Trigger>) {
  return <PopoverPrimitive.Trigger data-slot="popover-trigger" {...props} />;
}
function PopoverAnchor(props: React.ComponentProps<typeof PopoverPrimitive.Anchor>) {
  return <PopoverPrimitive.Anchor data-slot="popover-anchor" {...props} />;
}
function PopoverContent({ className, align = "center", sideOffset = 8, children, ...props }: React.ComponentProps<typeof PopoverPrimitive.Content>) {
  return (
    <PortalTheme>{(theme) => (
      <PopoverPrimitive.Portal>
        <PopoverPrimitive.Content {...theme} data-slot="popover-content" align={align} sideOffset={sideOffset} className={cn("gz-popover", className)} {...props}>
          {children}
          <PopoverPrimitive.Arrow className="gz-popover__arrow" width={16} height={8} />
        </PopoverPrimitive.Content>
      </PopoverPrimitive.Portal>
    )}</PortalTheme>
  );
}

export { Popover, PopoverTrigger, PopoverContent, PopoverAnchor };
`;export{e as default};