import { useEffect } from "react";

/**
 * Starts the Paper painter on the docs (the Materials page and the home stage). The painter is a separate chunk,
 * loaded after the first paint; it renders nothing and its effect never runs on the server (prerender).
 */
export function PaperRuntime() {
  useEffect(() => {
    let cancelled = false;
    let dispose: (() => void) | undefined;
    const timer = window.setTimeout(() => {
      import("@/paper").then(({ initPaperPencil }) => {
        if (!cancelled) dispose = initPaperPencil(document);
      });
    }, 0);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
      dispose?.();
    };
  }, []);
  return null;
}
