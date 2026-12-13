import type { ComponentDoc } from "../content";

export const doc: ComponentDoc = {
  slug: "spatial-tabs",
  title: "Spatial Tabs",
  file: "spatial-tabs",
  section: "Navigation",
  order: 30,
  short: "3D Goozz tabs: a sunken tray of triggers with the one indicator of the rule sliding beneath the active one, the panel rising in on gz-rise; the row scrolls and hides its scrollbar.",
  card: {
    what: "A sunken tray of triggers, the rule's one indicator sliding beneath the active one, the panel rising in as a tab takes its turn.",
    props: "label, value, onValueChange",
  },
  dependencies: ["three", "@react-three/fiber"],
  description:
    "3D Goozz tabs, the `.gz-tabs` of the kit with real depth: a sunken tray of triggers with the one indicator of the rule sliding beneath the active one while the label rises onto it, and the panel coming in on the rule's `gz-rise`. The list is a window that scrolls along its row and hides its scrollbar, as the 2D one does. Press a trigger with the pointer, a touch or a controller ray; on the keyboard the list is one tab stop whose arrow keys move inside it. Tactile plastic or Liquid Glass.",
  examples: [
    {
      id: "spatial-tabs-demo",
      description: "A tray of four tabs over their panels, one trigger carrying a glyph, on a 3D console. Press a trigger, orbit with the pointer, or toggle Liquid Glass.",
    },
  ],
  usage: `import { Canvas } from "@react-three/fiber"
import { SpatialProvider, SpatialTabs, SpatialTabsTrigger, SpatialTabsContent } from "@0xtrou/goozz-ui/spatial"

<SpatialProvider>
  <Canvas camera={{ position: [0, 0.4, 1.7], fov: 38 }}>
    <SpatialTabs label="Farm" defaultValue="fields" position={[0, 0.3, 0]}>
      <SpatialTabsTrigger value="fields" label="Fields" />
      <SpatialTabsTrigger value="barn" label="Barn" />
      <SpatialTabsContent value="fields"><PanelLine text="Rice and vegetable plots." /></SpatialTabsContent>
      <SpatialTabsContent value="barn"><PanelLine text="Chicken coop and fish pond." /></SpatialTabsContent>
    </SpatialTabs>
  </Canvas>
</SpatialProvider>`,
  props: [
    { name: "SpatialTabs: label", type: "string", default: "required", description: "The accessible name of the tab list." },
    { name: "SpatialTabs: value / defaultValue", type: "string", default: '""', description: "The tab that is active. Controlled with `value`, kept by the tabs with `defaultValue` — the first one, as Radix's are, when neither is given." },
    { name: "SpatialTabs: onValueChange", type: "(value: string) => void", default: "", description: "Called with the value of the tab that became active." },
    { name: "SpatialTabs: material / position / rotation / scale / id / children", type: "", default: "", description: "As every Spatial control takes them. Children are SpatialTabsTrigger and SpatialTabsContent elements." },
    { name: "SpatialTabsTrigger: value", type: "string", default: "required", description: "What the tab is worth to the tabs." },
    { name: "SpatialTabsTrigger: label", type: "string", default: "required", description: "Text of the trigger, set at the small type of the kit." },
    { name: "SpatialTabsTrigger: glyph", type: "SpatialGlyphName", default: "", description: "A glyph of the kit before the label, at the 26px the rule gives a trigger's svg, on the --gz-space-2 gap." },
    { name: "SpatialTabsTrigger: disabled", type: "boolean", default: "false", description: "Disables this trigger: it dims to 0.5 (.gz-tabs__trigger:disabled) and neither the pointer nor a key can choose it." },
    { name: "SpatialTabsContent: value", type: "string", default: "required", description: "The tab whose panel this is. Its pieces are placed in design px from the panel's top-left corner: the tray's width wide, --gz-space-4 below the tray." },
  ],
  notes: [
    "Built from the same numbers as the 2D `.gz-tabs__list`: 7px, --gz-space-1 and 9px of padding round the triggers inside its --gz-border-thick, the triggers at --gz-size-touch tall with --gz-space-4 of padding and their glyphs at 26px, the indicator riding 3px above its trigger's top (the 2D list translates it by the trigger's y - 3).",
    "The indicator slides on --gz-motion-slow with ease-bounce and the active label rises onto it on --gz-motion-base with ease-bounce — the rule's own transitions. The panel comes in on the rule's gz-rise, once each time its tab takes its turn; the other panels are not mounted, as Radix mounts none.",
    "The indicator is a flat piece, as the 2D span is: the dome of the rule inside its thin border with the lip of its inset shadow, and the drop and light of its box-shadow on planes behind it (SpatialCast) — flat enough that every label reads over it while it slides under the row, as the 2D one does. Under Liquid Glass it is a clear drop on a capsule, and the tray a capsule of tinted glass, as glass.css writes them.",
    "The list is a SpatialScroller that scrolls along its row with `scrollbar=\"none\"` — the one place the rule hides its scrollbar (scrollbar-width: none).",
    "Not carried yet: the phone layout of the 2D sheet (under 520px the triggers share the width and the glyph stands above the label), and `data-measured`'s fallback styling of the active trigger, which a 3D list never needs — it always knows where its indicator rides.",
  ],
};
