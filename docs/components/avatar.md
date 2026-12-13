# Avatar

Round token with a wall. Tilts on hover.

Docs: https://framework.solo.engineer/goozz-ui/docs/components/avatar/

Install: `npx shadcn@latest add goozz-ui/goozz-ui/avatar`

### Usage

```tsx
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar"
```

### Props

| Prop | Type | Default | Description |
|---|---|---|---|
| size | `"sm" \| "default" \| "lg"` | `"default"` | 36, 48 or 72 px. |

### Example

```tsx
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Barn } from "@/docs/art";

export default function AvatarDemo() {
  return (
    <div className="flex flex-wrap items-center gap-4">
      <Avatar size="sm"><AvatarFallback>M</AvatarFallback></Avatar>
      <Avatar><AvatarFallback>Ox</AvatarFallback></Avatar>
      <Avatar size="lg"><AvatarFallback>Cat</AvatarFallback></Avatar>
      <Avatar size="lg"><Barn className="size-full p-2" role="img" aria-label="Barn" /></Avatar>
    </div>
  );
}
```

### Source (components/ui/avatar.tsx)

```tsx
import * as React from "react";
import { Avatar as AvatarPrimitive } from "radix-ui";
import { cn } from "@/lib/utils";

function Avatar({ className, size = "default", ...props }: React.ComponentProps<typeof AvatarPrimitive.Root> & { size?: "sm" | "default" | "lg" }) {
  return (
    <AvatarPrimitive.Root
      data-slot="avatar"
      className={cn("gz-avatar", size !== "default" && `gz-avatar--${size}`, className)}
      {...props}
    />
  );
}
function AvatarImage({ className, ...props }: React.ComponentProps<typeof AvatarPrimitive.Image>) {
  return <AvatarPrimitive.Image data-slot="avatar-image" className={cn(className)} {...props} />;
}
function AvatarFallback({ className, ...props }: React.ComponentProps<typeof AvatarPrimitive.Fallback>) {
  return <AvatarPrimitive.Fallback data-slot="avatar-fallback" className={cn("gz-avatar__fallback", className)} {...props} />;
}

export { Avatar, AvatarImage, AvatarFallback };
```

npm: `import { Avatar, AvatarImage, AvatarFallback } from "@0xtrou/goozz-ui"` (after `npm install @0xtrou/goozz-ui`, `import "@0xtrou/goozz-ui/fonts.css"` and `import "@0xtrou/goozz-ui/styles.css"`, or `"@0xtrou/goozz-ui/goozz.css"` on Tailwind CSS v4).
