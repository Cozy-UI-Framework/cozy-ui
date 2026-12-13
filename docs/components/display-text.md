# Display Text

Big, chunky outlined lettering for titles, callouts and game moments: the kit's font at its heaviest, an outline in the palette's outline colour and a solid wall under it, like a toy block.

Docs: https://framework.solo.engineer/goozz-ui/docs/components/display-text/

Install: `npx shadcn@latest add goozz-ui/goozz-ui/display-text`

### Usage

```tsx
import { DisplayText } from "@/components/ui/display-text"

<DisplayText size="xl" tone="reward">LEVEL UP!</DisplayText>
```

### Props

| Prop | Type | Default | Description |
|---|---|---|---|
| size | `"md" \| "lg" \| "xl" \| "hero"` | `"lg"` | 36, 56 or 80 px, or a fluid hero size (64 to 160 px). |
| tone | `"surface" \| "reward" \| "primary" \| "success" \| "info"` | `"surface"` | Face colour. The outline is the palette outline, or the matching wall for primary and success. |
| asChild | `boolean` | `false` | Render your own element (an h1, a link) with the display look. |

Display text is decorative lettering. For a page heading, render a heading element with `asChild` so it stays in the document outline.

### Example

```tsx
import { DisplayText } from "@/components/ui/display-text";

export default function DisplayTextDemo() {
  return (
    <div className="flex flex-col items-center gap-3 py-4">
      <DisplayText size="xl" tone="reward">LEVEL UP!</DisplayText>
      <DisplayText size="md">Harvest Festival</DisplayText>
    </div>
  );
}
```

### Source (components/ui/display-text.tsx)

```tsx
import * as React from "react";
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
 * block. Set any size with `style={{ fontSize }}`; the outline and wall scale with it.
 */
function DisplayText({ className, size, tone, asChild = false, ...props }: DisplayTextProps) {
  const Comp = asChild ? Slot.Root : "span";
  return <Comp data-slot="display-text" className={cn(displayTextVariants({ size, tone }), className)} {...props} />;
}

export { DisplayText, displayTextVariants };
export type { DisplayTextProps };
```

npm: `import { DisplayText, displayTextVariants } from "@0xtrou/goozz-ui"` (after `npm install @0xtrou/goozz-ui`, `import "@0xtrou/goozz-ui/fonts.css"` and `import "@0xtrou/goozz-ui/styles.css"`, or `"@0xtrou/goozz-ui/goozz.css"` on Tailwind CSS v4).
