"use client";
import * as React from "react";
import { initPaperPencil } from "./painter";
import type { PaperOptions } from "./types";

/** Paints the Paper components for the lifetime of the calling component (effect only: safe to render on the server). */
export function usePaperPencil(options: PaperOptions & { enabled?: boolean; root?: Document | Element | null } = {}): void {
  React.useEffect(() => {
    if (options.enabled === false) return;
    const dispose = initPaperPencil(options.root ?? document, { motion: options.motion, pencil: options.pencil });
    return dispose;
  }, [options.enabled, options.root, options.motion, options.pencil]);
}
