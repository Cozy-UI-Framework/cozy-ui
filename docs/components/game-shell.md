# Game Shell

Desktop and mobile shell for games and simulations: a full-bleed stage, floating HUD slots that let clicks pass through, side panels that turn into touch bottom sheets on phones, and stacked overlays with LIFO Escape dismissal and focus restoration.

Docs: https://framework.solo.engineer/goozz-ui/docs/components/game-shell/

Install: `npx shadcn@latest add goozz-ui/goozz-ui/game-shell`

### Usage

```tsx
import {
  GameShell,
  GameShellStage,
  GameShellHud,
  GameShellPanel,
  GameShellOverlay,
} from "@/components/ui/game-shell"

<GameShell onStageFocus={() => resumeSceneInput()}>
  <GameShellStage label="Village viewport">
    <YourGameOr3DScene />
  </GameShellStage>
  <GameShellHud position="top">
    <Button onClick={() => setBagOpen(true)}>Inventory</Button>
  </GameShellHud>
  <GameShellPanel open={bagOpen} onOpenChange={setBagOpen} title="Inventory">
    <Inventory items={bag} onItemSelect={(item) => setInspected(item)} />
  </GameShellPanel>
  <GameShellOverlay open={!!inspected} onOpenChange={(o) => !o && setInspected(null)} title="Item details">
    {inspected && <ItemInfo item={inspected} variant="panel" />}
  </GameShellOverlay>
</GameShell>
```

### Props

| Prop | Type | Default | Description |
|---|---|---|---|
| layout | `"container" \| "viewport"` | `"container"` | "container" fills its parent (min 520 px); "viewport" fills 100dvh edge-to-edge. |
| mobileBreakpoint | `number` | `768` | Viewport width in px below which GameShellPanel switches from a docked side drawer to a touch-friendly bottom sheet. |
| onStageFocus | `() => void` | – | Fired when the last open layer closes and focus returns to GameShellStage. |
| onLayersChange | `(layers: readonly ShellLayer[]) => void` | – | Fired whenever the open LIFO layer stack changes. |
| GameShellHud position | `"top" \| "bottom" \| "top-left" \| "top-right" \| "bottom-left" \| "bottom-right" \| "full"` | `"top"` | HUD anchor slot. The wrapper uses pointer-events: none so empty space passes clicks and touch to the stage. |
| GameShellPanel side / backdrop | `"left" \| "right" / "auto" \| "always" \| "never"` | `"right" / "auto"` | "auto" docks non-blockingly on desktop so you can still interact with the stage, and adds a tap-to-close backdrop on mobile. |
| GameShellOverlay size | `"sm" \| "md" \| "lg"` | `"md"` | Modal layer that always stacks above open panels; Escape closes only the top layer. |
| useGameShell() | `hook` | – | Returns { layers, topLayerId, isMobile, closeTop, focusStage } for HUD indicators or custom actions. |

Layers close strictly LIFO: pressing Escape while Inventory and Item Info are both open closes Item Info first and restores focus to the item trigger inside Inventory; pressing Escape again closes Inventory and returns focus to GameShellStage.

Empty space inside GameShellHud passes pointer and touch events straight through to GameShellStage.

On mobile viewports (< mobileBreakpoint), panels become rounded bottom sheets with a grab handle, backdrop tap-to-close and safe-area padding.

### Example

```tsx
import * as React from "react";
import {
  GameShell,
  GameShellHud,
  GameShellOverlay,
  GameShellPanel,
  GameShellStage,
  useGameShell,
} from "@/components/ui/game-shell";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Inventory } from "@/components/ui/inventory";
import { ItemInfo } from "@/components/ui/item-info";
import type { GameItem } from "@/components/ui/game-core";
import { BAG, ITEMS } from "./game-data";

function ShellStatusBadge() {
  const { layers, isMobile } = useGameShell();
  return (
    <div className="flex flex-wrap items-center gap-2">
      <Badge variant="secondary">{isMobile ? "Mobile sheet" : "Desktop dock"}</Badge>
      <Badge variant={layers.length ? "primary" : "outline"}>
        Layers: {layers.length ? layers.map((l) => l.id).join(" → ") : "stage active"}
      </Badge>
    </div>
  );
}

export default function Demo() {
  const [bag, setBag] = React.useState(BAG);
  const [bagOpen, setBagOpen] = React.useState(false);
  const [inspected, setInspected] = React.useState<GameItem | null>(null);
  const [stageClicks, setStageClicks] = React.useState(0);
  const [events, setEvents] = React.useState<string[]>(["Stage ready. Open Inventory, pick an item, then press Escape twice."]);

  const log = React.useCallback((msg: string) => {
    setEvents((prev) => [msg, ...prev].slice(0, 5));
  }, []);

  return (
    <div className="grid w-full gap-3">
      <GameShell
        onStageFocus={() => log("Focus returned to stage (gameplay input active)")}
        onLayersChange={(layers) => log(layers.length ? `Stack: [${layers.map((l) => l.id).join(" → ")}]` : "All layers closed")}
      >
        <GameShellStage
          label="Cloudvale meadow stage"
          onClick={() => {
            setStageClicks((c) => c + 1);
            log(`Stage tap #${stageClicks + 1}`);
          }}
        >
          <div
            className="flex h-full min-h-[520px] flex-col items-center justify-center gap-3 p-6 text-center"
            style={{
              background:
                "radial-gradient(60% 55% at 50% 35%, color-mix(in srgb, var(--gz-reward) 24%, var(--gz-page-sky)), var(--gz-page))",
            }}
          >
            <div className="text-xl font-bold">Playable Stage</div>
            <p className="max-w-sm text-sm text-[var(--gz-text-muted)]">
              Click or tap anywhere here to verify scene input passes through empty HUD space. Taps received:{" "}
              <strong>{stageClicks}</strong>
            </p>
            <div className="flex flex-wrap justify-center gap-2">
              <Button variant="default" onClick={(e) => { e.stopPropagation(); setBagOpen(true); }}>
                Open Inventory
              </Button>
              <Button
                variant="secondary"
                onClick={(e) => {
                  e.stopPropagation();
                  setBagOpen(true);
                  setInspected(ITEMS.gem);
                }}
              >
                Open Inventory + Item Info
              </Button>
            </div>
          </div>
        </GameShellStage>

        <GameShellHud position="top">
          <ShellStatusBadge />
          <div className="flex items-center gap-2">
            <Button size="sm" variant="reward" onClick={() => setBagOpen((o) => !o)}>
              {bagOpen ? "Hide Bag" : "Bag"}
            </Button>
          </div>
        </GameShellHud>

        <GameShellHud position="bottom">
          <Badge variant="outline">Tip: Escape closes 1 layer at a time</Badge>
        </GameShellHud>

        <GameShellPanel
          layerId="inventory"
          open={bagOpen}
          onOpenChange={(open) => {
            setBagOpen(open);
            if (!open) setInspected(null);
          }}
          title="Backpack"
          description="Pick any item to inspect it in a stacked overlay."
        >
          <Inventory
            items={bag}
            onItemsChange={setBag}
            slots={18}
            columns={3}
            onSelect={(item) => {
              if (item) {
                setInspected(item);
                log(`Opened Item Info for ${item.name}`);
              }
            }}
          />
        </GameShellPanel>

        <GameShellOverlay
          layerId="item-info"
          open={!!inspected}
          onOpenChange={(open) => {
            if (!open) setInspected(null);
          }}
          title={inspected?.name ?? "Item details"}
          description="Press Escape or tap outside to close only this layer."
          size="sm"
        >
          {inspected && (
            <ItemInfo
              item={inspected}
              variant="panel"
              actions={[
                {
                  id: "use",
                  label: "Use",
                  variant: "reward",
                  onSelect: (it) => {
                    log(`Used ${it.name}`);
                    setInspected(null);
                  },
                },
              ]}
            />
          )}
        </GameShellOverlay>
      </GameShell>

      <div className="rounded-xl border-2 border-[var(--gz-outline-soft)] bg-[var(--gz-surface-sunken)] p-3 text-xs text-[var(--gz-text-muted)]" aria-live="polite">
        <div className="mb-1 font-semibold text-[var(--gz-text)]">Callback &amp; focus log</div>
        {events.map((line, i) => (
          <div key={i}>{line}</div>
        ))}
      </div>
    </div>
  );
}
```

### Source (components/ui/game-shell.tsx)

```tsx
import * as React from "react";
import { cn } from "@/lib/utils";
import { CloseGlyph } from "./glyphs";
import { Button } from "./button";
import { useOptionalGoozzSound } from "./sound";
import {
  layerDepth,
  popEscapeLayer,
  pushLayer,
  removeLayer,
  topLayer,
  type ShellLayer,
  type ShellLayerKind,
} from "@/lib/layer-stack";

export type GameShellLabels = {
  close: string;
  stageLabel: string;
};

export const DEFAULT_GAME_SHELL_LABELS: GameShellLabels = {
  close: "Close",
  stageLabel: "Playable viewport",
};

type RegisteredLayer = ShellLayer & {
  onClose: () => void;
  opener: HTMLElement | null;
  node: HTMLElement | null;
};

export type GameShellContextValue = {
  layers: readonly ShellLayer[];
  topLayerId: string | undefined;
  isMobile: boolean;
  closeTop: () => boolean;
  focusStage: () => void;
  labels: GameShellLabels;
  /** Internal: register/unregister an open layer and track its opener for focus restoration. */
  registerLayer: (entry: RegisteredLayer) => void;
  unregisterLayer: (id: string) => void;
  updateLayerNode: (id: string, node: HTMLElement | null) => void;
  stageRef: React.RefObject<HTMLDivElement | null>;
  shellRef: React.RefObject<HTMLDivElement | null>;
  isKeyboardModality: () => boolean;
};

const GameShellContext = React.createContext<GameShellContextValue | null>(null);

export function useGameShell(): GameShellContextValue {
  const ctx = React.useContext(GameShellContext);
  if (!ctx) throw new Error("useGameShell must be used inside <GameShell>");
  return ctx;
}

function useViewportMobile(breakpoint: number): boolean {
  const [mobile, setMobile] = React.useState(false);
  React.useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const mql = window.matchMedia(`(max-width: ${breakpoint - 1}px)`);
    const sync = () => setMobile(mql.matches);
    sync();
    mql.addEventListener("change", sync);
    return () => mql.removeEventListener("change", sync);
  }, [breakpoint]);
  return mobile;
}

export type GameShellProps = React.ComponentProps<"div"> & {
  /** Breakpoint in px below which panels switch from docked side drawers to touch-friendly bottom sheets. */
  mobileBreakpoint?: number;
  /** Layout height mode: "container" fills parent (min-height 520px), "viewport" fills 100dvh. */
  layout?: "container" | "viewport";
  /** Fired when all layers close and focus/input returns to the playable stage. */
  onStageFocus?: () => void;
  /** Fired whenever the open layer stack changes. */
  onLayersChange?: (layers: readonly ShellLayer[]) => void;
  /** Localised UI strings. */
  labels?: Partial<GameShellLabels>;
};

function GameShell({
  className,
  children,
  mobileBreakpoint = 768,
  layout = "container",
  onStageFocus,
  onLayersChange,
  labels: labelsProp,
  ...props
}: GameShellProps) {
  const labels = React.useMemo(() => ({ ...DEFAULT_GAME_SHELL_LABELS, ...labelsProp }), [labelsProp]);
  const sfx = useOptionalGoozzSound();
  const sfxRef = React.useRef(sfx);
  sfxRef.current = sfx;
  const isMobile = useViewportMobile(mobileBreakpoint);
  const [layers, setLayers] = React.useState<ShellLayer[]>([]);
  const layersRef = React.useRef<ShellLayer[]>([]);
  const metaRef = React.useRef<Map<string, RegisteredLayer>>(new Map());
  const stageRef = React.useRef<HTMLDivElement | null>(null);
  const shellRef = React.useRef<HTMLDivElement | null>(null);
  const modalityRef = React.useRef<"pointer" | "keyboard">("pointer");
  const isKeyboardModality = React.useCallback(() => modalityRef.current === "keyboard", []);
  const onStageFocusRef = React.useRef(onStageFocus);
  onStageFocusRef.current = onStageFocus;
  const onLayersChangeRef = React.useRef(onLayersChange);
  onLayersChangeRef.current = onLayersChange;

  React.useEffect(() => {
    if (typeof window === "undefined") return;
    const onPointerDown = () => {
      modalityRef.current = "pointer";
      shellRef.current?.removeAttribute("data-focus-modality");
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === "Tab" || e.key === "Escape" || e.key.startsWith("Arrow") || e.key === "Enter" || e.key === " ") {
        modalityRef.current = "keyboard";
        shellRef.current?.setAttribute("data-focus-modality", "keyboard");
      }
    };
    window.addEventListener("pointerdown", onPointerDown, true);
    window.addEventListener("keydown", onKeyDown, true);
    return () => {
      window.removeEventListener("pointerdown", onPointerDown, true);
      window.removeEventListener("keydown", onKeyDown, true);
    };
  }, []);

  const commitLayers = React.useCallback((next: ShellLayer[]) => {
    layersRef.current = next;
    setLayers(next);
    onLayersChangeRef.current?.(next);
  }, []);

  const focusStage = React.useCallback(() => {
    const stage = stageRef.current;
    if (modalityRef.current === "keyboard" && stage && stage.isConnected) {
      stage.focus({ preventScroll: true });
    }
    onStageFocusRef.current?.();
  }, []);

  const registerLayer = React.useCallback(
    (entry: RegisteredLayer) => {
      const existing = metaRef.current.get(entry.id);
      metaRef.current.set(entry.id, {
        ...entry,
        opener: existing?.opener ?? entry.opener,
        node: entry.node ?? existing?.node ?? null,
      });
      const next = pushLayer(layersRef.current, {
        id: entry.id,
        kind: entry.kind,
        closeOnEscape: entry.closeOnEscape,
        closeOnBackdrop: entry.closeOnBackdrop,
      });
      if (!existing) sfxRef.current?.play("panelOpen");
      commitLayers(next);
    },
    [commitLayers],
  );

  const unregisterLayer = React.useCallback(
    (id: string) => {
      const closing = metaRef.current.get(id);
      metaRef.current.delete(id);
      const next = removeLayer(layersRef.current, id);
      commitLayers(next);

      if (!closing) return;
      sfxRef.current?.play("panelClose");
      const remainingTop = topLayer(next);
      // Restore focus after React finishes unmounting the closed layer (only moving DOM focus for keyboard modality
      // so pointer clicks never trigger auto-focus square rings on 3D stages or panels).
      const restore = () => {
        if (modalityRef.current !== "keyboard") {
          if (!remainingTop) onStageFocusRef.current?.();
          return;
        }
        if (remainingTop) {
          const topMeta = metaRef.current.get(remainingTop.id);
          if (closing.opener && closing.opener.isConnected && (!topMeta?.node || topMeta.node.contains(closing.opener))) {
            closing.opener.focus({ preventScroll: true });
            return;
          }
          if (topMeta?.node && topMeta.node.isConnected) {
            topMeta.node.focus({ preventScroll: true });
            return;
          }
        }
        // All layers closed: return focus to the stage so gameplay/scene input resumes immediately.
        if (closing.opener && closing.opener.isConnected && stageRef.current?.contains(closing.opener)) {
          closing.opener.focus({ preventScroll: true });
          onStageFocusRef.current?.();
          return;
        }
        focusStage();
      };
      if (typeof requestAnimationFrame === "function") requestAnimationFrame(restore);
      else restore();
    },
    [commitLayers, focusStage],
  );

  const updateLayerNode = React.useCallback((id: string, node: HTMLElement | null) => {
    const existing = metaRef.current.get(id);
    if (existing) existing.node = node;
  }, []);

  const closeTop = React.useCallback(() => {
    const { closed } = popEscapeLayer(layersRef.current);
    if (!closed) return false;
    metaRef.current.get(closed.id)?.onClose();
    return true;
  }, []);

  // LIFO Escape handler (capture phase on window so passive document-level Tooltips never swallow Escape,
  // while still yielding to open interactive popups and active keyboard drag-and-drop `[data-grabbed]`).
  React.useEffect(() => {
    if (typeof window === "undefined") return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== "Escape" || e.defaultPrevented) return;
      if (!layersRef.current.length) return;
      const shell = shellRef.current;
      const active = document.activeElement;
      if (active && active !== document.body && shell && !shell.contains(active)) return;
      // Let an active keyboard drag-and-drop (e.g. Inventory slot) cancel first.
      if (shell?.querySelector('[data-grabbed="true"], [aria-grabbed="true"]')) return;
      // Let open interactive popups (menu/listbox/popover/select) close before a GameShell layer.
      const openPopup = document.querySelector(
        '[role="menu"][data-state="open"], [role="listbox"][data-state="open"], [data-slot="popover-content"][data-state="open"], [data-slot="select-content"][data-state="open"], [data-slot="dropdown-menu-content"][data-state="open"]',
      );
      if (openPopup) return;
      if (closeTop()) {
        e.preventDefault();
        e.stopPropagation();
      }
    };
    window.addEventListener("keydown", onKeyDown, true);
    return () => window.removeEventListener("keydown", onKeyDown, true);
  }, [closeTop]);

  const top = topLayer(layers);
  const value = React.useMemo<GameShellContextValue>(
    () => ({
      layers,
      topLayerId: top?.id,
      isMobile,
      closeTop,
      focusStage,
      labels,
      registerLayer,
      unregisterLayer,
      updateLayerNode,
      stageRef,
      shellRef,
      isKeyboardModality,
    }),
    [layers, top?.id, isMobile, closeTop, focusStage, labels, registerLayer, unregisterLayer, updateLayerNode, isKeyboardModality],
  );

  return (
    <GameShellContext.Provider value={value}>
      <div
        ref={shellRef}
        data-slot="game-shell"
        data-layout={layout}
        data-mobile={isMobile || undefined}
        data-layer-count={layers.length}
        className={cn("gz-gameshell", layout === "viewport" && "gz-gameshell--viewport", className)}
        {...props}
      >
        {children}
      </div>
    </GameShellContext.Provider>
  );
}

export type GameShellStageProps = React.ComponentProps<"div"> & {
  /** Accessible label announced when focus returns to the playable stage. */
  label?: string;
};

function GameShellStage({ className, label, children, ...props }: GameShellStageProps) {
  const { stageRef, labels, layers } = useGameShell();
  const hasOverlay = layers.some((l) => l.kind === "overlay");
  return (
    <div
      ref={stageRef}
      data-slot="game-shell-stage"
      data-overlay-open={hasOverlay || undefined}
      role="region"
      aria-label={label ?? labels.stageLabel}
      tabIndex={-1}
      className={cn("gz-gameshell__stage", className)}
      {...props}
    >
      {children}
    </div>
  );
}

export type GameShellHudPosition = "top" | "bottom" | "top-left" | "top-right" | "bottom-left" | "bottom-right" | "full";

export type GameShellHudProps = React.ComponentProps<"div"> & {
  position?: GameShellHudPosition;
};

function GameShellHud({ className, position = "top", children, ...props }: GameShellHudProps) {
  return (
    <div
      data-slot="game-shell-hud"
      data-position={position}
      className={cn("gz-gameshell__hud", `gz-gameshell__hud--${position}`, className)}
      {...props}
    >
      {children}
    </div>
  );
}

function useLayerRegistration(opts: {
  id: string;
  kind: ShellLayerKind;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  closeOnEscape: boolean;
  closeOnBackdrop: boolean;
}) {
  const { registerLayer, unregisterLayer, updateLayerNode, layers, isKeyboardModality } = useGameShell();
  const nodeRef = React.useRef<HTMLDivElement | null>(null);
  const onOpenChangeRef = React.useRef(opts.onOpenChange);
  onOpenChangeRef.current = opts.onOpenChange;

  React.useEffect(() => {
    if (!opts.open) return;
    const opener = typeof document !== "undefined" && document.activeElement instanceof HTMLElement ? document.activeElement : null;
    registerLayer({
      id: opts.id,
      kind: opts.kind,
      closeOnEscape: opts.closeOnEscape,
      closeOnBackdrop: opts.closeOnBackdrop,
      onClose: () => onOpenChangeRef.current(false),
      opener,
      node: nodeRef.current,
    });
    const focusNode = () => {
      const node = nodeRef.current;
      if (!node) return;
      updateLayerNode(opts.id, node);
      if (isKeyboardModality() && !node.contains(document.activeElement)) {
        node.focus({ preventScroll: true });
      }
    };
    if (typeof requestAnimationFrame === "function") requestAnimationFrame(focusNode);
    else focusNode();

    return () => {
      unregisterLayer(opts.id);
    };
  }, [opts.open, opts.id, opts.kind, opts.closeOnEscape, opts.closeOnBackdrop, registerLayer, unregisterLayer, updateLayerNode, isKeyboardModality]);

  const depth = layerDepth(layers, opts.id);
  const isTop = depth >= 0 && depth === layers.length - 1;
  return { nodeRef, depth: Math.max(0, depth), isTop };
}

export type GameShellPanelProps = Omit<React.ComponentProps<"div">, "title"> & {
  /** Unique layer id in the GameShell stack. */
  layerId?: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title?: React.ReactNode;
  description?: React.ReactNode;
  /** Side dock on desktop viewports. Mobile always switches to a bottom sheet for thumb reach. */
  side?: "left" | "right";
  /** Backdrop behavior: "auto" dims & catches taps on mobile sheet while staying non-blocking on desktop dock. */
  backdrop?: "auto" | "always" | "never";
  closeOnEscape?: boolean;
  closeOnBackdrop?: boolean;
  headerExtra?: React.ReactNode;
};

function GameShellPanel({
  layerId,
  open,
  onOpenChange,
  title,
  description,
  side = "right",
  backdrop = "auto",
  closeOnEscape = true,
  closeOnBackdrop,
  headerExtra,
  className,
  children,
  style,
  ...props
}: GameShellPanelProps) {
  const autoId = React.useId();
  const id = layerId ?? `panel-${autoId}`;
  const titleId = `${id}-title`;
  const descId = `${id}-desc`;
  const { isMobile, labels } = useGameShell();
  const showBackdrop = backdrop === "always" || (backdrop === "auto" && isMobile);
  const dismissOnBackdrop = closeOnBackdrop ?? showBackdrop;

  const { nodeRef, depth, isTop } = useLayerRegistration({
    id,
    kind: "panel",
    open,
    onOpenChange,
    closeOnEscape,
    closeOnBackdrop: dismissOnBackdrop,
  });

  if (!open) return null;

  const zIndex = 30 + depth * 10;

  return (
    <>
      {showBackdrop && (
        <div
          data-slot="game-shell-backdrop"
          className="gz-gameshell__backdrop"
          style={{ zIndex: zIndex - 1 }}
          aria-hidden
          onClick={() => {
            if (dismissOnBackdrop && isTop) onOpenChange(false);
          }}
        />
      )}
      <div
        ref={nodeRef}
        data-slot="game-shell-panel"
        data-side={isMobile ? "bottom" : side}
        data-top={isTop || undefined}
        role={showBackdrop ? "dialog" : "region"}
        aria-modal={showBackdrop || undefined}
        aria-labelledby={title ? titleId : undefined}
        aria-describedby={description ? descId : undefined}
        tabIndex={-1}
        style={{ ...style, zIndex }}
        className={cn(
          "gz-gameshell__panel",
          isMobile ? "gz-gameshell__panel--bottom" : `gz-gameshell__panel--${side}`,
          className,
        )}
        {...props}
      >
        {isMobile && <div className="gz-gameshell__grab" aria-hidden />}
        {(title || description || headerExtra) && (
          <div className="gz-gameshell__panel-head">
            <div className="gz-gameshell__panel-titles">
              {title && <h2 id={titleId} className="gz-gameshell__panel-title">{title}</h2>}
              {description && <p id={descId} className="gz-gameshell__panel-desc">{description}</p>}
            </div>
            <div className="gz-gameshell__panel-actions">
              {headerExtra}
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                aria-label={labels.close}
                onClick={() => onOpenChange(false)}
              >
                <CloseGlyph />
              </Button>
            </div>
          </div>
        )}
        <div className="gz-gameshell__panel-body">{children}</div>
      </div>
    </>
  );
}

export type GameShellOverlayProps = Omit<React.ComponentProps<"div">, "title"> & {
  /** Unique layer id in the GameShell stack. */
  layerId?: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title?: React.ReactNode;
  description?: React.ReactNode;
  size?: "sm" | "md" | "lg";
  closeOnEscape?: boolean;
  closeOnBackdrop?: boolean;
};

function GameShellOverlay({
  layerId,
  open,
  onOpenChange,
  title,
  description,
  size = "md",
  closeOnEscape = true,
  closeOnBackdrop = true,
  className,
  children,
  style,
  ...props
}: GameShellOverlayProps) {
  const autoId = React.useId();
  const id = layerId ?? `overlay-${autoId}`;
  const titleId = `${id}-title`;
  const descId = `${id}-desc`;
  const { labels } = useGameShell();

  const { nodeRef, depth, isTop } = useLayerRegistration({
    id,
    kind: "overlay",
    open,
    onOpenChange,
    closeOnEscape,
    closeOnBackdrop,
  });

  if (!open) return null;

  const zIndex = 40 + depth * 10;

  return (
    <div
      data-slot="game-shell-overlay-wrap"
      className="gz-gameshell__overlay-wrap"
      style={{ zIndex }}
    >
      <div
        data-slot="game-shell-backdrop"
        className="gz-gameshell__backdrop gz-gameshell__backdrop--overlay"
        aria-hidden
        onClick={() => {
          if (closeOnBackdrop && isTop) onOpenChange(false);
        }}
      />
      <div
        ref={nodeRef}
        data-slot="game-shell-overlay"
        data-size={size}
        data-top={isTop || undefined}
        role="dialog"
        aria-modal="true"
        aria-labelledby={title ? titleId : undefined}
        aria-describedby={description ? descId : undefined}
        tabIndex={-1}
        style={style}
        className={cn("gz-gameshell__overlay", `gz-gameshell__overlay--${size}`, className)}
        {...props}
      >
        {(title || description) && (
          <div className="gz-gameshell__overlay-head">
            <div className="gz-gameshell__panel-titles">
              {title && <h3 id={titleId} className="gz-gameshell__overlay-title">{title}</h3>}
              {description && <p id={descId} className="gz-gameshell__panel-desc">{description}</p>}
            </div>
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              aria-label={labels.close}
              onClick={() => onOpenChange(false)}
            >
              <CloseGlyph />
            </Button>
          </div>
        )}
        <div className="gz-gameshell__overlay-body">{children}</div>
      </div>
    </div>
  );
}

export {
  GameShell,
  GameShellStage,
  GameShellHud,
  GameShellPanel,
  GameShellOverlay,
};
export type { ShellLayer, ShellLayerKind };
```

npm: `import { GameShell, GameShellStage, GameShellHud, GameShellPanel, GameShellOverlay, DEFAULT_GAME_SHELL_LABELS, useGameShell } from "@0xtrou/goozz-ui"` (after `npm install @0xtrou/goozz-ui`, `import "@0xtrou/goozz-ui/fonts.css"` and `import "@0xtrou/goozz-ui/styles.css"`, or `"@0xtrou/goozz-ui/goozz.css"` on Tailwind CSS v4).

Types: `import type { GameShellContextValue, GameShellHudPosition } from "@0xtrou/goozz-ui"`
