var e=`import * as React from "react";
import { cn } from "@/lib/utils";
import { GameIcon } from "./game-core";
import { Button } from "./button";

/* NPC conversation box: one line at a time with a typewriter reveal, a speaker
   plate with a portrait, and numbered choices. The game owns the script (a tree,
   a state machine, ink, yarn...) and passes the current \`line\`; this only shows
   it and reports what the player did. */

/** One answer the player can pick. */
export type DialogueChoice<T = unknown> = {
  /** Stable id. */
  id: string;
  label: React.ReactNode;
  /** Plain-text label for aria. Falls back to \`label\` when it is a string, else the id. */
  ariaLabel?: string;
  /** Shown greyed out and cannot be chosen, e.g. "Needs 50 coins". */
  disabled?: boolean;
  /** Small text under the label, e.g. "Costs 20 coins". */
  hint?: React.ReactNode;
  /** Your own object; passed back in \`onChoose\`. */
  data?: T;
};

export type DialogueSpeaker = {
  name: string;
  /** A React node (SVG, sprite, <img>) or an image URL. */
  portrait?: React.ReactNode;
  /** Which side the portrait sits on. Default "left". */
  side?: "left" | "right";
  /** Accent colour of the name plate: success, info, reward, primary, danger, or any CSS colour. Default "reward". */
  tone?: "success" | "info" | "reward" | "primary" | "danger" | (string & {});
};

/** One line of the script. */
export type DialogueLine<T = unknown> = {
  /** Stable id. A new id restarts the typewriter. */
  id: string;
  /** Without a speaker the line is narration: no plate, no portrait. */
  speaker?: DialogueSpeaker;
  text: string;
  /** Shown after the text is complete. Without choices, the player advances with a click or Enter. */
  choices?: DialogueChoice<T>[];
};

/** Every built-in string. */
export type DialogueBoxLabels = {
  /** Accessible name of the box. Default "Conversation". */
  box: string;
  /** Name of the next indicator button. Default "Next". */
  next: string;
  /** Text of the skip button. Default "Skip". */
  skip: string;
  /** Name of the choice list. Default "Your answer". */
  choices: string;
};

const DEFAULT_LABELS: DialogueBoxLabels = { box: "Conversation", next: "Next", skip: "Skip", choices: "Your answer" };

const TONES = ["success", "info", "reward", "primary", "danger"];

/** True when the player asks for less motion. Re-read when the setting changes. */
function useReducedMotion(): boolean {
  const [reduced, setReduced] = React.useState(() => typeof window !== "undefined" && !!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches);
  React.useEffect(() => {
    const mq = window.matchMedia?.("(prefers-reduced-motion: reduce)");
    if (!mq) return;
    const on = () => setReduced(mq.matches);
    on();
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);
  return reduced;
}

/** Reveals \`text\` at \`speed\` characters per second. Returns the shown and hidden parts, and \`finish()\`. */
function useTypewriter(text: string, speed: number, key: string) {
  const reduced = useReducedMotion();
  const chars = React.useMemo(() => Array.from(text), [text]);
  const instant = speed <= 0 || reduced;
  const [state, setState] = React.useState({ key, count: 0 });
  const count = instant ? chars.length : state.key === key ? Math.min(state.count, chars.length) : 0;

  React.useEffect(() => {
    if (instant) return;
    const start = performance.now();
    let raf = 0;
    const tick = (t: number) => {
      const n = Math.min(chars.length, Math.floor(((t - start) / 1000) * speed));
      setState((s) => (s.key === key && s.count >= n ? s : { key, count: n }));
      if (n < chars.length) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [chars, speed, instant, key]);

  const done = count >= chars.length;
  const finish = React.useCallback(() => setState({ key, count: chars.length }), [key, chars.length]);
  return { shown: chars.slice(0, count).join(""), rest: chars.slice(count).join(""), done, finish };
}

const plain = (c: DialogueChoice<unknown>) => c.ariaLabel ?? (typeof c.label === "string" ? c.label : c.id);

type DialogueBoxProps<T = unknown> = Omit<React.ComponentProps<"div">, "children" | "onChoose"> & {
  /** The line to show. \`null\` or missing renders nothing, so the game can end a conversation by clearing it. */
  line?: DialogueLine<T> | null;
  /** Characters per second. 0 shows the whole line at once. Reduced motion always does. Default 40. */
  speed?: number;
  /** Called on a click, Enter or Space after the line is fully shown (and it has no choices). Show the next line. */
  onAdvance?: () => void;
  /** Called when the player picks a choice, by click, tap, Enter or the number keys 1 to 9. */
  onChoose?: (choice: DialogueChoice<T>, line: DialogueLine<T>) => void;
  /** Shows a Skip button that calls this. Typically ends the conversation. */
  onSkip?: () => void;
  /** "inline" sits in the flow. "bottom" docks to the bottom of the nearest positioned ancestor, like a game; give that container \`position: relative\`. Default "inline". */
  position?: "inline" | "bottom";
  /** Text size: sm, md or lg. Default "md". */
  size?: "sm" | "md" | "lg";
  /** "focus": keys work while the box has focus. "window": 1 to 9, Enter and Space work anywhere on the page. Default "focus". */
  keys?: "focus" | "window";
  /** Override built-in text for translation. */
  labels?: Partial<DialogueBoxLabels>;
};

/** Conversation box with typewriter text, a speaker plate, portraits and numbered choices. */
function DialogueBox<T = unknown>({
  line, speed = 40, onAdvance, onChoose, onSkip, position = "inline", size = "md", keys = "focus", labels: labelsProp, className, style, onClick, onKeyDown, ...props
}: DialogueBoxProps<T>) {
  const L = { ...DEFAULT_LABELS, ...labelsProp };
  const text = line?.text ?? "";
  const lineKey = line?.id ?? "";
  const { shown, rest, done, finish } = useTypewriter(text, speed, lineKey);
  const choices = line?.choices?.length ? line.choices : null;
  const ref = React.useRef<HTMLDivElement>(null);

  // Latest values for the window key listener.
  const live = React.useRef({ line, done, choices, finish, onAdvance, onChoose });
  live.current = { line, done, choices, finish, onAdvance, onChoose };

  const act = React.useCallback((key: string): boolean => {
    const { line: l, done: d, choices: cs, finish: f, onAdvance: adv, onChoose: choose } = live.current;
    if (!l) return false;
    if (/^[1-9]$/.test(key)) {
      if (!d || !cs) return false;
      const c = cs[Number(key) - 1];
      if (!c || c.disabled) return false;
      choose?.(c, l);
      return true;
    }
    if (key === "Enter" || key === " ") {
      if (!d) f();
      else if (!cs) adv?.();
      return true;
    }
    return false;
  }, []);

  React.useEffect(() => {
    if (keys !== "window" || !line) return;
    const h = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey) return;
      const t = e.target as HTMLElement | null;
      // Leave real controls and fields to themselves, except the box's own.
      if (t && !ref.current?.contains(t) && t.closest("input, textarea, select, button, a[href], [contenteditable], [role=dialog]")) return;
      if (t && ref.current?.contains(t) && t.closest("button") && (e.key === "Enter" || e.key === " ")) return;
      if (act(e.key)) e.preventDefault();
    };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [keys, line, act]);

  if (!line) return null;
  const sp = line.speaker;
  const tone = sp?.tone ?? "reward";
  const toneColor = TONES.includes(tone) ? \`var(--gz-\${tone})\` : tone;

  return (
    <div
      ref={ref}
      data-slot="dialogue-box"
      data-position={position}
      data-size={size}
      data-side={sp?.side === "right" ? "right" : "left"}
      data-done={done || undefined}
      data-narration={!sp || undefined}
      role="group"
      aria-label={sp ? \`\${L.box}: \${sp.name}\` : L.box}
      tabIndex={0}
      style={{ "--speaker": toneColor, ...style } as React.CSSProperties}
      className={cn("gz-dialogue", className)}
      onClick={(e) => {
        onClick?.(e);
        if (e.defaultPrevented || (e.target as HTMLElement).closest("button")) return;
        if (!done) finish();
        else if (!choices) onAdvance?.();
      }}
      onKeyDown={(e) => {
        onKeyDown?.(e);
        if (e.defaultPrevented || e.target !== e.currentTarget || keys === "window") return;
        if (act(e.key)) e.preventDefault();
      }}
      {...props}
    >
      {sp?.portrait != null && (
        <div className="gz-dialogue__portrait" aria-hidden>
          <GameIcon icon={sp.portrait} alt="" />
        </div>
      )}
      <div className="gz-dialogue__main">
        {sp && <div className="gz-dialogue__name">{sp.name}</div>}
        {/* Screen readers get the whole line at once; the typed text is visual only. */}
        <p className="gz-dialogue__sr" aria-live="polite" aria-atomic="true">{sp ? \`\${sp.name}: \${text}\` : text}</p>
        <p className="gz-dialogue__text" aria-hidden>
          <span>{shown}</span>
          <span className="gz-dialogue__rest">{rest}</span>
        </p>
        {choices && done && (
          <ol className="gz-dialogue__choices" aria-label={L.choices}>
            {choices.map((c, i) => (
              <li key={c.id}>
                <button
                  type="button"
                  className="gz-dialogue__choice"
                  aria-disabled={c.disabled || undefined}
                  aria-label={\`\${i < 9 ? \`\${i + 1}. \` : ""}\${plain(c)}\${c.hint != null && typeof c.hint === "string" ? \`, \${c.hint}\` : ""}\`}
                  onClick={() => { if (!c.disabled) onChoose?.(c, line); }}
                >
                  <span className="gz-dialogue__key" aria-hidden>{i < 9 ? i + 1 : "·"}</span>
                  <span className="gz-dialogue__label" aria-hidden>
                    {c.label}
                    {c.hint != null && <small>{c.hint}</small>}
                  </span>
                </button>
              </li>
            ))}
          </ol>
        )}
      </div>
      {onSkip && (
        <Button type="button" variant="ghost" size="sm" className="gz-dialogue__skip" onClick={(e) => { e.stopPropagation(); onSkip(); }}>{L.skip}</Button>
      )}
      {done && !choices && (
        <button type="button" className="gz-dialogue__next" aria-label={L.next} onClick={(e) => { e.stopPropagation(); onAdvance?.(); }}>
          <svg viewBox="0 0 24 24" aria-hidden><path d="M6 9l6 7 6-7z" fill="currentColor" stroke="currentColor" strokeWidth="2.5" strokeLinejoin="round" /></svg>
        </button>
      )}
    </div>
  );
}

export { DialogueBox };
export type { DialogueBoxProps };
`;export{e as default};