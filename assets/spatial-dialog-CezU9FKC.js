var e=`// The kit's dialog (.gz-dialog in components.css, drawn in 2D by src/components/ui/dialog.tsx on Radix): a
// framed board that bounces in (gz-bounce-in) over a dimmed page and drops away on close (gz-drop-out). The
// board, where it stands, how it comes in and goes out, its scrim and how it is read are SpatialLayer's, once,
// from the rule (LAYER_RULE.dialog); this is the rest: when it opens (dialog-state.ts), its title and its
// description, the close control in its corner, and the row where the app's own controls begin.
// The sheet (spatial-sheet.tsx) is Radix's Dialog too: it shares the open state, the body and the close.
import * as React from "react";
import type { GoozzSpatialMaterial, SpatialSurfaceState } from "../material";
import { SpatialTriggerContext, SpatialTriggerOpensContext, useSpatialControl, useSpatialTrigger } from "../input";
import { SpatialLayer, useSpatialLayerSpace } from "../layer";
import { LAYER_RULE, type SpatialLayerKind } from "../layer-rule";
import { SpatialGlyph } from "../glyph";
import { SpatialSurface, useSpatialFrame, useSpatialPlacement, type SpatialBox } from "../surface";
import { SpatialText, useSpatialMeasure } from "../text";
import { useGoozzSpatialTheme } from "../theme";
import { BOARD, boardCloseBox, boardRows, boardRowsEnd, reduceSpatialDialog, type DialogState } from "../dialog-state";
import { useOpenState } from "../use-open";

/** Where the rows of a board's own begin, in design px from the top-left corner of the room the rule keeps for the content, and how wide they run. Null outside a board. */
export type SpatialBoardFlow = { at: number; width: number };

const SpatialBoardFlowContext = React.createContext<SpatialBoardFlow | null>(null);

/** Where the app's rows begin on a dialog or a sheet, and how wide the row is. Null outside one. */
export function useSpatialDialogFlow(): SpatialBoardFlow | null {
  return React.useContext(SpatialBoardFlowContext);
}

/** Runs \`effect\` when \`value\` is no longer what it was on the render before: a state that arrives already the same changes nothing. */
function useOnChange<T>(value: T, effect: (value: T) => void) {
  const last = React.useRef(value);
  const run = React.useRef(effect);
  run.current = effect;
  React.useEffect(() => {
    if (last.current === value) return;
    last.current = value;
    run.current(value);
  }, [value]);
}

/**
 * The open state of a floating board with a trigger (a dialog, a sheet), as Radix's Root holds it: the app's
 * when \`open\` is given, its own from \`defaultOpen\` otherwise; a press on the trigger toggles it — the pointer's,
 * or Enter or Space on its node of the mirror, as the 2D trigger's click does; and the app is told when it
 * changed by itself, not when it is told the same thing twice.
 */
export function useBoardOpen(
  trigger: ReturnType<typeof useSpatialTrigger>,
  open: boolean | undefined,
  defaultOpen: boolean,
  onOpenChange?: (open: boolean) => void,
): [boolean, (next: ((state: DialogState) => DialogState) | { open: boolean }) => void] {
  const [wanted, setWanted] = useOpenState(open, { open: defaultOpen }, onOpenChange);
  const pressed = trigger.state?.pressed ?? false;
  useOnChange(pressed, (on) => {
    if (on) setWanted((state) => reduceSpatialDialog(state, { type: "trigger" }));
  });
  return [open ?? wanted.open, setWanted];
}

/**
 * The board's face under its close control: the title (.gz-dialog__title, size-xl on the heading line) and the
 * line under it (.gz-dialog__description, size-sm in --gz-text-muted), and the row where the app's own begin,
 * a grid gap under the last of them (.gz-dialog and .gz-sheet: gap var(--gz-space-4)).
 */
export function SpatialBoardBody({
  title,
  description,
  gap,
  children,
}: {
  title: string;
  description?: string;
  /** The grid gap between the rows, in design px (the rule's gap token). */
  gap: number;
  children?: React.ReactNode;
}) {
  const frame = useSpatialFrame();
  const measure = useSpatialMeasure();
  if (!frame) return null;
  const width = frame.width;
  const titleBlock = measure(title, "heading", width);
  const descriptionBlock = description ? measure(description, "small", width) : null;
  const heights = descriptionBlock ? [titleBlock.height, descriptionBlock.height] : [titleBlock.height];
  const tops = boardRows(heights, gap);
  // The app's rows are the grid's next items: a grid gap under the last of the board's own.
  const at = boardRowsEnd(heights, gap);
  return (
    <>
      <SpatialText variant="heading" box={{ x: 0, y: tops[0], width, height: titleBlock.height }} maxWidth={width}>
        {title}
      </SpatialText>
      {description && descriptionBlock && (
        <SpatialText variant="small" tone="muted" box={{ x: 0, y: tops[1], width, height: descriptionBlock.height }} maxWidth={width}>
          {description}
        </SpatialText>
      )}
      <SpatialBoardFlowContext.Provider value={{ at, width }}>{children}</SpatialBoardFlowContext.Provider>
    </>
  );
}

/**
 * The kit's close control of a floating board (.gz-dialog__close, .gz-sheet__close): an outline icon-sm button
 * (.gz-button--icon.gz-button--sm) with the close glyph, whose 2D rule stands it 10px inside the border box.
 * It is drawn by the board itself, in the corner of the room the rule keeps for the content.
 */
export type SpatialBoardCloseProps = {
  id?: string;
  /** Which board's corner it stands in: its rule keeps the room and the border the control measures from. */
  finish: Extract<SpatialLayerKind, "dialog" | "sheet">;
  onPress?: () => void;
  material?: GoozzSpatialMaterial;
};

export function SpatialBoardClose({ id, finish, onPress, material }: SpatialBoardCloseProps) {
  const controlId = id ?? \`spatial-board-close-\${React.useId()}\`;
  const { tokens, px } = useGoozzSpatialTheme(material);
  const room = useSpatialLayerSpace();
  const { state, pointerHandlers } = useSpatialControl({ id: controlId, label: "Close", onPress });
  const placed = useSpatialPlacement(boxOf(finish, room?.width), 0, [0, 0, 0], px(1));
  const surfaceState: SpatialSurfaceState =
    state.phase === "pressed" ? "pressed" : state.phase === "hovered" ? "hover" : "rest";
  if (!placed.size) return null;
  return (
    <SpatialSurface
      size={placed.size}
      // .gz-button--outline: the face is --gz-surface on its --gz-surface-wall.
      tone="surface"
      finish="button"
      state={surfaceState}
      animate
      focus={state.focused}
      handlers={pointerHandlers}
      hitPadding={tokens.space["2"]}
      position={placed.at}
      name={controlId}
    >
      {/* .gz-button svg: 1.15em, on the md size the button is set in. */}
      <SpatialGlyph glyph="close" size={BOARD.closeGlyphEm * tokens.font.sizeMd} />
    </SpatialSurface>
  );
}

/** Where the close control goes, in design px from the top-left corner of the room the layer gives (dialog-state.ts), or null where there is no room yet. */
function boxOf(finish: "dialog" | "sheet", roomWidth: number | undefined): SpatialBox | undefined {
  if (roomWidth === undefined) return undefined;
  return boardCloseBox(roomWidth, LAYER_RULE[finish].padding);
}

export type SpatialDialogProps = {
  /**
   * The one control that opens and closes the dialog (a SpatialButton, a SpatialCheckbox, ...): pressing it
   * opens what is closed, as DialogTrigger does. It stands where it would without the dialog. While the dialog
   * is open the modal scrim holds the press, as the 2D one holds the page, so the trigger is not pressed again.
   */
  trigger: React.ReactElement;
  /** The title of the dialog (.gz-dialog__title). It names the board for a screen reader. */
  title: string;
  /** The line under the title (.gz-dialog__description). */
  description?: string;
  /** What stands on the board under them, in design px of the row the board keeps for it (useSpatialDialogFlow). */
  children?: React.ReactNode;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Whether the board wears the kit's close control. Default true, as DialogContent's showCloseButton. */
  showCloseButton?: boolean;
  /**
   * Width of the board, in design px, where a component's own rule keeps a different one
   * (.gz-gallery__viewer's max-width of 420px, for one). Default: the dialog rule's own.
   */
  width?: number;
  /** How far in front of the camera the board stands, in metres. */
  distance?: number;
  /** Override surface material ("plastic" | "glass"). Inherits data-material / SpatialProvider by default. */
  material?: GoozzSpatialMaterial;
};

/**
 * 3D dialog, the .gz-dialog of the kit with real depth: a framed board centred in the view, 440px wide,
 * as tall as what it holds and no taller than the view (past that the content scrolls), that bounces in over a
 * dimmed scene. Press the trigger, the close control in its corner, Escape, or anywhere outside it: it closes.
 */
function SpatialDialog({
  trigger,
  title,
  description,
  children,
  open: controlledOpen,
  defaultOpen = false,
  onOpenChange,
  showCloseButton = true,
  width,
  distance,
  material,
}: SpatialDialogProps) {
  // What the control is doing, told through the context it is given below.
  const boardTrigger = useSpatialTrigger();
  const { tokens } = useGoozzSpatialTheme(material);
  // When it opens (dialog-state.ts), and what it tells the app.
  const [open, setWanted] = useBoardOpen(boardTrigger, controlledOpen, defaultOpen, onOpenChange);
  // Enter or Space on the trigger's own node opens and closes the board too, as the 2D trigger's click does.
  const opens = React.useMemo(() => ({ onActivate: () => setWanted((state) => reduceSpatialDialog(state, { type: "trigger" })) }), [setWanted]);
  // The board is as wide as the dialog rule makes it, or as wide as a component's own rule keeps it.
  const boardWidth = width ?? LAYER_RULE.dialog.width;
  return (
    <>
      <SpatialTriggerOpensContext.Provider value={opens}>
        <SpatialTriggerContext.Provider value={boardTrigger.context}>{trigger}</SpatialTriggerContext.Provider>
      </SpatialTriggerOpensContext.Provider>
      {/* The board: its look, its place in the middle of the view, its bounce in and its drop out, its scrim
          and its reading are the layer's, from the rule (LAYER_RULE.dialog). */}
      <SpatialLayer
        kind="dialog"
        size={{ width: boardWidth, height: "auto" }}
        open={open}
        onOpenChange={(next) => setWanted({ open: next })}
        label={title}
        distance={distance}
        material={material}
      >
        <SpatialBoardBody title={title} description={description} gap={tokens.space["4"]}>
          {children}
        </SpatialBoardBody>
        {showCloseButton && <SpatialBoardClose finish="dialog" onPress={() => setWanted((state) => reduceSpatialDialog(state, { type: "close" }))} material={material} />}
      </SpatialLayer>
    </>
  );
}

export { SpatialDialog };
`;export{e as default};