# Spatial Pagination

3D pagination, the .gz-pagination of the kit with real depth: page links that are SpatialButton pieces — the 44px square of .gz-button--icon .gz-button--sm, outline until it is the page the user is on and then the primary face — on the --gz-space-2 gap of the list, with a step to the page before and after and the kit's dots where hidden pages stand. It shows the window of pages the 2D pager's own demo shows: the page and its neighbours, held to the count.

Docs: https://framework.solo.engineer/goozz-ui/docs/components/spatial-pagination/

Install: `npx shadcn@latest add goozz-ui/goozz-ui/spatial-pagination`

### Usage

```tsx
import { Canvas } from "@react-three/fiber"
import { SpatialPagination, SpatialProvider } from "@0xtrou/goozz-ui/spatial"

<SpatialProvider>
  <Canvas camera={{ position: [0, 0.4, 1.7], fov: 38 }}>
    <SpatialPagination page={page} pageCount={10} onPageChange={setPage} position={[0, 0.3, 0]} />
  </Canvas>
</SpatialProvider>
```

### Props

| Prop | Type | Default | Description |
|---|---|---|---|
| page | `number` | `required` | The page the user is on, from 1. It takes the primary face of the button; the rest are outline. |
| pageCount | `number` | `required` | How many pages there are. The row shows the window [page - 1, page, page + 1] held to the count, with the dots where hidden pages stand. |
| onPageChange | `(page: number) => void` | – | Called with the page the user went to, by a page link or a step. |
| label | `string` | `"Pagination"` | The accessible name of the pager, as the 2D nav names itself. |
| material | `"plastic" \| "glass"` | `inherits data-material` | Tactile plastic, or Liquid Glass: every piece a capsule that brightens on hover and swells when held. |
| position / rotation / scale | `[number, number, number] / number` | `[0, 0, 0] / 1` | 3D transform in scene units (meters). |
| box | `SpatialBox` | – | Where the pager stands in the frame around it (useSpatialFrame), in design px: centred on the box. `position` is then not read. |
| lift | `number` | `0` | How far the pager stands off the face it is on, in design px, when `box` places it. |

Built from the same numbers as the 2D `.gz-pagination` and the button it is built on: 44px squares (--gz-size-touch, .gz-button--icon .gz-button--sm), 36px for the dots, the row on the --gz-space-2 gap, the steps' chevron at 1.15em of their small label.

The steps (Previous, Next) are buttons with their chevron and their word — the step back with its chevron before the word, the step forward with it after, as the 2D anchor lays them out from sm up — built on SpatialButton, with the button's own states: hovered it rises, held it sinks into its wall, at either end of the run it is disabled and dims.

The pager shows the window of pages the 2D pager's own demo shows; the 2D component itself is piecewise (PaginationLink, PaginationPrevious, …), and the 3D one takes the whole row.

On the mirror the page the user is on is marked as the 2D link is, with `aria-current="page"`.

Not carried yet: the 2D demo hides the steps' labels under 640px, where the 3D one keeps them.

### Example

```tsx
import * as React from "react";
import { SpatialPagination } from "@/spatial";
import { GoozzConsole, SpatialDemoFrame } from "@/docs/spatial/demo-stage";

/** The pager of the demo, inside the scene: ten pages, as the 2D demo's run is. */
function Pager({ onGo }: { onGo: (page: number) => void }) {
  const [page, setPage] = React.useState(2);
  const go = (to: number) => {
    const held = Math.min(10, Math.max(1, to));
    setPage(held);
    onGo(held);
  };
  return <SpatialPagination page={page} pageCount={10} onPageChange={go} position={[0, 0.52, 0.02]} />;
}

export default function SpatialPaginationDemo() {
  const [page, setPage] = React.useState(2);
  return (
    <SpatialDemoFrame
      status={`Page ${page} of 10 · Press a page or the steps; the dots stand where pages hide.`}
      camera={{ position: [0.02, 0.5, 1.72], fov: 38 }}
      target={[0, 0.42, 0]}
      orbit={{ minDistance: 0.6, maxDistance: 4.8 }}
    >
      <GoozzConsole />
      <Pager onGo={setPage} />
    </SpatialDemoFrame>
  );
}
```

### Source (spatial/components/spatial-pagination.tsx)

```tsx
// The kit's pager with real depth (.gz-pagination in components.css, drawn in 2D by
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
  /** Where the pager stands in the frame around it (useSpatialFrame), in design px: centred on the box. `position` is then not read. */
  box?: SpatialBox;
  /** How far the pager stands off the face it is on, in design px, when `box` places it. */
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
  const pagerId = id ?? `spatial-pagination-${React.useId()}`;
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
                  id={`${pagerId}-previous`}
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
                  id={`${pagerId}-next`}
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
              return <PagerEllipsis key={`ellipsis-${index}`} box={boxOf} material={material} />;
            }
            return (
              <SpatialButton
                key={`page-${piece.page}`}
                id={`${pagerId}-page-${piece.page}`}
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
```

npm: `import { SpatialPagination } from "@0xtrou/goozz-ui/spatial"` (after `npm install @0xtrou/goozz-ui three @react-three/fiber @react-three/xr`, `import "@0xtrou/goozz-ui/fonts.css"` and `import "@0xtrou/goozz-ui/styles.css"`, or `"@0xtrou/goozz-ui/goozz.css"` on Tailwind CSS v4).
