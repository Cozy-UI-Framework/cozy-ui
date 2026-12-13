# Accordion

Stacked boards; the open one unfolds and its chevron flips with a bounce.

Docs: https://framework.solo.engineer/goozz-ui/docs/components/accordion/

Install: `npx shadcn@latest add goozz-ui/goozz-ui/accordion`

### Usage

```tsx
import { Accordion, AccordionItem, AccordionTrigger, AccordionContent } from "@/components/ui/accordion"
```

### Example

```tsx
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";

export default function AccordionDemo() {
  return (
    <Accordion type="single" collapsible defaultValue="grow" className="w-full max-w-md">
      <AccordionItem value="grow">
        <AccordionTrigger>How do crops grow while I’m away?</AccordionTrigger>
        <AccordionContent>They keep growing in real time. Ripe crops wait for you; nothing is lost.</AccordionContent>
      </AccordionItem>
      <AccordionItem value="visit">
        <AccordionTrigger>Can friends visit my village?</AccordionTrigger>
        <AccordionContent>Yes. They can walk around, water a plot for you and leave a gift at the gate.</AccordionContent>
      </AccordionItem>
      <AccordionItem value="rain">
        <AccordionTrigger>What happens when it rains?</AccordionTrigger>
        <AccordionContent>Bring drying rice inside. Fields love it: rain waters every plot at once.</AccordionContent>
      </AccordionItem>
    </Accordion>
  );
}
```

### Source (components/ui/accordion.tsx)

```tsx
import * as React from "react";
import { Accordion as AccordionPrimitive } from "radix-ui";
import { cn } from "@/lib/utils";
import { ChevronGlyph } from "./glyphs";

function Accordion({ className, ...props }: React.ComponentProps<typeof AccordionPrimitive.Root>) {
  return <AccordionPrimitive.Root data-slot="accordion" className={cn("gz-accordion", className)} {...props} />;
}
function AccordionItem({ className, ...props }: React.ComponentProps<typeof AccordionPrimitive.Item>) {
  return <AccordionPrimitive.Item data-slot="accordion-item" className={cn("gz-accordion__item", className)} {...props} />;
}
function AccordionTrigger({ className, children, ...props }: React.ComponentProps<typeof AccordionPrimitive.Trigger>) {
  return (
    <AccordionPrimitive.Header className="m-0 flex">
      <AccordionPrimitive.Trigger data-slot="accordion-trigger" className={cn("gz-accordion__trigger", className)} {...props}>
        {children}
        <ChevronGlyph />
      </AccordionPrimitive.Trigger>
    </AccordionPrimitive.Header>
  );
}
function AccordionContent({ className, children, ...props }: React.ComponentProps<typeof AccordionPrimitive.Content>) {
  return (
    <AccordionPrimitive.Content data-slot="accordion-content" className="gz-accordion__content" {...props}>
      <div className={cn("gz-accordion__inner", className)}>{children}</div>
    </AccordionPrimitive.Content>
  );
}

export { Accordion, AccordionItem, AccordionTrigger, AccordionContent };
```

npm: `import { Accordion, AccordionItem, AccordionTrigger, AccordionContent } from "@0xtrou/goozz-ui"` (after `npm install @0xtrou/goozz-ui`, `import "@0xtrou/goozz-ui/fonts.css"` and `import "@0xtrou/goozz-ui/styles.css"`, or `"@0xtrou/goozz-ui/goozz.css"` on Tailwind CSS v4).
