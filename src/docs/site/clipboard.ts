// Copy text to the clipboard, and say honestly whether it worked. Dependency-free (the tests load it in Node).

/** "copied": the text is on the clipboard. "manual": nothing could be written; the caller should ask for Ctrl/Cmd+C. */
export type CopyResult = "copied" | "manual";

export type ClipboardDeps = {
  /** `navigator.clipboard`, absent on insecure origins and in some embedded views. */
  clipboard?: { writeText(text: string): Promise<void> } | null;
  /** The legacy route (a hidden textarea and `document.execCommand("copy")`); returns whether it worked. */
  legacy?: (text: string) => boolean;
};

/** The legacy copy: select the text in an off-screen textarea and run `execCommand("copy")`. False when it cannot. */
export function legacyCopy(text: string): boolean {
  if (typeof document === "undefined" || typeof document.execCommand !== "function") return false;
  const active = document.activeElement as HTMLElement | null;
  const area = document.createElement("textarea");
  area.value = text;
  area.setAttribute("readonly", "");
  area.setAttribute("aria-hidden", "true");
  area.style.cssText = "position:fixed;top:0;left:0;width:1px;height:1px;opacity:0;pointer-events:none";
  document.body.appendChild(area);
  area.select();
  let ok = false;
  try {
    ok = document.execCommand("copy");
  } catch {
    ok = false;
  }
  area.remove();
  active?.focus?.({ preventScroll: true });
  return ok;
}

const browserDeps = (): ClipboardDeps => ({
  clipboard: typeof navigator === "undefined" ? null : navigator.clipboard,
  legacy: legacyCopy,
});

/** Write `text` with the async Clipboard API, else the legacy route; "manual" when both fail. */
export async function copyText(text: string, deps: ClipboardDeps = browserDeps()): Promise<CopyResult> {
  if (deps.clipboard?.writeText) {
    try {
      await deps.clipboard.writeText(text);
      return "copied";
    } catch {
      /* denied or unavailable: try the legacy route */
    }
  }
  try {
    if (deps.legacy?.(text)) return "copied";
  } catch {
    /* fall through */
  }
  return "manual";
}
