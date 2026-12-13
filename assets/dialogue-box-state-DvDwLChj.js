var e=`// The arithmetic of the kit's conversation box (.gz-dialogue in components.css, its Liquid Glass half in glass.css,
// drawn in 2D by src/components/ui/dialogue-box.tsx): how many characters of a line are shown at a time, what a
// click or a key does to the line (finish it, advance, choose, skip), which tone a speaker's plate takes, and the
// lengths its rule writes, with the declarations held to the stylesheet by tests/spatial-dialogue-box.test.mjs.
// Dependency-free: pnpm test.

/** Every built-in string of the box (DialogueBoxLabels in the 2D file). */
export type DialogueBoxLabels = { box: string; next: string; skip: string; choices: string };

export const DIALOGUE_BOX_LABELS: DialogueBoxLabels = { box: "Conversation", next: "Next", skip: "Skip", choices: "Your answer" };

/** The speed the 2D box types at when none is given: characters per second. */
export const DIALOGUE_SPEED = 40;

/**
 * The numbers .gz-dialogue writes, in design px (a rem is 16px). The box is as wide as the room it is given, at most
 * 960px (its rule's max-width); its text is 1.05rem on a 1.5 line; its speaker portrait is 96px and its plate sits
 * 16px above the frame.
 */
export const DIALOGUE = {
  maxWidth: 960,
  /** --pad: 16px; padding: calc(var(--pad) + 8px) calc(var(--pad) + 4px) calc(var(--pad) + 4px); gap 16px. */
  pad: 16,
  padTop: 24,
  padX: 20,
  padBottom: 20,
  gap: 16,
  /** .gz-dialogue font-size 1.05rem (16.8px) on a 1.5 line; sm 0.95rem and --pad 12px; lg 1.25rem and --pad 20px. */
  text: { md: 16.8, sm: 15.2, lg: 20 },
  line: 1.5,
  pads: { md: 16, sm: 12, lg: 20 },
  /** .gz-dialogue__portrait: 96px square, 4px down (72 small, 120 large, 64 under 520px). */
  portrait: { md: 96, sm: 72, lg: 120, narrow: 64 },
  portraitTop: 4,
  /** .gz-dialogue__name: top -(frame) - 16px; left 28px; padding 3px 16px 4px; 0.9em on a 1.4 line; 28px in from the right when it speaks from the right. */
  nameLeft: 28,
  nameTop: 16,
  namePadX: 16,
  nameSize: 0.9,
  nameLine: 1.4,
  /** .gz-dialogue__text { padding-right: 36px }: the room the Next control keeps. */
  textPadRight: 36,
  /** .gz-dialogue__main { gap: 8px; min-height: 4.5em } */
  mainGap: 8,
  mainMinEm: 4.5,
  /** .gz-dialogue__choices { gap: 10px; margin-top: 6px } */
  choicesGap: 10,
  choicesTop: 6,
  /** .gz-dialogue__choice: min-height 48px; padding 6px 14px 6px 8px; gap 12px; the key 30px. */
  choiceMinHeight: 48,
  choicePadY: 6,
  choicePadRight: 14,
  choicePadLeft: 8,
  choiceGap: 12,
  keySize: 30,
  /** .gz-dialogue__skip.gz-button: min-height 36px, 8px in from the top and the right. */
  skipHeight: 36,
  skipInset: 8,
  skipTop: 6,
  /** .gz-dialogue__next: 44px round, 10px in from the right and 6px up from the bottom; its svg 28px. */
  nextSide: 44,
  nextRight: 10,
  nextBottom: 6,
  nextGlyph: 28,
  /** .gz-dialogue__choice: the choice travels 2px up at rest and 3px up under the pointer. */
  choiceRest: 2,
  choiceHover: 3,
  /** The narrow box (under 520px): the gap is 12px and the portrait 64px. */
  narrowBelow: 520,
  narrowGap: 12,
} as const;

/** The declarations of .gz-dialogue and its parts, as the stylesheet writes them (plastic). */
export const DIALOGUE_RULE = {
  root: [
    "--speaker: var(--gz-reward)",
    "--pad: 16px",
    "gap: 16px",
    "padding: calc(var(--pad) + 8px) calc(var(--pad) + 4px) calc(var(--pad) + 4px)",
    "border: var(--gz-border-frame) solid var(--gz-outline)",
    "border-radius: var(--gz-radius-xl)",
    "background: linear-gradient(180deg, var(--gz-surface-top) 0, var(--gz-page) 60%, var(--gz-surface-bottom) 100%)",
    "box-shadow: inset 0 0 0 3px var(--gz-outline-soft), inset 0 6px 0 3px rgb(255 255 255 / 0.22), 0 8px 0 var(--gz-outline), 0 20px 24px -8px var(--gz-contact)",
    "font-size: 1.05rem",
    "line-height: 1.5",
    "animation: gz-bounce-in-up var(--gz-motion-slow) var(--gz-motion-ease-out) both",
  ],
  sm: ["font-size: 0.95rem", "--pad: 12px"],
  lg: ["font-size: 1.25rem", "--pad: 20px"],
  portrait: [
    "width: 96px",
    "height: 96px",
    "margin-top: 4px",
    "border: var(--gz-border-thick) solid var(--gz-outline)",
    "border-radius: var(--gz-radius-lg)",
    "box-shadow: var(--gz-shadow-well), 0 0 0 3px color-mix(in srgb, var(--speaker) 55%, transparent)",
  ],
  portraitSmall: ["width: 72px", "height: 72px"],
  portraitLarge: ["width: 120px", "height: 120px"],
  name: [
    "padding: 3px 16px 4px",
    "border: var(--gz-border-thick) solid var(--gz-outline)",
    "border-radius: var(--gz-radius-full)",
    "background: var(--gz-shadow-plastic), color-mix(in srgb, var(--speaker) 45%, var(--gz-surface-top))",
    "font-size: 0.9em",
    "font-weight: 700",
    "line-height: 1.4",
    "box-shadow: var(--gz-shadow-rim), 0 3px 0 var(--gz-outline)",
  ],
  text: ["padding-right: 36px", "white-space: pre-wrap", "overflow-wrap: anywhere"],
  main: ["gap: 8px", "min-height: 4.5em"],
  choices: ["gap: 10px", "margin: 6px 0 0", "list-style: none"],
  choice: [
    "min-height: 48px",
    "padding: 6px 14px 6px 8px",
    "gap: 12px",
    "border: var(--gz-border-thin) solid var(--gz-outline)",
    "border-radius: var(--gz-radius-md)",
    "box-shadow: var(--gz-shadow-rim), 0 4px 0 var(--gz-outline)",
    "translate: 0 -2px",
  ],
  choiceHover: "box-shadow: var(--gz-shadow-rim), 0 5px 0 var(--gz-outline)",
  choiceDisabled: ["opacity: 0.6", "border-style: dashed", "box-shadow: var(--gz-shadow-well)"],
  key: [
    "width: 30px",
    "height: 30px",
    "border: var(--gz-border-thin) solid var(--gz-outline)",
    "background: var(--gz-reward)",
    "color: var(--gz-reward-text)",
    "font-weight: 800",
  ],
  next: ["right: 10px", "bottom: 6px", "width: 44px", "height: 44px", "color: var(--gz-outline)"],
  nextGlyph: ["width: 28px", "height: 28px"],
  skip: ["top: 6px", "right: 8px", "min-height: 36px"],
  narrow: ["gap: 12px"],
} as const;

/** The tone of a speaker's plate and portrait: the kit's own tones are variables, any other is a colour as it is. */
export const DIALOGUE_TONES = ["success", "info", "reward", "primary", "danger"] as const;

export function speakerColour(tone: string | undefined): string {
  const named = tone ?? "reward";
  return (DIALOGUE_TONES as readonly string[]).includes(named) ? \`var(--gz-\${named})\` : named;
}

/** The characters of \`text\` shown after \`elapsedMs\` at \`charsPerSecond\`: the whole line when the speed is 0 or less, else the count reached so far. */
export function visibleChars(text: string, elapsedMs: number, charsPerSecond: number, reduced = false): number {
  const chars = Array.from(text).length;
  if (charsPerSecond <= 0 || reduced) return chars;
  if (!(elapsedMs > 0)) return 0;
  return Math.min(chars, Math.floor((elapsedMs / 1000) * charsPerSecond));
}

/** The text shown and the text still hidden, for a count of characters (the 2D shown and rest spans). */
export function splitText(text: string, count: number): { shown: string; rest: string } {
  const chars = Array.from(text);
  return { shown: chars.slice(0, count).join(""), rest: chars.slice(count).join("") };
}

export type DialogueChoiceBase = { id: string; label: string; ariaLabel?: string; disabled?: boolean; hint?: string };
export type DialogueLineBase = { id: string; text: string; choices?: DialogueChoiceBase[] };

/** What a key or a click does to the line, as the 2D \`act\` decides it. */
export type DialogueAct = { type: "finish" } | { type: "advance" } | { type: "choose"; index: number } | null;

/**
 * What a key does: a digit from 1 to 9 chooses the numbered choice (only once the line is shown, and never a disabled
 * one); Enter or Space finishes the line when it is still typing, else advances it when it has no choices.
 */
export function keyAct(key: string, line: { done: boolean; choices: readonly DialogueChoiceBase[] | null }): DialogueAct {
  if (/^[1-9]$/.test(key)) {
    if (!line.done || !line.choices) return null;
    const index = Number(key) - 1;
    const choice = line.choices[index];
    if (!choice || choice.disabled) return null;
    return { type: "choose", index };
  }
  if (key === "Enter" || key === " ") {
    if (!line.done) return { type: "finish" };
    if (!line.choices) return { type: "advance" };
    return null;
  }
  return null;
}

/** What a click on the box does: finish a line still typing, else advance a line without choices. */
export function clickAct(done: boolean, hasChoices: boolean): DialogueAct {
  if (!done) return { type: "finish" };
  if (!hasChoices) return { type: "advance" };
  return null;
}

/** A choice's name on the mirror: its number (from 1 to 9), its plain label, and its hint when that is a string (the 2D aria-label). */
export function choiceLabel(choice: DialogueChoiceBase, index: number): string {
  const number = index < 9 ? \`\${index + 1}. \` : "";
  const plain = choice.ariaLabel ?? (choice.label || choice.id);
  const hint = choice.hint ? \`, \${choice.hint}\` : "";
  return \`\${number}\${plain}\${hint}\`;
}

/** The side a speaker stands on: the right when it says so, else the left. */
export function speakerSide(side: "left" | "right" | undefined): "left" | "right" {
  return side === "right" ? "right" : "left";
}

/** The box's measures for its size: the text, its padding and its portrait. */
export function boxMetrics(size: "sm" | "md" | "lg", width: number) {
  const narrow = width < DIALOGUE.narrowBelow;
  return {
    text: DIALOGUE.text[size],
    pad: DIALOGUE.pads[size],
    portrait: narrow ? DIALOGUE.portrait.narrow : DIALOGUE.portrait[size],
    gap: narrow ? DIALOGUE.narrowGap : DIALOGUE.gap,
  };
}
`;export{e as default};