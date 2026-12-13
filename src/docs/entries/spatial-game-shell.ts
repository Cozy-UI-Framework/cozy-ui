import type { ComponentDoc } from "../content";

export const doc: ComponentDoc = {
  slug: "spatial-game-shell",
  title: "Spatial Game Shell",
  file: "spatial-game-shell",
  section: "Game kit",
  order: 70,
  short: "3D Goozz game shell: the playable stage, a HUD over it, side panels that slide in, and a centred overlay over a dimmed stage.",
  card: {
    what: "The game's frame in depth: a stage with a HUD over it, side panels that slide in from an edge, and an overlay that bounces in.",
    props: "panels, overlay, hud, onLayersChange, onStageFocus, mobileBreakpoint",
  },
  dependencies: ["three", "@react-three/fiber"],
  description:
    "The 2D game shell on the kit's boards: the playable stage with a HUD over it, side panels (a sheet on the view's left or right edge, a bottom sheet on a narrow view) and a centred overlay (a dialog over a dimmed stage). Each panel and the overlay has its own open state. Escape closes the top layer, a layer that keeps Escape holds it, and focus goes back to the stage when the last layer closes. The layers are reported through onLayersChange, last one on top.",
  examples: [
    {
      id: "spatial-game-shell-demo",
      description: "A stage with three HUD buttons: Bag and Map open side panels, Pause opens an overlay. Open a panel, close it with its own control, press Escape to close the top layer.",
    },
  ],
  usage: `import { Canvas } from "@react-three/fiber"
import { SpatialProvider, SpatialA11yMirror, SpatialGameShell, SpatialButton } from "@0xtrou/goozz-ui/spatial"

<SpatialProvider>
  <Canvas camera={{ position: [0.1, 0.5, 1.55], fov: 38 }}>
    <SpatialGameShell
      panels={[{ id: "bag", open: bagOpen, onOpenChange: setBagOpen, title: "Bag", side: "right" }]}
      overlay={{ id: "pause", open: paused, onOpenChange: setPaused, title: "Paused", size: "sm" }}
      hud={<SpatialButton id="hud-bag" label="Bag" variant="outline" size="sm" position={[-0.8, 0.5, 0.05]} onPress={() => setBagOpen(true)} />}
      onLayersChange={(layers) => setTop(layers.at(-1)?.id)}
    >
      <Scene />
    </SpatialGameShell>
  </Canvas>
  <SpatialA11yMirror />
</SpatialProvider>`,
  props: [
    { name: "children", type: "ReactNode", default: "", description: "The playable stage: the scene and what sits on it. The mirror names it labels.stageLabel, as a region." },
    { name: "hud", type: "ReactNode", default: "", description: "Controls over the stage, placed in the shell's own space in metres (`position`), as the 2D HUD places them in its corners." },
    { name: "panels", type: "SpatialGameShellPanel[]", default: "[]", description: "Side panels: id, open, onOpenChange, title, description, side ('left' | 'right'), closeOnEscape, closeOnBackdrop, children. Each is a sheet." },
    { name: "overlay", type: "SpatialGameShellOverlay", default: "", description: "The centred overlay: id, open, onOpenChange, title, description, size ('sm' | 'md' | 'lg'), closeOnEscape, closeOnBackdrop, children. A dialog." },
    { name: "mobileBreakpoint", type: "number", default: "768", description: "The view's width in px under which panels become bottom sheets." },
    { name: "layout", type: '"container" | "viewport"', default: '"container"', description: "Accepted for parity with the 2D shell; in the view the shell is the view, so both stand the same way." },
    { name: "onStageFocus", type: "() => void", default: "", description: "Called when the last layer closes and focus returns to the stage." },
    { name: "onLayersChange", type: "(layers: ShellLayer[]) => void", default: "", description: "Called whenever the open layer stack changes: { id, kind: 'panel' | 'overlay', closeOnEscape, closeOnBackdrop }, the top one last." },
    { name: "labels", type: "Partial<GameShellLabels>", default: "English", description: "`stageLabel` names the stage ('Playable viewport'). `close` is not carried yet: the close control is the board's own 'Close'." },
    { name: "id", type: "string", default: "auto", description: "Stable id for SpatialA11yMirror and the shell's group." },
    { name: "material", type: '"plastic" | "glass"', default: "inherits data-material", description: "Tactile plastic, or Liquid Glass." },
    { name: "position / rotation / scale", type: "[number, number, number] / number", default: "[0, 0, 0] / 1", description: "3D transform in scene units (meters)." },
  ],
  notes: [
    "Carried: the stage (a mirror region named as the 2D stage), the HUD over it, panels that slide from the left or the right edge and come up from the bottom under 768px, the centred overlay in its sm, md and lg widths (360, 480, 660), the layer stack and its order (onLayersChange), the focus returned to the stage when the last layer closes (onStageFocus), and Escape as game-shell-state.ts holds it: the top layer closes, a layer with closeOnEscape false keeps the key, and an open menu or a keyboard drag is served first.",
    "Panels and overlays are SpatialLayer boards: a panel is the sheet's board and an overlay is the dialog's, so their faces, places, motion, scrim and close control are the kit's, from the rule. The 2D shell's own gradient face and its 8px ledge are not drawn on them: the board is the kit's.",
    "The HUD is not view-locked. Its controls stand in the shell's own space (`position`, in metres), so they stay where the shell is in the world. A HUD that follows the view, as the 2D one follows the viewport, is a view-anchored layer; this shell has no such layer of its own yet. In a real XR session the HUD therefore does not follow the head.",
    "Not carried yet: the grabber of a bottom panel and its 82% height cap (a bottom panel is as tall as its content); the 2D `layout` of a container (a 520px floor); the `labels.close` text of the close control; the 2D backdrop blur (the scrim is the layer's); `closeOnEscape` is held at the shell, so a panel that keeps Escape is still closed by its own close control.",
  ],
};
