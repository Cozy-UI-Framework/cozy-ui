var e=`// The kit's breadcrumb trail with real depth (.gz-breadcrumb in components.css, drawn in 2D by
// src/components/ui/breadcrumb.tsx): links in --gz-text-muted, the page at the end in the text's own ink,
// the kit's chevron between neighbours, all laid on the gap of 6px the rule keeps and wrapped whole pieces
// to the lines its flex-wrap: wrap wraps. A link is a control on the mirror (a button, as the 2D one is an
// anchor); a hovered link takes the sunken face of the rule in plastic, or the clear fill on a capsule under
// Liquid Glass. The page is the link the 2D one draws role="link" aria-disabled="true" aria-current="page":
// on the mirror a disabled control that announces the page in the trail's order, and nothing activates it.
// The trail is a flat piece: it stands on the face it is laid on and casts no board of its own.
import * as React from "react";
import { SpatialGroupContext, useSpatialControl, useSpatialGroup } from "../input";
import { SpatialGlyph } from "../glyph";
import { BREADCRUMB, breadcrumbLayout, linkHeight, linkWidth, type BreadcrumbPiece } from "../breadcrumb-state";
import { SpatialSurface, SpatialSurfaceFrameContext, useSpatialFrame, useSpatialPlacement, type SpatialBox, type SpatialSurfaceFrame } from "../surface";
import { SpatialText, useSpatialMeasure } from "../text";
import { spatialChoiceState } from "../state";
import { useGoozzSpatialTheme, type GoozzSpatialMaterial } from "../theme";

export type SpatialBreadcrumbProps = {
  /** Stable id for SpatialA11yMirror: automatic when omitted. */
  id?: string;
  /** The accessible name of the trail. Default: "Breadcrumb", as the 2D nav names itself. */
  label?: string;
  /** The trail behind the current page, root first: each is a link of the trail. */
  crumbs?: { label: string; onPress?: () => void }[];
  /** The page the user is on: the last crumb, which no press leaves. */
  page: string;
  /** Override surface material ("plastic" | "glass"). Inherits data-material / SpatialProvider by default. */
  material?: GoozzSpatialMaterial;
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
  /**
   * Where the trail stands in the frame around it (useSpatialFrame: a board, a window that scrolls), in
   * design px: the trail is centred on the box and wraps whole pieces to \`box.width\`, as flex-wrap: wrap
   * wraps to the container. \`position\` is then not read.
   */
  box?: SpatialBox;
  /** How far the trail stands off the face it is on, in design px, when \`box\` places it. */
  lift?: number;
};

/** One link of the trail, as .gz-breadcrumb__link draws it: a label at small size in --gz-text-muted on
 * nothing at all; hovered, the sunken face of the rule — or the clear fill on a capsule under Liquid Glass —
 * and the label in the text's own ink. */
function BreadcrumbLink({
  id,
  label,
  onPress,
  box,
  material,
}: {
  id: string;
  label: string;
  onPress?: () => void;
  box?: SpatialBox;
  material?: GoozzSpatialMaterial;
}) {
  const { px, tokens, colors } = useGoozzSpatialTheme(material);
  const frame = useSpatialFrame();
  const { state, pointerHandlers } = useSpatialControl({ id, label, onPress });
  if (!frame || !box) return null;
  const visual = spatialChoiceState(state, { disabled: false, hover: true });
  const hovered = visual !== "rest";
  const glass = colors.isGlass;
  return (
    <group position={frame.place(box)}>
      {/* At rest the link is its label alone (.gz-breadcrumb__link: background: none); hovered, the face the
          rule gives it: --gz-surface-sunken in plastic, --gz-glass-fill on a capsule under glass. The face
          keeps its rest state: the rule brightens and sinks nothing here, it paints and unpaints the face. */}
      <SpatialSurface
        size={[box.width * px(1), box.height * px(1)]}
        tone="sunken"
        state="rest"
        material={material}
        relief="flat"
        finish={hovered ? "plain" : "none"}
        border={0}
        band={0}
        depth={0}
        animate={false}
        radius={glass ? tokens.radius.full : BREADCRUMB.radius}
        veil={glass && hovered ? "fill" : undefined}
        sheen={false}
        handlers={pointerHandlers}
        hitPadding={0}
      >
        <SpatialText variant="small" tone={hovered ? "auto" : "muted"} box={{ x: BREADCRUMB.linkPadX, y: box.height / 2 }}>
          {label}
        </SpatialText>
      </SpatialSurface>
    </group>
  );
}

/** The page at the end of the trail, as .gz-breadcrumb__page draws it: the label in the text's own ink, on
 * nothing at all, and on the mirror a disabled control that announces it as the page the user is on — the 2D
 * span's aria-disabled="true" aria-current="page". Nothing activates it, as nothing activates the page the user
 * is on. */
function BreadcrumbPage({ id, label, box }: { id: string; label: string; box?: SpatialBox }) {
  const frame = useSpatialFrame();
  // The mirror reads the page in the trail's order, as the page the user is on, and nothing can activate it.
  useSpatialControl({ id, label, disabled: true, current: true });
  if (!frame || !box) return null;
  // The label is placed by the trail's own frame, once: a group at the page's box round it set it a second
  // time as far along the trail (PLAYBOOK section 3).
  return <SpatialText variant="small" box={box}>{label}</SpatialText>;
}

/**
 * 3D breadcrumb, the .gz-breadcrumb of the kit with real depth: the trail of links behind the page,
 * the kit's chevron between neighbours, wrapped whole pieces when its room is narrow.
 */
function SpatialBreadcrumb({
  id,
  label = "Breadcrumb",
  crumbs = [],
  page,
  material,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
  box,
  lift = 0,
}: SpatialBreadcrumbProps) {
  const trailId = id ?? \`spatial-breadcrumb-\${React.useId()}\`;
  const { px } = useGoozzSpatialTheme(material);
  const measure = useSpatialMeasure();
  // The trail reads as one set under its name (the 2D nav's aria-label).
  const group = useSpatialGroup(trailId, label, "navigation");

  // The boxes: links at their label plus the rule's padding, the separators 14px square, laid out as
  // flex-wrap: wrap lays them, wrapped whole pieces when a box narrows the trail.
  const sizes = crumbs.map((crumb) => {
    const text = measure(crumb.label, "small");
    return { width: linkWidth(text.width), height: linkHeight(text.height) };
  });
  const pageText = measure(page, "small");
  const laid = breadcrumbLayout(sizes, { width: pageText.width, height: pageText.height }, box ? box.width : null);

  // On a board the trail is centred on its box; on its own it stands at its position, its top-left corner
  // on it, with \`box.width\` still the room it wraps into. Either way the pieces place themselves in design
  // px from that corner, through the frame below.
  const around = useSpatialFrame();
  const placed = useSpatialPlacement(box, lift, position, px(1));
  const at = around ? placed.at : position;
  const frame = React.useMemo<SpatialSurfaceFrame>(
    () => ({
      width: laid.width,
      height: laid.height,
      px: px(1),
      place: (piece, liftPx = 0) => [
        (piece.x + piece.width / 2 - laid.width / 2) * px(1),
        -(piece.y + piece.height / 2 - laid.height / 2) * px(1),
        px(1) * liftPx,
      ],
    }),
    [laid.width, laid.height, px],
  );

  return (
    <group position={at} rotation={rotation} scale={scale} name={trailId} userData={{ spatialLabel: label }}>
      <SpatialSurfaceFrameContext.Provider value={frame}>
        {/* The group stands round the pieces on the mirror: each is read inside it, without saying so. */}
        <SpatialGroupContext.Provider value={group}>
          {laid.pieces.map((piece: BreadcrumbPiece, at) => {
            if (piece.kind === "sep") {
              // .gz-breadcrumb__sep: the kit's chevron, role="presentation" aria-hidden in the 2D one.
              return <SpatialGlyph key={\`sep-\${at}\`} glyph="chevron" size={BREADCRUMB.sep} tone="muted" at={{ x: piece.box.x + piece.box.width / 2, y: piece.box.y + piece.box.height / 2 }} material={material} />;
            }
            if (piece.kind === "page") {
              return <BreadcrumbPage key="page" id={\`\${trailId}-page\`} label={page} box={piece.box} />;
            }
            const crumb = crumbs[piece.index];
            return <BreadcrumbLink key={\`link-\${piece.index}\`} id={\`\${trailId}-link-\${piece.index}\`} label={crumb.label} onPress={crumb.onPress} box={piece.box} material={material} />;
          })}
        </SpatialGroupContext.Provider>
      </SpatialSurfaceFrameContext.Provider>
    </group>
  );
}

export { SpatialBreadcrumb };
`;export{e as default};