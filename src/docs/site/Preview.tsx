import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import type { Example } from "../content";
import { CodeBlock } from "./CodeBlock";
import { TooltipProvider } from "@/components/ui/tooltip";
import { StageLoading } from "./StageLoading";
import { cn } from "@/lib/utils";
import { Link } from "./router";

function FullscreenIcon({ exit }: { exit: boolean }) {
  return exit ? (
    <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5" />
    </svg>
  ) : (
    <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" />
    </svg>
  );
}

/** shadcn-style Preview / Code switch with Replay and Fullscreen toggle for every component, screen, game and 3D scene. */
export function Preview({ ex, stageClassName }: { ex: Example; stageClassName?: string }) {
  const [view, setView] = useState<"preview" | "code">("preview");
  const [run, setRun] = useState(0);
  const [code, setCode] = useState<string | null>(null);
  const [fullscreen, setFullscreen] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);
  const toggleBtnRef = useRef<HTMLButtonElement>(null);
  const nativeFsRef = useRef(false);

  const Comp = ex.Component;

  useEffect(() => {
    if (view === "code" && code === null) ex.loadCode().then(setCode, () => setCode("// Couldn’t load the source. Try again."));
  }, [view, code, ex]);

  const exitFullscreen = useCallback(() => {
    nativeFsRef.current = false;
    setFullscreen(false);
    if (typeof document !== "undefined" && document.fullscreenElement === sectionRef.current) {
      document.exitFullscreen?.().catch(() => {});
    }
    requestAnimationFrame(() => toggleBtnRef.current?.focus());
  }, []);

  const toggleFullscreen = useCallback(() => {
    if (fullscreen) {
      exitFullscreen();
      return;
    }
    setView("preview");
    setFullscreen(true);
    const el = sectionRef.current;
    if (el && typeof el.requestFullscreen === "function") {
      el.requestFullscreen()
        .then(() => {
          nativeFsRef.current = true;
        })
        .catch(() => {
          // Fallback: CSS fixed viewport fullscreen overlay stays active cleanly.
          nativeFsRef.current = false;
        });
    }
  }, [fullscreen, exitFullscreen]);

  // Keep state synced if the user leaves native browser fullscreen via browser UI or Escape.
  useEffect(() => {
    if (!fullscreen || typeof document === "undefined") return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onFsChange = () => {
      if (nativeFsRef.current && !document.fullscreenElement) {
        nativeFsRef.current = false;
        setFullscreen(false);
        requestAnimationFrame(() => toggleBtnRef.current?.focus());
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !e.defaultPrevented) {
        e.preventDefault();
        exitFullscreen();
      }
    };
    document.addEventListener("fullscreenchange", onFsChange);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener("fullscreenchange", onFsChange);
      window.removeEventListener("keydown", onKeyDown);
      if (document.fullscreenElement === sectionRef.current) {
        document.exitFullscreen?.().catch(() => {});
      }
    };
  }, [fullscreen, exitFullscreen]);

  return (
    <section
      ref={sectionRef}
      className="doc-preview"
      data-fullscreen={fullscreen || undefined}
      aria-label={ex.title ?? "Example"}
    >
      {(ex.title || ex.description) && (
        <header className="grid gap-1">
          {ex.title && <h3 className="doc-h3" id={ex.id}>{ex.title}</h3>}
          {ex.description && <p className="m-0 text-text-muted">{renderInline(ex.description)}</p>}
        </header>
      )}
      <div className="doc-seg">
        <div className="doc-seg" role="tablist" aria-label="View">
          {(["preview", "code"] as const).map((v) => (
            <button key={v} type="button" role="tab" aria-selected={view === v} className="doc-seg__btn" onClick={() => setView(v)}>
              {v === "preview" ? "Preview" : "Code"}
            </button>
          ))}
        </div>
        <div className="ml-auto flex items-center gap-1">
          {view === "preview" && (
            <button type="button" className="doc-seg__btn" onClick={() => setRun((r) => r + 1)} title="Replay entrance motion">Replay</button>
          )}
          <button
            ref={toggleBtnRef}
            type="button"
            className="doc-seg__btn doc-seg__btn--fs"
            aria-pressed={fullscreen}
            aria-label={fullscreen ? "Exit fullscreen" : "Enter fullscreen"}
            title={fullscreen ? "Exit fullscreen (Esc)" : "Fullscreen"}
            onClick={toggleFullscreen}
          >
            <FullscreenIcon exit={fullscreen} />
            <span>{fullscreen ? "Exit fullscreen" : "Fullscreen"}</span>
          </button>
        </div>
      </div>
      {view === "preview" ? (
        <div className={cn("doc-stage", stageClassName)}>
          <TooltipProvider>
            <Suspense fallback={<StageLoading />}>
              <Comp key={run} />
            </Suspense>
          </TooltipProvider>
        </div>
      ) : (
        <CodeBlock code={code ?? "// Loading…"} maxHeight={fullscreen ? 760 : 520} />
      )}
    </section>
  );
}

/** `code` spans in short descriptions */
/** Inline code (`x`) and site links ([label](/docs/...)) in example descriptions and notes. */
export function renderInline(text: string) {
  return text.split(/(`[^`]+`|\[[^\]]+\]\(\/[^)\s]*\))/).map((part, i) => {
    if (part.startsWith("`")) return <code key={i} className="doc-inline">{part.slice(1, -1)}</code>;
    const link = /^\[([^\]]+)\]\((\/[^)\s]*)\)$/.exec(part);
    return link ? <Link key={i} to={link[2]}>{link[1]}</Link> : part;
  });
}
