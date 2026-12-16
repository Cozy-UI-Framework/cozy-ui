var e=`import { PortalTheme } from "./portal-theme";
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
`;export{e as default};