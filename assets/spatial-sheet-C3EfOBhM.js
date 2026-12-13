var e=`// The kit's sheet (.gz-sheet in components.css, drawn in 2D by src/components/ui/sheet.tsx on Radix Dialog): a
// framed board that slides in from an edge (gz-slide-r, -l, -t, -b) and slides back out when it closes. The
// board, its place along the edge, how it comes in and goes out, its scrim and how it is read are
// SpatialLayer's, once, from the rule (LAYER_RULE.sheet); this is the rest: when it opens (dialog-state.ts, the
// sheet being Radix's Dialog), the edge it slides from, the room it keeps at the edges of the frame, the
// grabber at the top edge of a bottom sheet, and the title, description and close the dialog board shares.
import * as React from "react";
import type { GoozzSpatialMaterial } from "../material";
import { SpatialTriggerContext, SpatialTriggerOpensContext, useSpatialTrigger } from "../input";
import { SpatialLayer } from "../layer";
import { LAYER_RULE } from "../layer-rule";
import { SpatialSurface, useSpatialFrame } from "../surface";
import { useGoozzSpatialTheme } from "../theme";
import { SHEET_GRABBER, reduceSpatialDialog, sheetMargin, sheetGrabberBox } from "../dialog-state";
import { SpatialBoardBody, SpatialBoardClose, useBoardOpen } from "./spatial-dialog";

/** The edge of the view a sheet slides from, as the 2D one's side prop names it. */
export type SpatialSheetSide = "top" | "right" | "bottom" | "left";

/** The grabber of a bottom sheet (.gz-sheet--bottom::before): 56 by 8 on a 2px outline, centred, pulled 10px up into the padding. */
function SheetGrabber({ material }: { material?: GoozzSpatialMaterial }) {
  const frame = useSpatialFrame();
  const { tokens, colors } = useGoozzSpatialTheme(material);
  if (!frame) return null;
  return (
    <SpatialSurface
      size={[SHEET_GRABBER.width * frame.px, SHEET_GRABBER.height * frame.px]}
      // var(--gz-surface-sunken), on a 2px outline, round at the ends, with no relief of its own.
      tone="sunken"
      finish="plain"
      relief="flat"
      depth={0}
      band={0}
      radius={tokens.radius.full}
      border={SHEET_GRABBER.border}
      wall={colors.outline}
      animate={false}
      hitPadding={0}
      position={frame.place(sheetGrabberBox(frame.width))}
      name="spatial-sheet-grabber"
    />
  );
}

export type SpatialSheetProps = {
  /**
   * The one control that opens and closes the sheet (a SpatialButton, ...): pressing it opens what is closed,
   * as SheetTrigger does. It stands where it would without the sheet. While the sheet is open the modal scrim
   * holds the press, as the 2D one holds the page, so the trigger is not pressed again.
   */
  trigger: React.ReactElement;
  /** The title of the sheet (.gz-dialog__title, which the 2D sheet's content is given too). It names the board for a screen reader. */
  title: string;
  /** The line under the title (.gz-dialog__description). */
  description?: string;
  /** The edge the sheet slides from. The 2D default: "right". */
  side?: SpatialSheetSide;
  /** What stands on the board under the title and the description, in design px of the row the board keeps for it (useSpatialDialogFlow). */
  children?: React.ReactNode;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Whether the board wears the kit's close control. Default true, as SheetContent's showCloseButton. */
  showCloseButton?: boolean;
  /** How far in front of the camera the board stands, in metres. */
  distance?: number;
  /** Override surface material ("plastic" | "glass"). Inherits data-material / SpatialProvider by default. */
  material?: GoozzSpatialMaterial;
};

/**
 * 3D sheet, the .gz-sheet of the kit with real depth: a framed board along an edge of the view — 400px
 * across from a side, the whole width from the top or the bottom edge — that slides in on its springy settle
 * and slides back out when it closes. From the bottom edge it stands flush with it and wears the grabber.
 * Press the trigger, the close control in its corner, Escape, or anywhere outside it: it closes.
 */
function SpatialSheet({
  trigger,
  title,
  description,
  side = "right",
  children,
  open: controlledOpen,
  defaultOpen = false,
  onOpenChange,
  showCloseButton = true,
  distance,
  material,
}: SpatialSheetProps) {
  // What the control is doing, told through the context it is given below.
  const boardTrigger = useSpatialTrigger();
  const { tokens } = useGoozzSpatialTheme(material);
  // When it opens (dialog-state.ts, the sheet being Radix's Dialog), and what it tells the app.
  const [open, setWanted] = useBoardOpen(boardTrigger, controlledOpen, defaultOpen, onOpenChange);
  // Enter or Space on the trigger's own node opens and closes the board too, as the 2D trigger's click does.
  const opens = React.useMemo(() => ({ onActivate: () => setWanted((state) => reduceSpatialDialog(state, { type: "trigger" })) }), [setWanted]);
  return (
    <>
      <SpatialTriggerOpensContext.Provider value={opens}>
        <SpatialTriggerContext.Provider value={boardTrigger.context}>{trigger}</SpatialTriggerContext.Provider>
      </SpatialTriggerOpensContext.Provider>
      {/* The board: its look, its place along the edge, the room it keeps there, its slide in and its slide
          out, its scrim and its reading are the layer's, from the rule (LAYER_RULE.sheet). */}
      <SpatialLayer
        kind="sheet"
        size={{ width: LAYER_RULE.sheet.width, height: "auto" }}
        side={side}
        margin={sheetMargin(side)}
        open={open}
        onOpenChange={(next) => setWanted({ open: next })}
        label={title}
        distance={distance}
        material={material}
      >
        {/* The grabber is the first row of a bottom sheet, above the padding the body begins in. */}
        {side === "bottom" && <SheetGrabber material={material} />}
        <SpatialBoardBody title={title} description={description} gap={tokens.space["4"]}>
          {children}
        </SpatialBoardBody>
        {showCloseButton && <SpatialBoardClose finish="sheet" onPress={() => setWanted((state) => reduceSpatialDialog(state, { type: "close" }))} material={material} />}
      </SpatialLayer>
    </>
  );
}

export { SpatialSheet };
`;export{e as default};