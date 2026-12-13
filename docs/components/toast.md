# Toast

Sonner, unstyled, wearing the kit's skin. Pops in; warnings use a rain cloud, never red.

Docs: https://framework.solo.engineer/goozz-ui/docs/components/toast/

Install: `npx shadcn@latest add goozz-ui/goozz-ui/sonner`

### Usage

```tsx
import { Toaster } from "@/components/ui/sonner"
import { toast } from "sonner"

// once, near the root
<Toaster />

toast.success("Rice harvested", { description: "+120 coins" })
```

### Example

```tsx
import { toast } from "sonner";
import { Button } from "@/components/ui/button";

// Render <Toaster /> once near the root of your app.
export default function ToastDemo() {
  return (
    <div className="flex flex-wrap justify-center gap-3">
      <Button variant="success" onClick={() => toast.success("Rice harvested", { description: "+120 coins, +8 XP" })}>Success</Button>
      <Button variant="secondary" onClick={() => toast.warning("Rain is coming", { description: "Bring the drying rice in from the yard." })}>Warning</Button>
      <Button variant="outline" onClick={() => toast("A neighbour dropped by", { description: "They left a basket of sweet potatoes." })}>Default</Button>
      <Button variant="destructive" onClick={() => toast.error("Power cut!", { description: "The thresher rests for a while. Light the oil lamp." })}>Error</Button>
    </div>
  );
}
```

### Source (components/ui/sonner.tsx)

```tsx
import { Toaster as Sonner, toast, type ToasterProps } from "sonner";
import { InfoGlyph, RainGlyph, RiceGlyph, CloseGlyph, SpinnerGlyph } from "./glyphs";

/** shadcn Toaster: unstyled sonner wearing the gz-toast skin. Warnings use the rain glyph, never red. */
function Toaster(props: ToasterProps) {
  return (
    <Sonner
      position="top-center"
      gap={10}
      toastOptions={{
        unstyled: true,
        classNames: {
          toast: "gz-toast",
          success: "gz-toast--success",
          info: "gz-toast--info",
          warning: "gz-toast--warning",
          error: "gz-toast--error",
        },
      }}
      icons={{
        success: <RiceGlyph style={{ color: "var(--gz-success)" }} />,
        info: <InfoGlyph style={{ color: "var(--gz-outline)" }} />,
        warning: <RainGlyph style={{ color: "var(--gz-info)" }} />,
        error: <CloseGlyph style={{ color: "var(--gz-danger)" }} />,
        loading: <SpinnerGlyph style={{ color: "var(--gz-outline)" }} />,
      }}
      {...props}
    />
  );
}

export { Toaster, toast };
```

npm: `import { Toaster, toast } from "@0xtrou/goozz-ui"` (after `npm install @0xtrou/goozz-ui`, `import "@0xtrou/goozz-ui/fonts.css"` and `import "@0xtrou/goozz-ui/styles.css"`, or `"@0xtrou/goozz-ui/goozz.css"` on Tailwind CSS v4).
