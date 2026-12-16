var e=`import { PortalTheme } from "./portal-theme";
import * as React from "react";
import { Dialog as SheetPrimitive } from "radix-ui";
import { cn } from "@/lib/utils";
import { Button } from "./button";
import { CloseGlyph } from "./glyphs";

function Sheet(props: React.ComponentProps<typeof SheetPrimitive.Root>) {
  return <SheetPrimitive.Root data-slot="sheet" {...props} />;
}
function SheetTrigger(props: React.ComponentProps<typeof SheetPrimitive.Trigger>) {
  return <SheetPrimitive.Trigger data-slot="sheet-trigger" {...props} />;
}
function SheetClose(props: React.ComponentProps<typeof SheetPrimitive.Close>) {
  return <SheetPrimitive.Close data-slot="sheet-close" {...props} />;
}
function SheetContent({
  className,
  children,
  side = "right",
  showCloseButton = true,
  onOpenAutoFocus,
  ...props
}: React.ComponentProps<typeof SheetPrimitive.Content> & { side?: "top" | "right" | "bottom" | "left"; showCloseButton?: boolean }) {
  return (
    <PortalTheme>{(theme) => (
      <SheetPrimitive.Portal>
        <SheetPrimitive.Overlay data-slot="sheet-overlay" className="gz-overlay" />
        <SheetPrimitive.Content {...theme}
          onOpenAutoFocus={(e) => {
            // keep keyboard focus inside, but don't jump into (and select) the first field
            e.preventDefault();
            (e.currentTarget as HTMLElement | null)?.focus({ preventScroll: true });
            onOpenAutoFocus?.(e);
          }}
          tabIndex={-1}
          data-slot="sheet-content" className={cn("gz-sheet", \`gz-sheet--\${side}\`, className)} {...props}>
          {children}
          {showCloseButton && (
            <SheetPrimitive.Close asChild>
              <Button variant="outline" size="icon-sm" className="gz-sheet__close" aria-label="Close">
                <CloseGlyph />
              </Button>
            </SheetPrimitive.Close>
          )}
        </SheetPrimitive.Content>
      </SheetPrimitive.Portal>
    )}</PortalTheme>
  );
}
function SheetHeader({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="sheet-header" className={cn("grid gap-2 pr-12", className)} {...props} />;
}
function SheetFooter({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="sheet-footer" className={cn("mt-auto flex flex-col-reverse gap-3 sm:flex-row sm:justify-end", className)} {...props} />;
}
function SheetTitle({ className, ...props }: React.ComponentProps<typeof SheetPrimitive.Title>) {
  return <SheetPrimitive.Title data-slot="sheet-title" className={cn("gz-dialog__title", className)} {...props} />;
}
function SheetDescription({ className, ...props }: React.ComponentProps<typeof SheetPrimitive.Description>) {
  return <SheetPrimitive.Description data-slot="sheet-description" className={cn("gz-dialog__description", className)} {...props} />;
}

export { Sheet, SheetTrigger, SheetClose, SheetContent, SheetHeader, SheetFooter, SheetTitle, SheetDescription };
`;export{e as default};