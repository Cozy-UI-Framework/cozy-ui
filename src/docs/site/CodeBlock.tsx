import { useMemo, useState } from "react";
import { highlight } from "./highlight";
import { cn } from "@/lib/utils";

/** `prose` skips highlighting and wraps long lines (for prompts and other plain text). */
export function CodeBlock({ code, title, className, maxHeight, prose, copyLabel = "Copy" }: { code: string; title?: string; className?: string; maxHeight?: number; prose?: boolean; copyLabel?: string }) {
  const tokens = useMemo(() => (prose ? [{ kind: "plain", text: code }] : highlight(code)), [code, prose]);
  const [copied, setCopied] = useState<"idle" | "ok" | "fail">("idle");
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied("ok");
    } catch {
      setCopied("fail");
    }
    setTimeout(() => setCopied("idle"), 1600);
  };
  return (
    <div className={cn("doc-code", !title && "doc-code--bare", prose && "doc-code--prose", className)}>
      <div className="doc-code__title">
        <span className="min-w-0 truncate">{title ?? ""}</span>
        <button type="button" className="doc-code__copy" onClick={copy} aria-live="polite">
          {copied === "ok" ? "Copied" : copied === "fail" ? "Select and copy" : copyLabel}
        </button>
      </div>
      <pre tabIndex={0} aria-label={title ? `Code: ${title}` : "Code"} style={maxHeight ? { maxHeight } : undefined}>
        <code>
          {tokens.map((t, i) => (t.kind === "plain" ? t.text : <span key={i} className={`tk-${t.kind}`}>{t.text}</span>))}
        </code>
      </pre>
    </div>
  );
}
