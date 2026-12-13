var e=`import * as React from "react";
import { Slot } from "radix-ui";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const displayTextVariants = cva("gz-display", {
  variants: {
    size: { md: "gz-display--md", lg: "gz-display--lg", xl: "gz-display--xl", hero: "gz-display--hero" },
    tone: {
      surface: "",
      reward: "gz-display--reward",
      primary: "gz-display--primary",
      success: "gz-display--success",
      info: "gz-display--info",
    },
  },
  defaultVariants: { size: "lg", tone: "surface" },
});

type DisplayTextProps = React.ComponentProps<"span"> &
  VariantProps<typeof displayTextVariants> & {
    asChild?: boolean;
  };

/**
 * Big, chunky outlined lettering for titles, callouts and game moments ("LEVEL UP!", "PERFECT!", a move's name): the
 * kit's font at its heaviest, an outline in the palette's outline colour and a solid wall under it, like a toy
 * block. Set any size with \`style={{ fontSize }}\`; the outline and wall scale with it.
 */
function DisplayText({ className, size, tone, asChild = false, ...props }: DisplayTextProps) {
  const Comp = asChild ? Slot.Root : "span";
  return <Comp data-slot="display-text" className={cn(displayTextVariants({ size, tone }), className)} {...props} />;
}

export { DisplayText, displayTextVariants };
export type { DisplayTextProps };
`;export{e as default};