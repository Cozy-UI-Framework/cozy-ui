# Button

A chunky pressable block. It lifts on hover and sinks into its own wall when pressed.

Docs: https://framework.solo.engineer/goozz-ui/docs/components/button/

Install: `npx shadcn@latest add goozz-ui/goozz-ui/button`

### Usage

```tsx
import { Button } from "@/components/ui/button"

<Button variant="reward">Claim reward</Button>
```

### Props

| Prop | Type | Default | Description |
|---|---|---|---|
| variant | `"default" \| "secondary" \| "success" \| "reward" \| "outline" \| "ghost" \| "destructive"` | `"default"` | Face and wall colours, from the active palette. |
| size | `"default" \| "sm" \| "lg" \| "icon" \| "icon-sm"` | `"default"` | Every size keeps a 44 px touch target or more. |
| loading | `boolean` | `false` | Spinner, aria-busy, disabled while true. |
| asChild | `boolean` | `false` | Render the child element (for example a link) with button styling. |

### Example

```tsx
import { Button } from "@/components/ui/button";

export default function ButtonDemo() {
  return (
    <div className="flex flex-wrap items-start justify-center gap-3">
      <Button>Harvest</Button>
      <Button variant="secondary">Later</Button>
      <Button variant="success">Done</Button>
      <Button variant="reward">Claim reward</Button>
      <Button variant="outline">Details</Button>
      <Button variant="ghost">Skip</Button>
      <Button variant="destructive">Remove</Button>
    </div>
  );
}
```

### Source (components/ui/button.tsx)

```tsx
import * as React from "react";
import { Slot } from "radix-ui";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";
import { useOptionalGoozzSound } from "./sound";

const buttonVariants = cva("gz-button", {
  variants: {
    variant: {
      default: "gz-button--primary",
      secondary: "gz-button--secondary",
      success: "gz-button--success",
      reward: "gz-button--reward",
      outline: "gz-button--outline",
      ghost: "gz-button--ghost",
      destructive: "gz-button--destructive",
    },
    size: {
      default: "",
      sm: "gz-button--sm",
      lg: "gz-button--lg",
      icon: "gz-button--icon",
      "icon-sm": "gz-button--icon gz-button--sm",
    },
  },
  defaultVariants: { variant: "default", size: "default" },
});

type ButtonProps = React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean;
    /** Shows a spinner and blocks clicks while true. */
    loading?: boolean;
    /** Alias for `loading` (shared across simulation/game controls). */
    pending?: boolean;
    /** Marks the control as failed / invalid with a danger ring and optional tooltip/title hint. */
    error?: boolean | string;
    /** Play the Goozz press sound cue when mounted inside GoozzSoundProvider (default true). */
    sound?: boolean;
  };

function Button({ className, variant, size, asChild = false, loading = false, pending = false, error = false, sound = true, disabled, onPointerDown, onKeyDown, children, ...props }: ButtonProps) {
  const Comp = asChild ? Slot.Root : "button";
  const sfx = useOptionalGoozzSound();
  const busy = loading || pending;
  const hasError = Boolean(error);
  const handlePointerDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (sound && !disabled && !busy && e.button === 0) sfx?.play("press", e.currentTarget);
    onPointerDown?.(e);
  };
  const handleKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>) => {
    if (sound && !disabled && !busy && (e.key === "Enter" || e.key === " ")) sfx?.play("press", e.currentTarget);
    onKeyDown?.(e);
  };
  return (
    <Comp
      data-slot="button"
      data-loading={busy || undefined}
      data-pending={busy || undefined}
      data-error={hasError || undefined}
      aria-busy={busy || undefined}
      aria-invalid={hasError || undefined}
      title={typeof error === "string" ? error : props.title}
      disabled={disabled || busy}
      onPointerDown={handlePointerDown}
      onKeyDown={handleKeyDown}
      className={cn(buttonVariants({ variant, size }), className)}
      {...props}
    >
      {asChild ? children : (
        <>
          {busy && <span className="gz-spinner" aria-hidden />}
          {children}
        </>
      )}
    </Comp>
  );
}

export { Button, buttonVariants };
```

npm: `import { Button, buttonVariants } from "@0xtrou/goozz-ui"` (after `npm install @0xtrou/goozz-ui`, `import "@0xtrou/goozz-ui/fonts.css"` and `import "@0xtrou/goozz-ui/styles.css"`, or `"@0xtrou/goozz-ui/goozz.css"` on Tailwind CSS v4).
