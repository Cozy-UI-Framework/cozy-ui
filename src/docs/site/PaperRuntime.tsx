import { useEffect } from "react";
import { paperOptionsFor, usePaperMotion } from "./palette";

/**
 * Starts the Paper painter on the docs (the Materials page and the home stage). The painter is a separate chunk,
 * loaded after the first paint; it renders nothing and its effect never runs on the server (prerender).
 * Motion is the visitor's choice (header Material menu, "Paper motion"): off by default. The painter is started again when it changes.
 * Under prefers-reduced-motion it stays off whatever the choice (the painter resolves that too).
 */
export function PaperRuntime() {
  const choice = usePaperMotion();
  useEffect(() => {
    let cancelled = false;
    let dispose: (() => void) | undefined;
    const reduced = typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
    const opts = paperOptionsFor(reduced ? "off" : choice);
    const timer = window.setTimeout(() => {
      import("@/paper").then(({ initPaperPencil }) => {
        if (!cancelled) dispose = initPaperPencil(document, opts);
      });
    }, 0);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
      dispose?.();
    };
  }, [choice]);
  return null;
}
