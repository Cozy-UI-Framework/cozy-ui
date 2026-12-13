# Switch

A marble that rolls along a sunken groove and squashes as it lands.

Docs: https://framework.solo.engineer/goozz-ui/docs/components/switch/

Install: `npx shadcn@latest add goozz-ui/goozz-ui/switch`

### Usage

```tsx
import { Switch } from "@/components/ui/switch"

<Switch defaultChecked />
```

### Example

```tsx
import { useState } from "react";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";

export default function SwitchDemo() {
  const [music, setMusic] = useState(true);
  return (
    <div className="grid gap-4">
      <Label className="cursor-pointer"><Switch checked={music} onCheckedChange={setMusic} /> Music {music ? "on" : "off"}</Label>
      <Label className="cursor-pointer"><Switch /> Vibration</Label>
      <Label><Switch disabled defaultChecked /> Cloud save (offline)</Label>
    </div>
  );
}
```

### Source (components/ui/switch.tsx)

```tsx
import * as React from "react";
import { Switch as SwitchPrimitive } from "radix-ui";
import { cn } from "@/lib/utils";
import { useOptionalGoozzSound } from "./sound";

type SwitchProps = React.ComponentProps<typeof SwitchPrimitive.Root> & {
  /** Blocks interaction with a busy indicator while an async action resolves. */
  pending?: boolean;
  /** Marks the switch in an error state (danger rim + shake). */
  error?: boolean | string;
  /** Play a tactile cue when toggled inside GoozzSoundProvider (default true). */
  sound?: boolean;
};

function Switch({ className, pending = false, error = false, sound = true, disabled, onCheckedChange, ...props }: SwitchProps) {
  const sfx = useOptionalGoozzSound();
  const hasError = Boolean(error);
  return (
    <SwitchPrimitive.Root
      data-slot="switch"
      data-pending={pending || undefined}
      data-error={hasError || undefined}
      aria-busy={pending || undefined}
      aria-invalid={hasError || undefined}
      title={typeof error === "string" ? error : props.title}
      disabled={disabled || pending}
      onCheckedChange={(checked) => {
        if (sound) sfx?.play(checked ? "press" : "release");
        onCheckedChange?.(checked);
      }}
      className={cn("gz-switch", className)}
      {...props}
    >
      <SwitchPrimitive.Thumb data-slot="switch-thumb" className="gz-switch__thumb" />
    </SwitchPrimitive.Root>
  );
}

export { Switch };
```

npm: `import { Switch } from "@0xtrou/goozz-ui"` (after `npm install @0xtrou/goozz-ui`, `import "@0xtrou/goozz-ui/fonts.css"` and `import "@0xtrou/goozz-ui/styles.css"`, or `"@0xtrou/goozz-ui/goozz.css"` on Tailwind CSS v4).
