var e=`import * as React from "react";
import { Slot } from "radix-ui";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva("gz-badge", {
  variants: {
    variant: {
      default: "",
      reward: "gz-badge--reward",
      primary: "gz-badge--primary",
      secondary: "gz-badge--secondary",
      success: "gz-badge--success",
      info: "gz-badge--info",
      accent: "gz-badge--accent",
      destructive: "gz-badge--destructive",
      outline: "gz-badge--outline",
    },
    bounce: { true: "gz-badge--bounce", false: "" },
  },
  defaultVariants: { variant: "default", bounce: false },
});

function Badge({
  className,
  variant,
  bounce,
  asChild = false,
  ...props
}: React.ComponentProps<"span"> & VariantProps<typeof badgeVariants> & { asChild?: boolean }) {
  const Comp = asChild ? Slot.Root : "span";
  return <Comp data-slot="badge" className={cn(badgeVariants({ variant, bounce }), className)} {...props} />;
}

export { Badge, badgeVariants };
`;export{e as default};