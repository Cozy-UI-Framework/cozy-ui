var e=`import * as React from "react";
import { Slot } from "radix-ui";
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
import { createMenuRegistry, menuHostIndex, sortMenuEntries, OWN_ENTRY, type MenuRegistry } from "@/lib/shell-menu";

export type GameShellLabels = {
  close: string;
  stageLabel: string;
  /** Accessible name of the GameShellMenu "⋯" button and the title of the menu sheet. */
  menu: string;
};

export const DEFAULT_GAME_SHELL_LABELS: GameShellLabels = {
  close: "Close",
  stageLabel: "Playable viewport",
  menu: "Game menu",
};

type RegisteredLayer = ShellLayer & {
  onClose: () => void;
  /** When the last layer closes, give focus back to what opened it (a menu button) instead of the stage. */
  restoreToOpener?: boolean;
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
  /** Internal: this shell's menu registry and its parent shell, for nested GameShellMenu merging. */
  menuRegistry: MenuRegistry<React.ReactNode>;
  parent: GameShellContextValue | null;
};

const GameShellContext = React.createContext<GameShellContextValue | null>(null);

export function useGameShell(): GameShellContextValue {
  const ctx = React.useContext(GameShellContext);
  if (!ctx) throw new Error("useGameShell must be used inside <GameShell>");
  return ctx;
}

/**
 * Whether the viewport is narrower than \`breakpoint\` (GameShell's \`mobileBreakpoint\`, 768 by default): pick a phone
 * layout (compact HUD, menu, action bar) before the shell renders. False on the server and the first client render.
 */
function useGameShellMobile(breakpoint = 768): boolean {
  return useViewportMobile(breakpoint);
}

/** Optional logical width for a hosted preview. Zero follows the browser again. */
const StageWidth = React.createContext(0);
export function GameShellViewport({ width, children }: { width: number; children: React.ReactNode }) {
  return <StageWidth.Provider value={width}>{children}</StageWidth.Provider>;
}

function useViewportMobile(breakpoint: number): boolean {
  const width = React.useContext(StageWidth);
  const [mobile, setMobile] = React.useState(false);
  React.useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const mql = window.matchMedia(\`(max-width: \${breakpoint - 1}px)\`);
    const sync = () => setMobile(mql.matches);
    sync();
    mql.addEventListener("change", sync);
    return () => mql.removeEventListener("change", sync);
  }, [breakpoint]);
  return width > 0 ? width < breakpoint : mobile;
}

export type GameShellProps = React.ComponentProps<"div"> & {
  /** Breakpoint in px below which panels switch from docked side drawers to touch-friendly bottom sheets. */
  mobileBreakpoint?: number;
  /**
   * Layout height mode: "container" fills parent (min-height 520px), "viewport" fills 100dvh, "fill" takes exactly its
   * parent's height with no frame (border, radius, shadow) and no minimum, for a game screen inside a player, a
   * fullscreen preview or a phone layout where the shell is the whole screen.
   */
  layout?: "container" | "viewport" | "fill";
  /**
   * Pixels kept free at the top-left corner of top HUDs (on phones, in fullscreen, iOS draws its own close button there).
   * Pass \`true\` for the 72 px default. Applies below \`mobileBreakpoint\` only.
   */
  topLeftInset?: number | boolean;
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
  topLeftInset,
  onStageFocus,
  onLayersChange,
  labels: labelsProp,
  style,
  ...props
}: GameShellProps) {
  const parent = React.useContext(GameShellContext);
  const menuRegistry = React.useState(() => createMenuRegistry<React.ReactNode>())[0];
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
        // All layers closed: return focus to the stage so gameplay/scene input resumes immediately (a menu gives it back
        // to its button, wherever that is).
        if (closing.opener && closing.opener.isConnected && (closing.restoreToOpener || stageRef.current?.contains(closing.opener))) {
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
  // while still yielding to open interactive popups and active keyboard drag-and-drop \`[data-grabbed]\`).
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
      menuRegistry,
      parent,
    }),
    [layers, top?.id, isMobile, closeTop, focusStage, labels, registerLayer, unregisterLayer, updateLayerNode, isKeyboardModality, menuRegistry, parent],
  );
  const insetPx = topLeftInset === true ? 72 : typeof topLeftInset === "number" ? topLeftInset : 0;

  return (
    <GameShellContext.Provider value={value}>
      <div
        ref={shellRef}
        data-slot="game-shell"
        data-layout={layout}
        data-mobile={isMobile || undefined}
        data-layer-count={layers.length}
        data-inset-tl={insetPx > 0 || undefined}
        className={cn("gz-gameshell", layout === "viewport" && "gz-gameshell--viewport", layout === "fill" && "gz-gameshell--fill", className)}
        style={insetPx > 0 ? ({ ...style, "--gz-gameshell-inset-tl": \`\${insetPx}px\` } as React.CSSProperties) : style}
        {...props}
      >
        {children}
        <GameShellMenuSheet />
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
  /**
   * One compact row that never wraps: small gaps, safe-area padding, the top-left inset kept free, and anything that does
   * not fit scrolls sideways instead of growing a second line. For phone HUDs (currency, level, timer, the menu button).
   */
  compact?: boolean;
  /**
   * Take a row of its own above ("top") or below ("bottom") the stage instead of floating over it, so the HUD never
   * covers a target. Only for position "top" or "bottom".
   */
  docked?: boolean;
};

function GameShellHud({ className, position = "top", compact, docked, children, ...props }: GameShellHudProps) {
  return (
    <div
      data-slot="game-shell-hud"
      data-position={position}
      data-compact={compact || undefined}
      data-docked={docked || undefined}
      className={cn(
        "gz-gameshell__hud",
        \`gz-gameshell__hud--\${position}\`,
        compact && "gz-gameshell__hud--compact",
        docked && "gz-gameshell__hud--docked",
        className,
      )}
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
  restoreToOpener?: boolean;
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
      restoreToOpener: opts.restoreToOpener,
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
  const id = layerId ?? \`panel-\${autoId}\`;
  const titleId = \`\${id}-title\`;
  const descId = \`\${id}-desc\`;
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
          isMobile ? "gz-gameshell__panel--bottom" : \`gz-gameshell__panel--\${side}\`,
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
  const id = layerId ?? \`overlay-\${autoId}\`;
  const titleId = \`\${id}-title\`;
  const descId = \`\${id}-desc\`;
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
        className={cn("gz-gameshell__overlay", \`gz-gameshell__overlay--\${size}\`, className)}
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

export type GameShellActionBarProps = React.ComponentProps<"div">;

/**
 * The thumb zone: a row docked under the stage (never over it) for the primary action and its pickers, with the
 * bottom safe area kept clear. Put a GameShellStrip first for a picker, then the primary Button.
 */
function GameShellActionBar({ className, ...props }: GameShellActionBarProps) {
  return <div data-slot="game-shell-action-bar" className={cn("gz-gameshell__actionbar", className)} {...props} />;
}

export type GameShellStripProps = React.ComponentProps<"div">;

/** A one-line picker that scrolls sideways instead of wrapping (seeds, deck sizes, tools). Wraps a ToggleGroup or buttons. */
function GameShellStrip({ className, ...props }: GameShellStripProps) {
  return <div data-slot="game-shell-strip" className={cn("gz-gameshell__strip", className)} {...props} />;
}

type MenuCloseContextValue = { close: () => void };
const MenuCloseContext = React.createContext<MenuCloseContextValue | null>(null);

function MoreGlyph(props: React.ComponentProps<"svg">) {
  return (
    <svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden {...props}>
      <circle cx="5" cy="12" r="2.4" />
      <circle cx="12" cy="12" r="2.4" />
      <circle cx="19" cy="12" r="2.4" />
    </svg>
  );
}

/** The nearest ancestor shell whose menu is shown, re-read when an ancestor menu mounts or unmounts. */
function useAncestorMenuHost(ctx: GameShellContextValue): MenuRegistry<React.ReactNode> | null {
  const ancestors = React.useMemo(() => {
    const list: MenuRegistry<React.ReactNode>[] = [];
    for (let p = ctx.parent; p; p = p.parent) list.push(p.menuRegistry);
    return list;
  }, [ctx.parent]);
  const subscribe = React.useCallback((listener: () => void) => {
    const offs = ancestors.map((r) => r.subscribe(listener));
    return () => offs.forEach((off) => off());
  }, [ancestors]);
  const index = React.useSyncExternalStore(subscribe, () => menuHostIndex(ancestors), () => -1);
  return index >= 0 ? ancestors[index] : null;
}

export type GameShellMenuProps = Omit<React.ComponentProps<"button">, "title" | "children"> & {
  /** The menu's entries: GameShellMenuItem, GameShellMenuLabel, or any content. */
  children: React.ReactNode;
  /** Title of the sheet; when the entries are merged into an ancestor shell's menu, the heading of their group. */
  title?: React.ReactNode;
  /**
   * In a GameShell nested inside another one that shows a menu, hand these entries to that menu and render no button,
   * so the screen has one "⋯". Default true.
   */
  merge?: boolean;
  /** Sort key of this group in the merged menu (lower first). Merged groups default to 0, the host's own entries to 100. */
  order?: number;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
};

/**
 * The pause / overflow menu: one "⋯" button (put it at the top-right of a compact HUD) that opens a sheet of secondary
 * actions: back, sound, fullscreen, restart, settings, how to play. A bottom sheet on phones, a card under the button
 * on wider screens. The sheet is a modal dialog in the shell's layer stack: Escape and the backdrop close it and focus
 * returns to the button.
 */
function GameShellMenu({ children, title, merge = true, order, open: openProp, defaultOpen = false, onOpenChange, className, onClick, ...props }: GameShellMenuProps) {
  const ctx = useGameShell();
  const { menuRegistry, labels, layers } = ctx;
  const host = useAncestorMenuHost(ctx);
  const merged = merge && host !== null;
  const autoId = React.useId();
  const [openState, setOpenState] = React.useState(defaultOpen);
  const open = openProp ?? openState;
  const onOpenChangeRef = React.useRef(onOpenChange);
  onOpenChangeRef.current = onOpenChange;
  const setOpen = React.useCallback((next: boolean) => {
    setOpenState(next);
    onOpenChangeRef.current?.(next);
  }, []);
  const target = merged ? host : menuRegistry;
  const entryId = merged ? \`merged-\${autoId}\` : OWN_ENTRY;

  // This shell shows a menu: nested shells hand their entries to it.
  React.useEffect(() => {
    if (merged) return;
    menuRegistry.host(1);
    return () => menuRegistry.host(-1);
  }, [merged, menuRegistry]);

  // The entries, re-sent on every render so their handlers stay current.
  React.useEffect(() => {
    target.set(entryId, { title, content: children, order: order ?? (merged ? 0 : 100) });
  });
  React.useEffect(() => () => target.set(entryId, null), [target, entryId]);

  React.useEffect(() => {
    if (merged) return;
    menuRegistry.setSheet({ open, onOpenChange: setOpen, title, id: \`gz-menu-\${autoId}\` });
  });
  React.useEffect(() => {
    if (merged) return;
    return () => menuRegistry.setSheet(null);
  }, [merged, menuRegistry]);

  if (merged) return null;
  const sheetId = \`gz-menu-\${autoId}\`;
  const label = typeof title === "string" ? title : labels.menu;
  return (
    <Button
      type="button"
      variant="outline"
      size="icon-sm"
      data-slot="game-shell-menu-trigger"
      aria-label={label}
      aria-haspopup="dialog"
      aria-expanded={open}
      aria-controls={open ? sheetId : undefined}
      data-layer-open={layers.length > 0 || undefined}
      className={cn("gz-gameshell__menu-trigger", className)}
      onClick={(e) => {
        onClick?.(e);
        if (!e.defaultPrevented) setOpen(!open);
      }}
      {...props}
    >
      <MoreGlyph />
    </Button>
  );
}

/** Renders the open menu of this shell (merged groups first, then the shell's own entries). Internal. */
function GameShellMenuSheet() {
  const { menuRegistry, isMobile, labels } = useGameShell();
  React.useSyncExternalStore(menuRegistry.subscribe, () => menuRegistry.version, () => 0);
  const sheet = menuRegistry.sheet;
  const open = !!sheet?.open;
  const close = React.useCallback(() => menuRegistry.sheet?.onOpenChange(false), [menuRegistry]);
  const id = sheet?.id ?? "gz-menu";
  const { nodeRef, depth, isTop } = useLayerRegistration({
    id,
    kind: "panel",
    open,
    onOpenChange: (o) => menuRegistry.sheet?.onOpenChange(o),
    closeOnEscape: true,
    closeOnBackdrop: true,
    restoreToOpener: true,
  });
  const closeValue = React.useMemo(() => ({ close }), [close]);
  if (!open || !sheet) return null;
  const entries = sortMenuEntries(menuRegistry.entries);
  const titleId = \`\${id}-title\`;
  const zIndex = 30 + depth * 10;
  const heading = sheet.title ?? labels.menu;

  const trap = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key !== "Tab") return;
    const items = [...(nodeRef.current?.querySelectorAll<HTMLElement>('a[href], button:not([disabled]), [tabindex="0"]') ?? [])];
    if (!items.length) return;
    const first = items[0];
    const last = items[items.length - 1];
    if (e.shiftKey && (document.activeElement === first || document.activeElement === nodeRef.current)) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  };

  return (
    <MenuCloseContext.Provider value={closeValue}>
      <div
        data-slot="game-shell-backdrop"
        className={cn("gz-gameshell__backdrop", !isMobile && "gz-gameshell__backdrop--clear")}
        style={{ zIndex: zIndex - 1 }}
        aria-hidden
        onClick={() => {
          if (isTop) close();
        }}
      />
      <div
        ref={nodeRef}
        id={id}
        data-slot="game-shell-menu"
        data-side={isMobile ? "bottom" : "top-right"}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        style={{ zIndex }}
        onKeyDown={trap}
        className={cn("gz-gameshell__menu", isMobile ? "gz-gameshell__panel gz-gameshell__panel--bottom" : "gz-gameshell__menu--card")}
      >
        {isMobile && <div className="gz-gameshell__grab" aria-hidden />}
        <div className="gz-gameshell__menu-head">
          <h2 id={titleId} className="gz-gameshell__menu-title">{heading}</h2>
          <Button type="button" variant="ghost" size="icon-sm" aria-label={labels.close} onClick={close}>
            <CloseGlyph />
          </Button>
        </div>
        <div className="gz-gameshell__menu-body">
          {entries.map(([key, entry]) =>
            key !== OWN_ENTRY && entry.title ? (
              <div key={key} role="group" aria-label={typeof entry.title === "string" ? entry.title : undefined} className="gz-gameshell__menu-group">
                <div className="gz-gameshell__menu-label" aria-hidden={typeof entry.title === "string" || undefined}>{entry.title}</div>
                {entry.content}
              </div>
            ) : (
              <div key={key} className="gz-gameshell__menu-group">{entry.content}</div>
            ),
          )}
        </div>
      </div>
    </MenuCloseContext.Provider>
  );
}

export type GameShellMenuItemProps = React.ComponentProps<"button"> & {
  /** Leading icon (decorative). */
  icon?: React.ReactNode;
  /** Trailing detail: a state ("On"), a count ("2/7") or a shortcut. */
  detail?: React.ReactNode;
  /** For a toggle (sound, fullscreen): its state, announced as pressed. Toggles keep the menu open by default. */
  pressed?: boolean;
  /** Close the menu after the item runs. Default true, false for toggles. */
  closeOnSelect?: boolean;
  /** Render the child element (a router link) as the item. */
  asChild?: boolean;
  tone?: "default" | "danger";
};

/** One row of a GameShellMenu: a big (48 px) touch target with an icon, a label and an optional detail. */
function GameShellMenuItem({ icon, detail, pressed, closeOnSelect, asChild = false, tone = "default", className, children, onClick, type, ...props }: GameShellMenuItemProps) {
  const menu = React.useContext(MenuCloseContext);
  const shouldClose = closeOnSelect ?? pressed === undefined;
  const Comp = asChild ? Slot.Root : "button";
  return (
    <Comp
      type={asChild ? undefined : (type ?? "button")}
      data-slot="game-shell-menu-item"
      data-tone={tone === "danger" ? "danger" : undefined}
      aria-pressed={pressed}
      className={cn("gz-gameshell__menu-item", className)}
      onClick={(e: React.MouseEvent<HTMLButtonElement>) => {
        onClick?.(e);
        if (!e.defaultPrevented && shouldClose) menu?.close();
      }}
      {...props}
    >
      {icon != null && <span className="gz-gameshell__menu-icon" aria-hidden>{icon}</span>}
      {asChild ? <Slot.Slottable>{children}</Slot.Slottable> : <span className="gz-gameshell__menu-text">{children}</span>}
      {detail != null && <span className="gz-gameshell__menu-detail">{detail}</span>}
    </Comp>
  );
}

/** A small heading between groups of GameShellMenu items. */
function GameShellMenuLabel({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="game-shell-menu-label" className={cn("gz-gameshell__menu-label", className)} {...props} />;
}

export {
  GameShell,
  GameShellStage,
  GameShellHud,
  GameShellPanel,
  GameShellOverlay,
  GameShellActionBar,
  GameShellStrip,
  GameShellMenu,
  GameShellMenuItem,
  GameShellMenuLabel,
  useGameShellMobile,
};
export type { ShellLayer, ShellLayerKind };
`;export{e as default};