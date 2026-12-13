# Spatial Dialogue Box

The 2D conversation box on the kit's board: one line typed out at a time, a speaker's name on a plate over the top edge, a portrait on the side, and the numbered choices (or a Next control) under the line. A press on the board finishes a line still typing and advances a finished one; a choice is chosen by a press, by Enter, or by its number. Under reduced motion the whole line shows at once. Every choice, Next and Skip is a control on the DOM mirror.

Docs: https://framework.solo.engineer/goozz-ui/docs/components/spatial-dialogue-box/

Install: `npx shadcn@latest add goozz-ui/goozz-ui/spatial-dialogue-box`

### Usage

```tsx
import { Canvas } from "@react-three/fiber"
import { SpatialProvider, SpatialA11yMirror, SpatialDialogueBox } from "@0xtrou/goozz-ui/spatial"

<SpatialProvider>
  <Canvas camera={{ position: [0, 0.4, 1.8], fov: 38 }}>
    <SpatialDialogueBox
      line={line}
      onAdvance={next}
      onChoose={(choice) => answer(choice.id)}
      onSkip={endConversation}
    />
  </Canvas>
  <SpatialA11yMirror />
</SpatialProvider>
```

### Props

| Prop | Type | Default | Description |
|---|---|---|---|
| line | `SpatialDialogueLine \| null` | – | The line to show: id, text, speaker (name, portrait, side, tone) and choices. null or missing shows nothing. A new id restarts the typewriter. |
| speed | `number` | `40` | Characters per second. 0 shows the whole line at once; reduced motion always does. |
| onAdvance | `() => void` | – | Called by a press on the board or on Next, after the line is shown, when it has no choices. |
| onChoose | `(choice, line) => void` | – | Called when a choice is chosen: a press, Enter on it, or its number from 1 to 9. |
| onSkip | `() => void` | – | Shows a Skip control that calls this. Typically ends the conversation. |
| position | `"inline" \| "bottom"` | `"inline"` | The 2D docking. In 3D the place of the box is `at`, not this. |
| size | `"sm" \| "md" \| "lg"` | `"md"` | The text size: 0.95rem, 1.05rem or 1.25rem, with the portrait and the padding each size has. |
| keys | `"focus" \| "window"` | `"focus"` | window: 1 to 9, Enter and Space work anywhere on the page, not only while the box has focus. |
| labels | `Partial<DialogueBoxLabels>` | `English` | Overrides the built-in text: box, next, skip, choices. |
| width | `number` | `960` | The width of the box in design px, at most 960 (the rule's max-width). |
| box | `SpatialBox` | – | Where the box stands in the frame around it, in design px. `at` is then not read. |
| at | `[number, number, number]` | `[0, 0, 0]` | Where the box stands in 3D, in metres. |
| id | `string` | `auto` | Stable id for SpatialA11yMirror. |
| material | `"plastic" \| "glass"` | `inherits data-material` | Tactile plastic, or Liquid Glass. |
| rotation / scale | `[number, number, number] / number` | `[0, 0, 0] / 1` | 3D transform. |

Carried: the typewriter at the 2D speed (40 characters a second, measured on the kit's clock, held to the state module's arithmetic), the whole line under reduced motion, the speaker's plate and portrait, the choices with their numbers (1 to 9) and their hints, a disabled choice that cannot be chosen, the Next control on a line without choices, and Skip. Keys and clicks follow the 2D `act` rules in dialogue-box-state.ts.

The 2D `position` prop is its docking (inline or bottom); the 3D place of the box is `at`, since `position` is a transform in every other twin. The box is a board in 3D and does not dock to a view.

The tone of the plate is one of the kit's five tones: success, info, reward, primary and danger; any other colour is drawn as the reward tone (a 3D surface takes a tone, not a free colour).

Not carried yet: the surface's gradient (the rule's background is drawn as the kit's surface tone), the speaker's glow ring around the portrait, the choices' rise animation, and the Next control's bob. The portrait is an image or one svg, as the 2D one takes it.

### Example

```tsx
import * as React from "react";
import { SpatialDialogueBox, type SpatialDialogueLine } from "@/spatial";
import { RiceGlyph } from "@/components/ui/glyphs";
import { GoozzConsole, SpatialDemoFrame } from "@/docs/spatial/demo-stage";
import { fitStage } from "@/docs/spatial/stage-fit";

/** The board: the 2D box's own width (its max-width, 960px) at the height its line and choices take. */
const FRAME = fitStage(960, 300, { distance: 1.9 });

const LINES: SpatialDialogueLine<string>[] = [
  {
    id: "greeting",
    speaker: { name: "Mabel", tone: "success", portrait: <RiceGlyph /> },
    text: "Good morning, farmer! The rain came early this year, so the paddies are full.",
  },
  {
    id: "offer",
    speaker: { name: "Mabel", tone: "success", portrait: <RiceGlyph /> },
    text: "Will you buy seeds for the north field?",
    choices: [
      { id: "yes", label: "Yes, buy the seeds", hint: "Costs 20 coins" },
      { id: "no", label: "Not today" },
      { id: "big", label: "Buy the big sack", disabled: true, hint: "Needs 200 coins" },
    ],
  },
  {
    id: "thanks",
    speaker: { name: "Mabel", tone: "success", portrait: <RiceGlyph /> },
    text: "Thank you. The field will be ready by spring.",
  },
  { id: "lane", text: "The lane goes quiet as the rain eases off." },
];

export default function SpatialDialogueBoxDemo() {
  const [index, setIndex] = React.useState(0);
  const [status, setStatus] = React.useState("Conversation begins.");
  const line = index < LINES.length ? LINES[index] : null;
  // Moves to the next line; the status names the line it reached, or the note that the press was about.
  const advance = (note?: string) => {
    const to = index + 1;
    setIndex(to);
    setStatus(note ?? (to < LINES.length ? `Advanced to: ${LINES[to].id}.` : "Conversation ended."));
  };

  return (
    <SpatialDemoFrame status={status} camera={FRAME.camera} target={FRAME.target} orbit={FRAME.orbit}>
      <GoozzConsole />
      <SpatialDialogueBox
        id="demo-dialogue"
        line={line}
        onAdvance={() => advance()}
        onChoose={(choice) => advance(`Chose: ${choice.label}.`)}
        onSkip={() => {
          setIndex(LINES.length);
          setStatus("Skipped the conversation.");
        }}
        at={FRAME.position}
        scale={FRAME.scale}
      />
    </SpatialDemoFrame>
  );
}
```

### Source (spatial/components/spatial-dialogue-box.tsx)

```tsx
// The kit's conversation box with real depth (.gz-dialogue in components.css, its Liquid Glass half in glass.css,
// drawn in 2D by src/components/ui/dialogue-box.tsx): a framed board with a speaker's portrait on one side and the
// line on the other, the speaker's name on a plate over its top edge, one line typed out at a time, and the numbered
// choices (or a Next control) under it. The typing is the state module's arithmetic (visibleChars) on the kit's clock
// (useSpatialNow), a key or a click is the state module's (keyAct, clickAct), and every choice, Next and Skip is a
// control on the DOM mirror. Under reduced motion the whole line shows at once.
import * as React from "react";
import { SpatialImage } from "../image";
import { SpatialIcon } from "../icon";
import { prefersReducedMotion, type GoozzSpatialMaterial } from "../material";
import { useSpatialControl } from "../input";
import { SpatialSurface, SpatialSurfaceFrameContext, useSpatialFrame, useSpatialPlacement, type SpatialBox } from "../surface";
import { innerFrame } from "../frame";
import { SpatialText, useSpatialMeasure } from "../text";
import { useSpatialNow } from "../use-now";
import { useGoozzSpatialTheme } from "../theme";
import { SpatialButton } from "./spatial-button";
import {
  DIALOGUE,
  DIALOGUE_BOX_LABELS,
  DIALOGUE_SPEED,
  boxMetrics,
  choiceLabel,
  clickAct,
  keyAct,
  speakerSide,
  splitText,
  visibleChars,
  type DialogueAct,
  type DialogueBoxLabels,
} from "../dialogue-box-state";

/** One answer the player can pick. */
export type SpatialDialogueChoice<T = unknown> = {
  id: string;
  /** Text of the choice. */
  label: string;
  /** Plain-text label for the accessible name. Falls back to the label. */
  ariaLabel?: string;
  disabled?: boolean;
  /** Small text under the label, e.g. "Costs 20 coins". */
  hint?: string;
  data?: T;
};

/** The speaker of a line: the name on the plate, the portrait, the side, the tone of the plate. */
export type SpatialDialogueSpeaker = {
  name: string;
  /** One <svg> (a sprite's icon), or an image URL. */
  portrait?: React.ReactNode;
  side?: "left" | "right";
  /** success, info, reward, primary, danger, or a colour. */
  tone?: "success" | "info" | "reward" | "primary" | "danger" | (string & {});
};

/** One line of the script. */
export type SpatialDialogueLine<T = unknown> = {
  id: string;
  speaker?: SpatialDialogueSpeaker;
  text: string;
  choices?: SpatialDialogueChoice<T>[];
};

export type SpatialDialogueBoxProps<T = unknown> = {
  /** Stable id for SpatialA11yMirror: automatic when omitted. */
  id?: string;
  /** The line to show. `null` or missing shows nothing. */
  line?: SpatialDialogueLine<T> | null;
  /** Characters per second. 0 shows the whole line at once. Reduced motion always does. Default 40. */
  speed?: number;
  /** Called on a press of the board or Next after the line is fully shown, when it has no choices. */
  onAdvance?: () => void;
  /** Called when the player picks a choice: a press, Enter on it, or the number keys 1 to 9. */
  onChoose?: (choice: SpatialDialogueChoice<T>, line: SpatialDialogueLine<T>) => void;
  /** Shows a Skip control that calls this. Typically ends the conversation. */
  onSkip?: () => void;
  /** 2D docking: "inline" sits in the flow, "bottom" docks to the bottom of the view. Default "inline". */
  position?: "inline" | "bottom";
  /** The text size: sm, md or lg. Default "md". */
  size?: "sm" | "md" | "lg";
  /** "focus": the keys work while the box has focus. "window": 1 to 9, Enter and Space work anywhere. Default "focus". */
  keys?: "focus" | "window";
  labels?: Partial<DialogueBoxLabels>;
  material?: GoozzSpatialMaterial;
  /** Where the box stands in 3D (the 2D `position` is its docking): the place of its centre, in metres. */
  at?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
  /** The box's width in design px, at most 960 (the rule's max-width). Default 960. */
  width?: number;
  /** Where the box stands in the frame around it (useSpatialFrame), in design px: its width and place. `at` is then not read. */
  box?: SpatialBox;
};

/** Every control the box has on the mirror is named after its 2D control. */
type Labels = DialogueBoxLabels;

/** The tone of a speaker's plate, as one of the kit's tones (any other colour is the reward tone). */
function plateTone(tone: string | undefined): "reward" | "success" | "info" | "primary" | "danger" {
  return tone === "success" || tone === "info" || tone === "primary" || tone === "danger" ? tone : "reward";
}

/** One numbered choice of the line: a control on the mirror, a key disc and its label. */
function ChoiceRow<T>({ choice, index, label, width, height, y, onPress }: { choice: SpatialDialogueChoice<T>; index: number; label: string; width: number; height: number; y: number; onPress: () => void }) {
  const { px } = useGoozzSpatialTheme();
  const frame = useSpatialFrame();
  const id = `dialogue-choice-${choice.id}`;
  const { state, pointerHandlers } = useSpatialControl({ id, label, disabled: !!choice.disabled, onPress });
  if (!frame) return null;
  // The choice is one box of the board: its face is placed by the board's frame, and what is inside it by the box's own.
  const box = { x: 0, y, width, height };
  const inner = innerFrame(frame, box);
  const keyBox = { x: DIALOGUE.choicePadLeft, y: (height - DIALOGUE.keySize) / 2, width: DIALOGUE.keySize, height: DIALOGUE.keySize };
  const textBox = { x: DIALOGUE.choicePadLeft + DIALOGUE.keySize + DIALOGUE.choiceGap, y: DIALOGUE.choicePadY, width: width - DIALOGUE.choicePadLeft - DIALOGUE.keySize - DIALOGUE.choiceGap - DIALOGUE.choicePadRight, height: height - 2 * DIALOGUE.choicePadY };
  return (
    <>
      <group position={frame.place(box, 0)}>
        <SpatialSurface
          size={[px(width), px(height)]}
          tone="surface"
          state={choice.disabled ? "disabled" : state.phase === "pressed" ? "pressed" : state.phase === "hovered" ? "hover" : "rest"}
          finish="card"
          relief="raised"
          depth={3}
          radius={6}
          band={0}
          animate={false}
          focus={state.focused}
          handlers={pointerHandlers}
        />
      </group>
      <SpatialSurfaceFrameContext.Provider value={inner}>
        <group position={inner.place(keyBox, 0)}>
          <SpatialSurface
            size={[px(DIALOGUE.keySize), px(DIALOGUE.keySize)]}
            tone={choice.disabled ? "sunken" : "reward"}
            shape="circle"
            relief="raised"
            depth={1}
            band={0}
            animate={false}
          />
        </group>
        <SpatialText variant="label" box={keyBox} align="center">
          {index < 9 ? String(index + 1) : "·"}
        </SpatialText>
        <SpatialText variant="body" box={textBox} maxWidth={textBox.width}>
          {choice.label}
        </SpatialText>
      </SpatialSurfaceFrameContext.Provider>
    </>
  );
}

/** A piece of the board placed by its box, in the board's own frame: its centre is the centre of the box. */
function Placed({ box, lift = 0, children }: { box: SpatialBox; lift?: number; children: React.ReactNode }) {
  const frame = useSpatialFrame();
  if (!frame) return null;
  return <group position={frame.place(box, lift)}>{children}</group>;
}

/** The board's face: a control on the mirror (its 2D label), a press on it finishes the line or advances it, as a click does. */
function DialogueBoard({ label, size, material, onPress, children }: { label: string; size: [number, number]; material?: GoozzSpatialMaterial; onPress: () => void; children?: React.ReactNode }) {
  const { tokens, px } = useGoozzSpatialTheme(material);
  const { state, pointerHandlers } = useSpatialControl({ id: `dialogue-board-${label}`, label, onPress });
  return (
    <SpatialSurface
      size={[px(size[0]), px(size[1])]}
      tone="surface"
      material={material}
      state={state.phase === "pressed" ? "pressed" : "rest"}
      finish="card"
      relief="raised"
      depth={8}
      border={tokens.border.frame}
      radius={tokens.radius.xl}
      band={0}
      animate={false}
      focus={state.focused}
      handlers={pointerHandlers}
    >
      {children}
    </SpatialSurface>
  );
}

/**
 * 3D conversation box: one line typed out at a time, a speaker's plate and portrait, and the numbered choices
 * or a Next control under the line. A press on the board finishes a line still typing, and advances a finished one.
 */
function SpatialDialogueBox<T = unknown>({
  id,
  line,
  speed = DIALOGUE_SPEED,
  onAdvance,
  onChoose,
  onSkip,
  position = "inline",
  size = "md",
  keys = "focus",
  labels: labelsProp,
  material,
  at = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
  width: widthProp = DIALOGUE.maxWidth,
  box,
}: SpatialDialogueBoxProps<T>) {
  const groupId = id ?? `spatial-dialogue-box-${React.useId()}`;
  const L: Labels = { ...DIALOGUE_BOX_LABELS, ...labelsProp };
  const { tokens, px } = useGoozzSpatialTheme(material);
  const measure = useSpatialMeasure();
  const text = line?.text ?? "";
  const lineKey = line?.id ?? "";
  const choices = line?.choices?.length ? line.choices : null;
  const reduced = prefersReducedMotion();
  const chars = Array.from(text).length;

  // The typing clock: when this line began, and whether the player has finished it with a press.
  const started = React.useRef({ key: lineKey, at: Date.now() });
  if (started.current.key !== lineKey) started.current = { key: lineKey, at: Date.now() };
  const [finished, setFinished] = React.useState<string | null>(null);
  const forced = finished === lineKey;
  const typing = !reduced && speed > 0 && !forced;
  const now = useSpatialNow(50, typing);
  const count = forced || reduced ? chars : visibleChars(text, now - started.current.at, speed);
  const done = count >= chars;
  const shown = splitText(text, count);

  // Latest values for the window keys, read by the listener as the 2D one does.
  const live = React.useRef({ line, done, choices, onAdvance, onChoose });
  live.current = { line, done, choices, onAdvance, onChoose };
  const finish = React.useCallback(() => setFinished(lineKey), [lineKey]);

  const run = React.useCallback(
    (act: DialogueAct) => {
      const current = live.current;
      if (!act || !current.line) return;
      if (act.type === "finish") finish();
      else if (act.type === "advance") current.onAdvance?.();
      else if (act.type === "choose") {
        const chosen = current.choices?.[act.index];
        if (chosen && current.line) current.onChoose?.(chosen, current.line);
      }
    },
    [finish],
  );

  React.useEffect(() => {
    if (keys !== "window" || !line) return;
    const h = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey) return;
      const t = e.target as HTMLElement | null;
      if (t && t.closest("input, textarea, select, a[href], [contenteditable], [role=dialog]")) return;
      const cur = live.current;
      const act = keyAct(e.key, { done: cur.done, choices: cur.choices });
      if (act) {
        e.preventDefault();
        run(act);
      }
    };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [keys, line, run]);

  // Layout, in design px of the box: the portrait and the text on one row, the choices under the text.
  const boxWidth = box ? box.width : Math.min(widthProp, DIALOGUE.maxWidth);
  const metrics = boxMetrics(size, boxWidth);
  const speaker = line?.speaker;
  const side = speakerSide(speaker?.side);
  const portraitSide = speaker?.portrait != null ? metrics.portrait : 0;
  const textX = portraitSide ? portraitSide + metrics.gap : 0;
  const textW = Math.max(0, boxWidth - 2 * metrics.pad - textX - DIALOGUE.textPadRight);
  const fontSize = metrics.text;
  const bodyStyle = { size: fontSize, weight: tokens.font.weightRegular, lineHeight: DIALOGUE.line };
  const textHeight = measure(text || " ", bodyStyle, textW).height;
  const choiceHeights = (choices ?? []).map((c) => Math.max(DIALOGUE.choiceMinHeight, measure(c.label, "body", textW).height + 2 * DIALOGUE.choicePadY));
  const choiceGap = DIALOGUE.choicesGap;
  const choicesTop = done && choices ? DIALOGUE.choicesTop : 0;
  const choicesHeight = done && choices ? choiceHeights.reduce((sum, h) => sum + h, 0) + choiceGap * Math.max(0, choices.length - 1) : 0;
  const mainMin = DIALOGUE.mainMinEm * fontSize;
  // The row is as tall as the taller of its two pieces: the text with its choices, or the portrait with its margin.
  const mainH = Math.max(mainMin, textHeight + choicesTop + choicesHeight, portraitSide ? portraitSide + DIALOGUE.portraitTop : 0);
  const padTop = metrics.pad + 8;
  const padBottom = metrics.pad + 4;
  const boxHeight = padTop + mainH + padBottom;
  const frameWidth = tokens.border.frame;
  const placed = useSpatialPlacement(box, 0, at, px(1));
  const plate = speaker ? measure(speaker.name, { size: 0.9 * fontSize, weight: tokens.font.weightStrong, lineHeight: DIALOGUE.nameLine }, boxWidth) : null;

  // The board's own tone: the rule's surface gradient, and the frame of the box.
  // .gz-dialogue__name: top -(frame) - 16px, from the board's top edge; 28px in from the speaker's side.
  const plateBox: SpatialBox | null = plate
    ? { x: side === "left" ? DIALOGUE.nameLeft : boxWidth - DIALOGUE.nameLeft - (plate.width + 2 * DIALOGUE.namePadX), y: -(frameWidth + DIALOGUE.nameTop), width: plate.width + 2 * DIALOGUE.namePadX, height: plate.height + 6 }
    : null;
  const portraitBox = speaker?.portrait != null ? { x: side === "left" ? metrics.pad + 4 : boxWidth - metrics.pad - 4 - portraitSide, y: padTop + DIALOGUE.portraitTop, width: portraitSide, height: portraitSide } : null;
  const mainBox = { x: side === "left" ? metrics.pad + 4 + textX : metrics.pad + 4, y: padTop, width: textW, height: mainH };

  if (!line) return null;
  const skipWidth = measure(L.skip, "label").width + 2 * 12;
  return (
    <group position={placed.at} rotation={rotation} scale={scale} name={groupId} userData={{ spatialLabel: speaker ? `${L.box}: ${speaker.name}` : L.box, spatialPosition: position }}>
      <DialogueBoard label={speaker ? `${L.box}: ${speaker.name}` : L.box} size={[boxWidth, boxHeight]} material={material} onPress={() => run(clickAct(done, !!choices))}>
        {portraitBox && speaker?.portrait != null && (
          <Placed box={portraitBox}>
          <SpatialSurface
            size={[px(portraitBox.width), px(portraitBox.height)]}
            tone="sunken"
            relief="sunken"
            radius={tokens.radius.lg}
            border={tokens.border.thick}
            band={0}
            animate={false}
          >
            {typeof speaker.portrait === "string" ? (
              <SpatialImage src={speaker.portrait} size={{ width: portraitBox.width * 0.86, height: portraitBox.height * 0.86 }} fit="contain" radius={tokens.radius.md} />
            ) : (
              <SpatialIcon icon={speaker.portrait} size={portraitBox.width * 0.86} />
            )}
          </SpatialSurface>
          </Placed>
        )}
        {speaker && plate && plateBox && (
          <Placed box={plateBox} lift={1}>
          <SpatialSurface
            size={[px(plate.width + 2 * DIALOGUE.namePadX), px(plate.height + 6)]}
            tone={plateTone(speaker.tone)}
            relief="raised"
            depth={3}
            band={0}
            animate={false}
            radius={tokens.radius.full}
            border={tokens.border.thick}
          >
            <SpatialText variant="label" box={{ x: DIALOGUE.namePadX, y: 3, width: plate.width, height: plate.height }} lift={1}>
              {speaker.name}
            </SpatialText>
          </SpatialSurface>
          </Placed>
        )}
        <SpatialText variant={bodyStyle} box={{ ...mainBox, height: textHeight }} maxWidth={textW}>
          {shown.shown}
        </SpatialText>
        {done && choices &&
          choices.map((c, i) => {
            const y = mainBox.y + textHeight + choicesTop + choiceHeights.slice(0, i).reduce((sum, h) => sum + h + choiceGap, 0);
            return (
              <ChoiceRow
                key={c.id}
                choice={c}
                index={i}
                label={choiceLabel(c, i)}
                width={textW}
                height={choiceHeights[i]}
                y={y}
                onPress={() => {
                  if (!c.disabled) run({ type: "choose", index: i });
                }}
              />
            );
          })}
        {done && !choices && (
          <SpatialButton id={`${groupId}-next`} label={L.next} variant="outline" size="sm" box={{ x: boxWidth - metrics.pad - 44, y: boxHeight - padBottom - 44 + 6, width: 44, height: 36 }} onPress={() => run(clickAct(true, false))} />
        )}
        {onSkip && (
          <SpatialButton id={`${groupId}-skip`} label={L.skip} variant="outline" size="sm" box={{ x: boxWidth - DIALOGUE.skipInset - skipWidth, y: DIALOGUE.skipTop, width: skipWidth, height: DIALOGUE.skipHeight }} onPress={() => onSkip()} />
        )}
      </DialogueBoard>
    </group>
  );
}

export { SpatialDialogueBox };
```

npm: `import { SpatialDialogueBox } from "@0xtrou/goozz-ui/spatial"` (after `npm install @0xtrou/goozz-ui three @react-three/fiber @react-three/xr`, `import "@0xtrou/goozz-ui/fonts.css"` and `import "@0xtrou/goozz-ui/styles.css"`, or `"@0xtrou/goozz-ui/goozz.css"` on Tailwind CSS v4).

Types: `import type { SpatialDialogueChoice, SpatialDialogueSpeaker, SpatialDialogueLine } from "@0xtrou/goozz-ui/spatial"`
