# Spatial Game Shell

The 2D game shell on the kit's boards: the playable stage with a HUD over it, side panels (a sheet on the view's left or right edge, a bottom sheet on a narrow view) and a centred overlay (a dialog over a dimmed stage). Each panel and the overlay has its own open state. Escape closes the top layer, a layer that keeps Escape holds it, and focus goes back to the stage when the last layer closes. The layers are reported through onLayersChange, last one on top.

Docs: https://framework.solo.engineer/goozz-ui/docs/components/spatial-game-shell/

Install: `npx shadcn@latest add goozz-ui/goozz-ui/spatial-game-shell`

### Usage

```tsx
import { Canvas } from "@react-three/fiber"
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
</SpatialProvider>
```

### Props

| Prop | Type | Default | Description |
|---|---|---|---|
| children | `ReactNode` | – | The playable stage: the scene and what sits on it. The mirror names it labels.stageLabel, as a region. |
| hud | `ReactNode` | – | Controls over the stage, placed in the shell's own space in metres (`position`), as the 2D HUD places them in its corners. |
| panels | `SpatialGameShellPanel[]` | `[]` | Side panels: id, open, onOpenChange, title, description, side ('left' | 'right'), closeOnEscape, closeOnBackdrop, children. Each is a sheet. |
| overlay | `SpatialGameShellOverlay` | – | The centred overlay: id, open, onOpenChange, title, description, size ('sm' | 'md' | 'lg'), closeOnEscape, closeOnBackdrop, children. A dialog. |
| mobileBreakpoint | `number` | `768` | The view's width in px under which panels become bottom sheets. |
| layout | `"container" \| "viewport"` | `"container"` | Accepted for parity with the 2D shell; in the view the shell is the view, so both stand the same way. |
| onStageFocus | `() => void` | – | Called when the last layer closes and focus returns to the stage. |
| onLayersChange | `(layers: ShellLayer[]) => void` | – | Called whenever the open layer stack changes: { id, kind: 'panel' | 'overlay', closeOnEscape, closeOnBackdrop }, the top one last. |
| labels | `Partial<GameShellLabels>` | `English` | `stageLabel` names the stage ('Playable viewport'). `close` is not carried yet: the close control is the board's own 'Close'. |
| id | `string` | `auto` | Stable id for SpatialA11yMirror and the shell's group. |
| material | `"plastic" \| "glass"` | `inherits data-material` | Tactile plastic, or Liquid Glass. |
| position / rotation / scale | `[number, number, number] / number` | `[0, 0, 0] / 1` | 3D transform in scene units (meters). |

Carried: the stage (a mirror region named as the 2D stage), the HUD over it, panels that slide from the left or the right edge and come up from the bottom under 768px, the centred overlay in its sm, md and lg widths (360, 480, 660), the layer stack and its order (onLayersChange), the focus returned to the stage when the last layer closes (onStageFocus), and Escape as game-shell-state.ts holds it: the top layer closes, a layer with closeOnEscape false keeps the key, and an open menu or a keyboard drag is served first.

Panels and overlays are SpatialLayer boards: a panel is the sheet's board and an overlay is the dialog's, so their faces, places, motion, scrim and close control are the kit's, from the rule. The 2D shell's own gradient face and its 8px ledge are not drawn on them: the board is the kit's.

The HUD is not view-locked. Its controls stand in the shell's own space (`position`, in metres), so they stay where the shell is in the world. A HUD that follows the view, as the 2D one follows the viewport, is a view-anchored layer; this shell has no such layer of its own yet. In a real XR session the HUD therefore does not follow the head.

Not carried yet: the grabber of a bottom panel and its 82% height cap (a bottom panel is as tall as its content); the 2D `layout` of a container (a 520px floor); the `labels.close` text of the close control; the 2D backdrop blur (the scrim is the layer's); `closeOnEscape` is held at the shell, so a panel that keeps Escape is still closed by its own close control.

### Example

```tsx
import * as React from "react";
import { SpatialButton, SpatialGameShell, SpatialText, useGoozzSpatialTheme, useSpatialDialogFlow, type SpatialGameShellPanel, type SpatialGameShellOverlay } from "@/spatial";
import { GoozzConsole, SpatialDemoFrame } from "@/docs/spatial/demo-stage";

/** The HUD's buttons: a column left of centre, in the shell's space (metres), so the three stay in a phone's frame too. */
const HUD = {
  bag: [-0.15, 0.6, 0.05] as [number, number, number],
  map: [-0.15, 0.36, 0.05] as [number, number, number],
  pause: [-0.15, 0.12, 0.05] as [number, number, number],
};

/** The rows of the side panel: one button the room of the board gives it, under the title. */
function PanelRows({ onUse }: { onUse: () => void }) {
  const flow = useSpatialDialogFlow();
  const { tokens } = useGoozzSpatialTheme();
  if (!flow) return null;
  return <SpatialButton id="demo-shell-use" label="Use potion" variant="secondary" box={{ x: 0, y: flow.at, width: flow.width, height: tokens.size.controlMd }} onPress={onUse} />;
}

/** The rows of the overlay: Resume, which closes it. */
function OverlayRows({ onResume }: { onResume: () => void }) {
  const flow = useSpatialDialogFlow();
  const { tokens } = useGoozzSpatialTheme();
  if (!flow) return null;
  return <SpatialButton id="demo-shell-resume" label="Resume" variant="primary" box={{ x: 0, y: flow.at, width: flow.width, height: tokens.size.controlMd }} onPress={onResume} />;
}

export default function SpatialGameShellDemo() {
  const [bag, setBag] = React.useState(false);
  const [pause, setPause] = React.useState(false);
  const [map, setMap] = React.useState(false);
  const [status, setStatus] = React.useState("Playing: the stage is free.");
  /** A HUD button opens its board and says so, as the board's own close does. */
  const openBoard = (name: "bag" | "map" | "pause") => {
    if (name === "bag") setBag(true);
    else if (name === "map") setMap(true);
    else setPause(true);
    setStatus(name === "pause" ? "Pause: open." : `${name === "bag" ? "Bag" : "Map"}: open.`);
  };

  const panels: SpatialGameShellPanel[] = [
    {
      id: "bag",
      open: bag,
      onOpenChange: (next) => {
        setBag(next);
        setStatus(next ? "Bag: open." : "Bag: closed.");
      },
      title: "Bag",
      description: "What you carry",
      side: "right",
      distance: 2.4,
      children: <PanelRows onUse={() => setStatus("Used a potion.")} />,
    },
    {
      id: "map",
      open: map,
      onOpenChange: (next) => {
        setMap(next);
        setStatus(next ? "Map: open." : "Map: closed.");
      },
      title: "Map",
      side: "left",
      distance: 2.4,
    },
  ];
  const overlay: SpatialGameShellOverlay = {
    id: "pause",
    open: pause,
    onOpenChange: (next) => {
      setPause(next);
      setStatus(next ? "Pause: open." : "Pause: closed.");
    },
    title: "Paused",
    description: "The game waits",
    size: "sm",
    distance: 2.2,
    children: <OverlayRows onResume={() => setPause(false)} />,
  };

  return (
    <SpatialDemoFrame status={status} camera={{ position: [0.1, 0.5, 1.55], fov: 38 }} target={[0, 0.3, 0]} orbit={{ minDistance: 0.6, maxDistance: 4.8 }}>
      <GoozzConsole />
      <SpatialGameShell
        id="demo-game-shell"
        panels={panels}
        overlay={overlay}
        onStageFocus={() => setStatus((s) => (s.endsWith("open.") || s.endsWith("closed.") ? `${s} Focus is back on the stage.` : s))}
        hud={
          <>
            <SpatialButton id="demo-shell-hud-bag" label="Bag" variant="outline" size="sm" position={HUD.bag} onPress={() => openBoard("bag")} />
            <SpatialButton id="demo-shell-hud-map" label="Map" variant="outline" size="sm" position={HUD.map} onPress={() => openBoard("map")} />
            <SpatialButton id="demo-shell-hud-pause" label="Pause" variant="outline" size="sm" position={HUD.pause} onPress={() => openBoard("pause")} />
          </>
        }
      >
        <SpatialText variant="heading" position={[0.45, 0, 0.02]}>
          The stage
        </SpatialText>
      </SpatialGameShell>
    </SpatialDemoFrame>
  );
}
```

### Source (spatial/components/spatial-game-shell.tsx)

```tsx
// The kit's game shell with real depth (.gz-gameshell in components.css, drawn in 2D by src/components/ui/game-shell.tsx):
// the playable stage, a HUD over it, side panels that slide in from an edge, and a centred overlay that bounces in over a
// dimmed stage. Every panel and the overlay is a SpatialLayer (a sheet and a dialog: their faces, their place, their
// motion and their scrim are the layer's, from the rule); the stage is a mirror region; the layer stack, Escape and the
// return of focus to the stage are the state module's (game-shell-state.ts), copied from the 2D rules. The open state
// is the app's: `open` and `onOpenChange` on each panel and the overlay.
// Where the 2D shell takes its panels and overlay as children (GameShellPanel, GameShellOverlay), the 3D one takes them as
// the `panels` and `overlay` props, and the HUD as the `hud` prop: a floating board has to be declared where it is drawn.
import * as React from "react";
import { useThree } from "@react-three/fiber";
import type { GoozzSpatialMaterial } from "../material";
import { SpatialGroupContext, useSpatialGroup } from "../input";
import { SpatialLayer } from "../layer";
import { useGoozzSpatialTheme } from "../theme";
import { SpatialBoardBody, SpatialBoardClose } from "./spatial-dialog";
import {
  GAME_SHELL,
  GAME_SHELL_LABELS,
  escapeAction,
  overlayWidth,
  panelSide,
  stageFocusAfter,
  syncLayerOrder,
  type GameShellLabels,
  type ShellLayer,
} from "../game-shell-state";

/**
 * The close control of a panel or an overlay: the board's own close, labelled as a control of the shell so a pointer can
 * find it by its name (the board's close has no label prop of its own). The label is not forwarded to the board's close.
 */
function ShellClose({ id, label, finish, onPress, material }: { id: string; label: string; finish: "sheet" | "dialog"; onPress: () => void; material?: GoozzSpatialMaterial }) {
  return <SpatialBoardClose id={`${id}-close-${label.toLowerCase()}`} finish={finish} onPress={onPress} material={material} />;
}

/** A side panel of the shell (GameShellPanel in 2D): it slides in from its side, or up from the bottom under the mobile breakpoint. */
export type SpatialGameShellPanel = {
  /** Unique layer id in the shell's stack. */
  id: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Heading of the panel (.gz-gameshell__panel-title). It names the panel for a screen reader. */
  title: string;
  description?: string;
  /** The side it slides from on a wide view. Default "right". */
  side?: "left" | "right";
  /** Whether Escape closes it, when it is the top layer. Default true. */
  closeOnEscape?: boolean;
  /** Whether a press outside closes it. Default: on under the mobile breakpoint, as the 2D backdrop is. */
  closeOnBackdrop?: boolean;
  /** How far in front of the camera the panel stands, in metres: a longer one shows a narrower panel on the view's edge. */
  distance?: number;
  children?: React.ReactNode;
};

/** The centred overlay of the shell (GameShellOverlay in 2D). */
export type SpatialGameShellOverlay = {
  id: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  size?: "sm" | "md" | "lg";
  closeOnEscape?: boolean;
  /** Default true: a press outside closes the overlay, as the 2D backdrop does. */
  closeOnBackdrop?: boolean;
  /** How far in front of the camera the overlay stands, in metres. */
  distance?: number;
  children?: React.ReactNode;
};

export type SpatialGameShellProps = {
  /** Stable id for SpatialA11yMirror and the shell's own group: automatic when omitted. */
  id?: string;
  /** The playable stage: the scene and what sits on it. The mirror region is named labels.stageLabel. */
  children?: React.ReactNode;
  /** What the HUD shows over the stage: controls the app places in the shell's space, in metres. */
  hud?: React.ReactNode;
  /** The side panels of the shell, each its own open state. */
  panels?: SpatialGameShellPanel[];
  /** The centred overlay of the shell, when there is one. */
  overlay?: SpatialGameShellOverlay;
  /** Breakpoint in px below which panels switch from docked side drawers to bottom sheets (the view's width). Default 768. */
  mobileBreakpoint?: number;
  /** Layout height mode of the 2D shell (accepted, not drawn: in the view the shell is the view). */
  layout?: "container" | "viewport";
  /** Fired when all layers close and focus returns to the playable stage. */
  onStageFocus?: () => void;
  /** Fired whenever the open layer stack changes: the panels and the overlay, the last one on top. */
  onLayersChange?: (layers: readonly ShellLayer[]) => void;
  /** Localised UI strings. `stageLabel` names the stage; `close` is not carried yet (the close control is the board's own). */
  labels?: Partial<GameShellLabels>;
  material?: GoozzSpatialMaterial;
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
};

/**
 * 3D game shell: the playable stage with a HUD over it, side panels that slide in and an overlay that bounces in
 * over a dimmed stage. Press a panel's close control, Escape (the top layer closes, and a layer that keeps Escape holds
 * it), or a press outside a dismissible layer: each one closes what it stands on.
 */
function SpatialGameShell({
  id,
  children,
  hud,
  panels = [],
  overlay,
  mobileBreakpoint = GAME_SHELL.mobileBreakpoint,
  onStageFocus,
  onLayersChange,
  labels: labelsProp,
  material,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
}: SpatialGameShellProps) {
  const labels: GameShellLabels = { ...GAME_SHELL_LABELS, ...labelsProp };
  const groupId = id ?? `spatial-game-shell-${React.useId()}`;
  const viewWidth = useThree((state) => state.size.width);
  const isMobile = viewWidth < mobileBreakpoint;
  const { tokens } = useGoozzSpatialTheme(material);
  const stage = useSpatialGroup(`${groupId}-stage`, labels.stageLabel, "region");

  // The layers that are open, in the order they were opened (the 2D shell's stack), and what each one is.
  const declared: { layer: ShellLayer; open: boolean; close: () => void; title: string }[] = [
    ...panels.map((panel) => ({
      layer: { id: panel.id, kind: "panel" as const, closeOnEscape: panel.closeOnEscape ?? true, closeOnBackdrop: panel.closeOnBackdrop ?? isMobile },
      open: panel.open,
      close: () => panel.onOpenChange(false),
      title: panel.title,
    })),
    ...(overlay
      ? [{ layer: { id: overlay.id, kind: "overlay" as const, closeOnEscape: overlay.closeOnEscape ?? true, closeOnBackdrop: overlay.closeOnBackdrop ?? true }, open: overlay.open, close: () => overlay.onOpenChange(false), title: overlay.title }]
      : []),
  ];
  const openKey = declared.filter((d) => d.open).map((d) => d.layer.id).join("|");
  const [order, setOrder] = React.useState<string[]>([]);
  React.useEffect(() => {
    setOrder((previous) => syncLayerOrder(previous, openKey ? openKey.split("|") : []));
  }, [openKey]);
  const layers: ShellLayer[] = order.map((layerId) => declared.find((d) => d.layer.id === layerId)?.layer).filter((l): l is ShellLayer => !!l);

  // What the app hears: the stack whenever it changes, and the stage's focus when the last layer closes.
  const onLayersChangeRef = React.useRef(onLayersChange);
  onLayersChangeRef.current = onLayersChange;
  const onStageFocusRef = React.useRef(onStageFocus);
  onStageFocusRef.current = onStageFocus;
  const layersRef = React.useRef<ShellLayer[]>([]);
  const closersRef = React.useRef(new Map<string, () => void>());
  closersRef.current = new Map(declared.map((d) => [d.layer.id, d.close]));
  const lastCount = React.useRef(0);
  React.useEffect(() => {
    const previous = lastCount.current;
    lastCount.current = layers.length;
    layersRef.current = layers;
    onLayersChangeRef.current?.(layers);
    if (stageFocusAfter(previous, layers.length)) onStageFocusRef.current?.();
    // The stack's identity is its ids: a re-render that keeps them changes nothing.
  }, [order.join("|")]);

  // Escape, as the 2D shell takes it: the top layer closes if it allows it, a layer that keeps Escape holds it, and a
  // popup or a keyboard drag is served first. A layer's own board closes the layer the focus is in; with the focus on the
  // stage the top layer closes here.
  React.useEffect(() => {
    if (typeof window === "undefined") return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape" || e.defaultPrevented) return;
      const action = escapeAction(layersRef.current, {
        popupOpen: !!document.querySelector('[role="menu"], [role="listbox"]'),
        grabbed: !!document.querySelector('[data-grabbed="true"], [aria-grabbed="true"]'),
      });
      if (action.type === "none") return;
      // A layer the focus is in closes by its own node, which must still hear the key.
      if (action.type === "close" && document.activeElement?.closest('[aria-modal="true"]')) return;
      e.preventDefault();
      e.stopPropagation();
      if (action.type === "close") closersRef.current.get(action.id)?.();
    };
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, []);

  const side = (s: "left" | "right" | undefined) => panelSide(s ?? "right", viewWidth, mobileBreakpoint);
  const panelPad = GAME_SHELL.bodyPad;
  const gap = tokens.space["4"];

  return (
    <group position={position} rotation={rotation} scale={scale} name={groupId} userData={{ spatialLabel: labels.stageLabel }}>
      {/* The stage: the scene the game draws, as a mirror region. */}
      <SpatialGroupContext.Provider value={stage}>
        <group name={`${groupId}-stage`}>{children}</group>
      </SpatialGroupContext.Provider>

      {/* The HUD: controls placed in the shell's own space, over the stage. */}
      {hud && <group name={`${groupId}-hud`}>{hud}</group>}

      {/* The side panels: a sheet on the view's edge (a bottom sheet under the breakpoint). */}
      {panels.map((panel) => (
        <SpatialLayer
          key={panel.id}
          kind="sheet"
          size={{ width: GAME_SHELL.panelWidth, height: "auto" }}
          side={side(panel.side)}
          margin={{ top: GAME_SHELL.panelInset, right: GAME_SHELL.panelInset, bottom: GAME_SHELL.panelInset, left: GAME_SHELL.panelInset }}
          padding={{ top: panelPad, right: panelPad, bottom: panelPad, left: panelPad }}
          open={panel.open}
          onOpenChange={(next) => {
            if (!next) panel.onOpenChange(false);
          }}
          dismissible={panel.closeOnBackdrop ?? isMobile}
          distance={panel.distance}
          label={panel.title}
          material={material}
        >
          <SpatialBoardBody title={panel.title} description={panel.description} gap={gap}>
            {panel.children}
          </SpatialBoardBody>
          <ShellClose id={panel.id} label="Close" finish="sheet" onPress={() => panel.onOpenChange(false)} material={material} />
        </SpatialLayer>
      ))}

      {/* The overlay: a dialog over the dimmed stage, its width the 2D size's. */}
      {overlay && (
        <SpatialLayer
          key={overlay.id}
          kind="dialog"
          size={{ width: overlayWidth(overlay.size), height: "auto" }}
          padding={{ top: GAME_SHELL.overlayWrapPad, right: GAME_SHELL.overlayWrapPad, bottom: GAME_SHELL.overlayWrapPad, left: GAME_SHELL.overlayWrapPad }}
          open={overlay.open}
          onOpenChange={(next) => {
            if (!next) overlay.onOpenChange(false);
          }}
          dismissible={overlay.closeOnBackdrop ?? true}
          distance={overlay.distance}
          label={overlay.title}
          material={material}
        >
          <SpatialBoardBody title={overlay.title} description={overlay.description} gap={gap}>
            {overlay.children}
          </SpatialBoardBody>
          <ShellClose id={overlay.id} label="Close" finish="dialog" onPress={() => overlay.onOpenChange(false)} material={material} />
        </SpatialLayer>
      )}
    </group>
  );
}

export { SpatialGameShell };
```

npm: `import { SpatialGameShell } from "@0xtrou/goozz-ui/spatial"` (after `npm install @0xtrou/goozz-ui three @react-three/fiber @react-three/xr`, `import "@0xtrou/goozz-ui/fonts.css"` and `import "@0xtrou/goozz-ui/styles.css"`, or `"@0xtrou/goozz-ui/goozz.css"` on Tailwind CSS v4).

Types: `import type { SpatialGameShellPanel, SpatialGameShellOverlay } from "@0xtrou/goozz-ui/spatial"`
