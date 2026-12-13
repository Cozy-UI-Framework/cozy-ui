var e=`// The kit's pager with real depth (.gz-pagination in components.css, drawn in 2D by
// src/components/ui/pagination.tsx on the kit's button): a row of page links that are SpatialButton pieces —
// the square .gz-button--icon .gz-button--sm of the 2D one, outline until it is the page the user is on and
// then the primary face — the kit's chevron and dots between them, and a step to the page before and after.
// The row is laid out on the --gz-space-2 gap of .gz-pagination__list, from the window of pages the state
// module shows. A step is a button with a glyph, built the way .gz-calendar__nav is (SpatialButton's face
// carries a label alone), with the states of the button it is; the dots of an ellipsis are aria-hidden, as
// the 2D one is. The pager is a flat piece: it stands on the face it is laid on and casts no board of its own.
import * as React from "react";
import { SpatialButton } from "./spatial-button";
import { SpatialGroupContext, useSpatialControl, useSpatialGroup } from "../input";
import { SpatialGlyph } from "../glyph";
import { layoutRow } from "../layout";
import type { SpatialSurfaceState } from "../material";
import { PAGINATION, pageLinkSize, paginationPages, stepSize } from "../pagination-state";
import { SpatialSurface, SpatialSurfaceFrameContext, useSpatialFrame, useSpatialPlacement, type SpatialBox, type SpatialSurfaceFrame } from "../surface";
import { SpatialText, useSpatialMeasure } from "../text";
import { useGoozzSpatialTheme, type GoozzSpatialMaterial } from "../theme";

export type SpatialPaginationProps = {
  /** Stable id for SpatialA11yMirror: automatic when omitted. */
  id?: string;
  /** The accessible name of the pager. Default: "Pagination", as the 2D nav names itself. */
  label?: string;
  /** The page the user is on, from 1. */
  page: number;
  /** How many pages there are. */
  pageCount: number;
  /** Called with the page the user went to. */
  onPageChange?: (page: number) => void;
  /** Override surface material ("plastic" | "glass"). Inherits data-material / SpatialProvider by default. */
  material?: GoozzSpatialMaterial;
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
  /** Where the pager stands in the frame around it (useSpatialFrame), in design px: centred on the box. \`position\` is then not read. */
  box?: SpatialBox;
  /** How far the pager stands off the face it is on, in design px, when \`box\` places it. */
  lift?: number;
};

/** One step of the pager (Previous, Next), as PaginationPrevious draws it: a --gz-button--outline
 * .gz-button--icon .gz-button--sm as wide as its chevron and its label, the chevron turned about its centre
 * to point back on the step to the page before. It is a button with a glyph, built the way the kit's
 * .gz-calendar__nav is: the face and the states of a button, and the glyph on it. */
function PagerStep({
  id,
  label,
  text,
  back,
  disabled,
  box,
  material,
  onPress,
}: {
  id: string;
  /** The step's name for the mirror: the 2D anchor's aria-label. */
  label: string;
  /** What its face shows: the 2D anchor's own word. */
  text: string;
  back: boolean;
  disabled: boolean;
  box?: SpatialBox;
  material?: GoozzSpatialMaterial;
  onPress?: () => void;
}) {
  const { px, tokens, colors } = useGoozzSpatialTheme(material);
  const frame = useSpatialFrame();
  const { state, pointerHandlers } = useSpatialControl({ id, label, disabled, onPress });
  if (!frame || !box) return null;
  const surfaceState: SpatialSurfaceState = disabled
    ? "disabled"
    : state.phase === "pressed"
      ? "pressed"
      : state.phase === "hovered"
        ? "hover"
        : "rest";
  const glass = colors.isGlass;
  return (
    <group position={frame.place(box)}>
      <SpatialSurface
        size={[box.width * px(1), box.height * px(1)]}
        tone="surface"
        state={surfaceState}
        material={material}
        // .gz-button: the satin dome, pressed into its wall (.gz-button:active); under Liquid Glass a
        // capsule that swells.
        finish="button"
        radius={glass ? tokens.radius.full : tokens.radius.sm}
        animate={!disabled}
        focus={state.focused && !disabled}
        handlers={pointerHandlers}
        hitPadding={tokens.space["2"]}
      >
        {/* .gz-button svg: 1.15em, the label at font-size-sm beside it on the --gz-space-1 gap, both centred;
            the chevron of the step back is turned about its centre, as the 2D one is rotated 180deg. */}
        <StepFace label={text} back={back} material={material} />
      </SpatialSurface>
    </group>
  );
}

/** The content of a step's face, as the 2D anchor lays it out: the chevron, the gap, then the label. */
function StepFace({ label, back, material }: { label: string; back: boolean; material?: GoozzSpatialMaterial }) {
  const frame = useSpatialFrame();
  const { tokens } = useGoozzSpatialTheme(material);
  const measure = useSpatialMeasure();
  if (!frame) return null;
  const glyph = PAGINATION.glyphEm * tokens.font.sizeSm;
  const gap = tokens.space["1"];
  const text = measure(label, "small");
  const width = glyph + gap + text.width;
  // The step back: its chevron, then its word. The step forward, as the 2D anchor lays it: its word, then its chevron.
  const left = frame.width / 2 - width / 2;
  const glyphAt = back ? left + glyph / 2 : left + width - glyph / 2;
  const textX = back ? left + glyph + gap : left;
  return (
    <>
      <SpatialGlyph glyph="chevron" size={glyph} rotation={back ? 180 : 0} at={{ x: glyphAt, y: frame.height / 2 }} material={material} />
      {/* With x and y only, the label stands on the chevron's line: its left edge at textX, its vertical centre at the face's middle
          (a width and a height would centre the text inside that box, and the label would hang half a line low). */}
      <SpatialText variant="small" box={{ x: textX, y: frame.height / 2 }} material={material}>
        {label}
      </SpatialText>
    </>
  );
}

/** The dots of an ellipsis (.gz-pagination__ellipsis): the kit's dots glyph centred in its 36px square,
 * aria-hidden in the 2D one, so it takes no place on the mirror. */
function PagerEllipsis({ box, material }: { box: SpatialBox; material?: GoozzSpatialMaterial }) {
  const { tokens } = useGoozzSpatialTheme(material);
  return <SpatialGlyph glyph="dots" size={PAGINATION.glyphEm * tokens.font.sizeSm} tone="muted" at={{ x: box.x + box.width / 2, y: box.y + box.height / 2 }} material={material} />;
}

/**
 * 3D pagination, the .gz-pagination of the kit with real depth: the pages around the one the user is
 * on, a step to the page before and after, the kit's chevron and dots between them.
 */
function SpatialPagination({
  id,
  label = "Pagination",
  page,
  pageCount,
  onPageChange,
  material,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
  box,
  lift = 0,
}: SpatialPaginationProps) {
  const pagerId = id ?? \`spatial-pagination-\${React.useId()}\`;
  const { px, tokens } = useGoozzSpatialTheme(material);
  const measure = useSpatialMeasure();
  // The pager reads as one set under its name (the 2D nav's aria-label).
  const group = useSpatialGroup(pagerId, label, "navigation");
  const windowOf = paginationPages(page, pageCount);

  // The row, laid out on the --gz-space-2 gap of .gz-pagination__list: the step back, the ellipses and the
  // pages the window shows, the step forward.
  const link = pageLinkSize(tokens);
  const previousText = measure(PAGINATION.previousText, "small");
  const nextText = measure(PAGINATION.nextText, "small");
  const step = stepSize(Math.max(previousText.width, nextText.width), tokens);
  type Piece = { kind: "previous" | "page" | "ellipsis" | "next"; page?: number; width: number; height: number };
  const pieces: Piece[] = [{ kind: "previous", width: step.width, height: step.height }];
  if (windowOf.leading) pieces.push({ kind: "ellipsis", width: PAGINATION.ellipsis, height: PAGINATION.ellipsis });
  for (const at of windowOf.pages) pieces.push({ kind: "page", page: at, width: link.width, height: link.height });
  if (windowOf.trailing) pieces.push({ kind: "ellipsis", width: PAGINATION.ellipsis, height: PAGINATION.ellipsis });
  pieces.push({ kind: "next", width: step.width, height: step.height });

  const boxes = layoutRow({ width: 1, height: 1 }, pieces, { gap: tokens.space["2"], align: "start" });
  const rowWidth = boxes.length ? boxes[boxes.length - 1].x + boxes[boxes.length - 1].width : 0;
  const rowHeight = Math.max(0, ...pieces.map((piece) => piece.height));

  // On a board the pager is centred on its box; on its own it stands at its position. The pieces place
  // themselves in design px from its top-left corner, through the frame below.
  const around = useSpatialFrame();
  const placed = useSpatialPlacement(box, lift, position, px(1));
  const at = around ? placed.at : position;
  const frame = React.useMemo<SpatialSurfaceFrame>(
    () => ({
      width: rowWidth,
      height: rowHeight,
      px: px(1),
      place: (piece, liftPx = 0) => [
        (piece.x + piece.width / 2 - rowWidth / 2) * px(1),
        -(piece.y + piece.height / 2 - rowHeight / 2) * px(1),
        px(1) * liftPx,
      ],
    }),
    [rowWidth, rowHeight, px],
  );

  return (
    <group position={at} rotation={rotation} scale={scale} name={pagerId} userData={{ spatialLabel: label }}>
      <SpatialSurfaceFrameContext.Provider value={frame}>
        {/* The group stands round the pieces on the mirror: each is read inside it, without saying so. */}
        <SpatialGroupContext.Provider value={group}>
          {pieces.map((piece, index) => {
            const boxOf = boxes[index];
            if (piece.kind === "previous") {
              return (
                <PagerStep
                  key="previous"
                  id={\`\${pagerId}-previous\`}
                  label={PAGINATION.previousLabel}
                  text={PAGINATION.previousText}
                  back
                  disabled={!windowOf.previous}
                  box={boxOf}
                  material={material}
                  onPress={onPageChange ? () => onPageChange(page - 1) : undefined}
                />
              );
            }
            if (piece.kind === "next") {
              return (
                <PagerStep
                  key="next"
                  id={\`\${pagerId}-next\`}
                  label={PAGINATION.nextLabel}
                  text={PAGINATION.nextText}
                  back={false}
                  disabled={!windowOf.next}
                  box={boxOf}
                  material={material}
                  onPress={onPageChange ? () => onPageChange(page + 1) : undefined}
                />
              );
            }
            if (piece.kind === "ellipsis") {
              return <PagerEllipsis key={\`ellipsis-\${index}\`} box={boxOf} material={material} />;
            }
            return (
              <SpatialButton
                key={\`page-\${piece.page}\`}
                id={\`\${pagerId}-page-\${piece.page}\`}
                label={String(piece.page)}
                variant={piece.page === page ? "primary" : "outline"}
                current={piece.page === page}
                box={boxOf}
                material={material}
                onPress={onPageChange ? () => onPageChange(piece.page as number) : undefined}
              />
            );
          })}
        </SpatialGroupContext.Provider>
      </SpatialSurfaceFrameContext.Provider>
    </group>
  );
}

export { SpatialPagination };
`;export{e as default};