var e=`import * as React from "react";
import { cn } from "@/lib/utils";
import { Button } from "./button";

export type AppShellProps = React.ComponentProps<"section"> & {
  toolbar?: React.ReactNode;
  sidebar?: React.ReactNode;
  menuLabel?: string;
};

export function AppShell({
  toolbar,
  sidebar,
  menuLabel = "Navigation",
  className,
  children,
  ...props
}: AppShellProps) {
  const [open, setOpen] = React.useState(false);
  const id = React.useId(),
    toggleId = React.useId();
  return (
    <section
      data-slot="app-shell"
      className={cn("gz-app-shell gz-card", className)}
      {...props}
    >
      {(toolbar || sidebar) && (
        <div className="gz-app-shell__bar">
          {sidebar && (
            <Button
              id={toggleId}
              type="button"
              variant="outline"
              size="sm"
              aria-controls={id}
              aria-expanded={open}
              onClick={() => setOpen(!open)}
              className="gz-app-shell__toggle"
            >
              {menuLabel}
            </Button>
          )}
          {toolbar}
        </div>
      )}
      <div className="gz-app-shell__layout">
        {sidebar && (
          <div
            id={id}
            data-open={open}
            className="gz-app-shell__nav"
            onKeyDown={(e) => {
              if (open && e.key === "Escape" && !e.defaultPrevented) {
                setOpen(false);
                e.currentTarget.ownerDocument.getElementById(toggleId)?.focus();
              }
            }}
          >
            {sidebar}
          </div>
        )}
        <div className="gz-app-shell__body">{children}</div>
      </div>
    </section>
  );
}

export function Sidebar({ className, ...props }: React.ComponentProps<"nav">) {
  return (
    <nav
      data-slot="sidebar"
      className={cn("gz-sidebar", className)}
      {...props}
    />
  );
}
export function Workspace({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="workspace"
      className={cn("gz-workspace", className)}
      {...props}
    />
  );
}
export function Inspector({
  className,
  ...props
}: React.ComponentProps<"aside">) {
  return (
    <aside
      data-slot="inspector"
      className={cn("gz-inspector", className)}
      {...props}
    />
  );
}
export function PropertyGrid({
  className,
  ...props
}: React.ComponentProps<"dl">) {
  return (
    <dl
      data-slot="property-grid"
      className={cn("gz-property-grid", className)}
      {...props}
    />
  );
}

export type SplitPaneProps = React.ComponentProps<"div"> & {
  secondary: React.ReactNode;
  /** Primary pane width in percent. */
  defaultSize?: number;
  storageKey?: string;
  resizeLabel?: string;
  onSizeChange?: (percent: number) => void;
};
const clamp = (value: number) => Math.max(25, Math.min(75, Math.round(value)));
export function SplitPane({
  secondary,
  defaultSize = 60,
  storageKey,
  resizeLabel = "Resize panels",
  onSizeChange,
  children,
  className,
  ...props
}: SplitPaneProps) {
  const initial = Number.isFinite(defaultSize) ? clamp(defaultSize) : 60;
  const [size, setSize] = React.useState(initial);
  const primary = React.useId();
  const row = React.useRef<HTMLDivElement>(null);
  const drag = React.useRef<{
    id: number;
    start: number;
    size: number;
    width: number;
    direction: number;
  } | null>(null);
  React.useEffect(() => {
    let value = initial;
    if (storageKey)
      try {
        const saved = localStorage.getItem(storageKey);
        if (saved?.trim() && Number.isFinite(Number(saved)))
          value = clamp(Number(saved));
      } catch {
        /* Storage is optional. */
      }
    setSize(value);
  }, [storageKey, initial]);
  function change(n: number, save: boolean) {
    const next = clamp(n);
    if (next !== size) {
      setSize(next);
      onSizeChange?.(next);
    }
    if (save && storageKey)
      try {
        localStorage.setItem(storageKey, String(next));
      } catch {
        /* Keep the session size. */
      }
  }
  return (
    <div
      data-slot="split-pane"
      className={cn("gz-split-pane", className)}
      {...props}
    >
      <div className="gz-split-pane__row" ref={row}>
        <div id={primary} style={{ flexGrow: size }}>
          {children}
        </div>
        <div
          role="separator"
          tabIndex={0}
          aria-label={resizeLabel}
          aria-controls={primary}
          aria-orientation="vertical"
          aria-valuemin={25}
          aria-valuemax={75}
          aria-valuenow={size}
          aria-valuetext={size + "%"}
          className="gz-split-pane__handle"
          onKeyDown={(e) => {
            const delta =
              (e.shiftKey ? 10 : 2) *
              (getComputedStyle(e.currentTarget).direction === "rtl" ? -1 : 1);
            const target = (
              {
                Home: 25,
                End: 75,
                ArrowLeft: size - delta,
                ArrowRight: size + delta,
              } as Record<string, number>
            )[e.key];
            if (typeof target === "number") {
              e.preventDefault();
              change(target, true);
            }
          }}
          onPointerDown={(e) => {
            if (e.button !== 0 || drag.current || !row.current) return;
            const el = e.currentTarget;
            el.setPointerCapture(e.pointerId);
            drag.current = {
              id: e.pointerId,
              start: e.clientX,
              size,
              width: Math.max(1, row.current.clientWidth - el.offsetWidth),
              direction: getComputedStyle(el).direction === "rtl" ? -1 : 1,
            };
          }}
          onPointerMove={(e) => {
            const d = drag.current;
            if (d && d.id === e.pointerId)
              change(
                d.size + (d.direction * 100 * (e.clientX - d.start)) / d.width,
                false,
              );
          }}
          onLostPointerCapture={(e) => {
            if (drag.current?.id === e.pointerId) {
              drag.current = null;
              change(size, true);
            }
          }}
          onDoubleClick={() => change(initial, true)}
        />
        <div style={{ flexGrow: 100 - size }}>{secondary}</div>
      </div>
    </div>
  );
}
`;export{e as default};