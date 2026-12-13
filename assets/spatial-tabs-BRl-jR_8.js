var e=`// The kit's tabs with real depth (.gz-tabs__* in components.css, drawn in 2D by src/components/ui/tabs.tsx on
// Radix): a sunken tray whose one raised-looking indicator slides under the active trigger on the rule's own
// --gz-motion-slow ease-bounce, the triggers rising onto it when they take their turn, and the panel coming in
// with the rule's gz-rise. The tray is the tray of the toggle group (the same sunken well, and under Liquid
// Glass the same strip of tinted glass on a capsule); the indicator is a flat piece, as the 2D span is: the
// satin dome of the rule, its lip, and the drop and light of its box-shadow on planes behind it (SpatialCast),
// flat enough that every label reads over it while it slides, as the 2D one passes under the row. The list is
// a window that scrolls along its row (SpatialScroller) and hides its scrollbar — the one place the rule does.
// Each trigger is a control of the mirror with the tab role, read as one tablist under the list's name.
import * as React from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { cssOuterShadows } from "../css";
import { SpatialCast } from "../cast";
import { SpatialGlyph, type SpatialGlyphProps } from "../glyph";
import { GLASS_INSET } from "../paint";
import { colorWithAlpha } from "../material";
import { DISABLED, useSpatialValue } from "../state";
import { SpatialScroller } from "../scroller";
import { SpatialSurface, SpatialSurfaceFrameContext, useSpatialFrame, type SpatialSurfaceFrame } from "../surface";
import { SpatialPoseGroup } from "../pose-group";
import { SpatialText, useSpatialMeasure } from "../text";
import { TABS, TABS_ANIMATION, TABS_PAINT, indicatorBoxOf, traySize, triggerSize, type TabsBox } from "../tabs-state";
import { useGoozzSpatialTheme, type GoozzSpatialMaterial } from "../theme";
import { useKitAnimation, useSpatialPose, useSpatialTween } from "../use-motion";
import { useSpatialControl, useSpatialGroup } from "../input";

export type SpatialTabsProps = {
  /** Stable id for SpatialA11yMirror: automatic when omitted. */
  id?: string;
  /** The accessible name of the tab list. */
  label: string;
  /** The tab that is active; leave it out and the tabs keep their own (the first one, as Radix's are). */
  value?: string;
  defaultValue?: string;
  /** Called with the value of the tab that became active. */
  onValueChange?: (value: string) => void;
  /** Override surface material ("plastic" | "glass"). Inherits data-material / SpatialProvider by default. */
  material?: GoozzSpatialMaterial;
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
  /** SpatialTabsTrigger and SpatialTabsContent elements. */
  children: React.ReactNode;
};

export type SpatialTabsTriggerProps = {
  /** What the tab is worth to the tabs. */
  value: string;
  /** Text of the trigger. */
  label: string;
  /** A glyph of the kit before the label, at the 26px the rule gives a trigger's svg. */
  glyph?: SpatialGlyphProps["glyph"];
  disabled?: boolean;
  /** Where the trigger stands in the list's window. The tabs set it. */
  box?: TabsBox;
  material?: GoozzSpatialMaterial;
};

export type SpatialTabsContentProps = {
  /** The tab whose panel this is. */
  value: string;
  /** The panel's pieces, placed in design px from the panel's top-left corner: the tray's width wide,
   * --gz-space-4 below the tray, as .gz-tabs__content pads it. */
  children?: React.ReactNode;
};

/** What the tabs tell their triggers: which one is active, and what to do when it is chosen. */
type TabsGroup = {
  id: string;
  active: string;
  activate: (value: string) => void;
  material: GoozzSpatialMaterial | undefined;
};
const TabsContext = React.createContext<TabsGroup | null>(null);

/**
 * One trigger of the list (.gz-tabs__trigger): a label at small size in --gz-text-muted — the text's own ink
 * while the pointer is over it or it is the active one — on nothing at all, the kit's glyph beside it where
 * the tab carries one; active, it rises the 3px of its rule onto the indicator that slides beneath it. The
 * tabs mount it where it stands in the list's window.
 */
function SpatialTabsTrigger({ value, label, glyph, disabled = false, box, material }: SpatialTabsTriggerProps) {
  const tabs = React.useContext(TabsContext);
  const { tokens, px } = useGoozzSpatialTheme(tabs?.material ?? material);
  const frame = useSpatialFrame();
  const active = tabs?.active === value;
  const { state, pointerHandlers } = useSpatialControl({
    id: \`spatial-tab-\${React.useId()}\`,
    label,
    role: "tab",
    checked: active,
    group: tabs?.id,
    disabled,
    onPress: () => tabs?.activate(value),
  });
  // The trigger rises on --gz-motion-base with ease-bounce (the rule's transition on translate).
  const risen = React.useRef<THREE.Group>(null);
  const rise = useSpatialTween(active && !disabled ? px(TABS.activeRise) : 0, tokens.motion.base, tokens.motion.easeBounce);
  useFrame(() => {
    if (risen.current) risen.current.position.z = rise.current;
  });

  if (!frame || !box) return null;
  const lit = active || state.phase === "hovered" || state.phase === "pressed";
  const padX = tokens.space["4"];
  return (
    <group position={frame.place(box)}>
      <group ref={risen}>
        {/* The trigger paints nothing of its own (background: transparent): the label is all of it, and the
            hit volume takes the pointer. The rule dims a disabled one to 0.5 (.gz-tabs__trigger:disabled). */}
        <SpatialSurface
          size={[box.width * px(1), box.height * px(1)]}
          material={tabs?.material ?? material}
          relief="flat"
          finish="none"
          border={0}
          band={0}
          depth={0}
          animate={false}
          opacity={disabled ? DISABLED.toggle : undefined}
          handlers={pointerHandlers}
          hitPadding={0}
        >
          {glyph && <SpatialGlyph glyph={glyph} size={TABS.glyph} tone={lit ? "auto" : "muted"} at={{ x: padX + TABS.glyph / 2, y: box.height / 2 }} material={tabs?.material ?? material} />}
          <SpatialText variant="small" tone={lit ? "auto" : "muted"} box={{ x: padX + (glyph ? TABS.glyph + tokens.space["2"] : 0), y: box.height / 2 }} material={tabs?.material ?? material}>
            {label}
          </SpatialText>
        </SpatialSurface>
      </group>
    </group>
  );
}

/** The one indicator of the list (.gz-tabs__indicator), a flat piece: the satin dome of the rule inside its
 * thin border, the lip inside its lower edge, and the drop and the light of its box-shadow on planes behind
 * it. It stands 3px above its trigger's top and slides between them on --gz-motion-slow with ease-bounce,
 * flat enough that every label reads over it while it passes, as the 2D one passes under the row. */
function TabsIndicator({ box, material }: { box: TabsBox; material?: GoozzSpatialMaterial }) {
  const { tokens, px, colors, read } = useGoozzSpatialTheme(material);
  const glass = colors.isGlass;
  // The frame of the list's window, whose content the indicator stands in: its box is placed by it, once.
  const frame = useSpatialFrame();
  const ref = React.useRef<THREE.Group>(null);
  const centre = box.x + box.width / 2;
  // The slide, on the tokens the rule's transition names: the centre glides, and the width with it — the
  // group scales about its centre while the surface under it is rebuilt at the new trigger's width.
  const xSlide = useSpatialTween(centre, tokens.motion.slow, tokens.motion.easeBounce);
  const wSlide = useSpatialTween(box.width, tokens.motion.slow, tokens.motion.easeBounce);
  const live = React.useRef({ centre, width: box.width, at: frame?.place(box) ?? [0, 0, 0] });
  live.current = { centre, width: box.width, at: frame?.place(box) ?? [0, 0, 0] };
  useFrame(() => {
    const group = ref.current;
    if (!group) return;
    // Where its trigger's box stands, slid from the trigger it leaves to the one it takes.
    group.position.set(live.current.at[0] + (xSlide.current - live.current.centre) * px(1), live.current.at[1], live.current.at[2]);
    group.scale.x = live.current.width > 0 ? wSlide.current / live.current.width : 1;
  });

  // The words of the rule, read whole by the kit's own reader, for the planes behind the piece: the drop on
  // the tray, and the light it throws over what it slides across.
  const drop = React.useMemo(() => {
    const shadows = cssOuterShadows(\`\${TABS_PAINT.indicatorDrop}, \${TABS_PAINT.indicatorContact}\`, read) ?? [];
    return shadows
      .map((shadow) => \`\${shadow.x}px \${shadow.y}px \${shadow.blur}px \${shadow.spread}px \${colorWithAlpha(shadow.color, shadow.alpha)}\`)
      .join(", ");
  }, [read]);

  if (!box.width || !box.height) return null;
  return (
    <group ref={ref} position={[0, 0, 0]}>
      {drop && !glass && <SpatialCast size={[box.width * px(1), box.height * px(1)]} radius={tokens.radius.md} shadow={drop} />}
      <SpatialSurface
        size={[box.width * px(1), box.height * px(1)]}
        tone="surface"
        material={material}
        // The rule's own face in plastic: the dome and the rim inside a thin border, the lip of its inset
        // shadow at the lower edge, standing flat on the tray. Under Liquid Glass a clear drop on a capsule,
        // with the sheen and the rim of the kit (glass.css, .gz-tabs__indicator).
        relief="flat"
        finish={glass ? "plain" : "plastic"}
        border={glass ? 0 : tokens.border.thin}
        band={0}
        depth={0}
        animate={false}
        radius={glass ? tokens.radius.full : tokens.radius.md}
        lip={glass ? 0 : TABS.indicatorLip}
        lipAlpha={TABS.indicatorLipAlpha}
        veil={glass ? "hover" : undefined}
      />
    </group>
  );
}

/** The active panel, carried through the rule's gz-rise each time its tab becomes the active one. */
function PanelRise({ take, children }: { take: string; children: React.ReactNode }) {
  const pose = useSpatialPose(useKitAnimation(TABS_ANIMATION.content), take, true);
  return <SpatialPoseGroup pose={pose}>{children}</SpatialPoseGroup>;
}

/**
 * 3D tabs, the .gz-tabs of the kit with real depth: a sunken tray of triggers, the one indicator of the
 * rule sliding beneath the active one, and the panel of each tab rising in as it takes its turn. Press a
 * trigger with the pointer, a touch or a controller ray; on the keyboard the list is one tab stop whose arrow
 * keys move inside it.
 */
function SpatialTabs({ id, label, value, defaultValue, onValueChange, material, position = [0, 0, 0], rotation = [0, 0, 0], scale = 1, children }: SpatialTabsProps) {
  const tabsId = id ?? \`spatial-tabs-\${React.useId()}\`;
  const { tokens, px, colors } = useGoozzSpatialTheme(material);
  const measure = useSpatialMeasure();

  // The triggers and the panels of the tabs, among the children, as the toggle group reads its segments.
  const { triggers, contents } = React.useMemo(() => {
    const out: { triggers: React.ReactElement<SpatialTabsTriggerProps>[]; contents: React.ReactElement<SpatialTabsContentProps>[] } = { triggers: [], contents: [] };
    React.Children.forEach(children, (child) => {
      if (!React.isValidElement(child)) return;
      if (child.type === SpatialTabsTrigger) out.triggers.push(child as React.ReactElement<SpatialTabsTriggerProps>);
      if (child.type === SpatialTabsContent) out.contents.push(child as React.ReactElement<SpatialTabsContentProps>);
    });
    return out;
  }, [children]);

  const [active, setActive] = useSpatialValue(value, defaultValue ?? triggers[0]?.props.value ?? "", (next) => onValueChange?.(next));
  const group = React.useMemo<TabsGroup>(
    () => ({ id: tabsId, active, activate: (next) => setActive(next), material }),
    [tabsId, active, setActive, material],
  );
  useSpatialGroup(tabsId, label, "tablist");

  // The tray: its triggers laid side by side from the rule's padding, as wide as their labels and glyphs.
  const glass = colors.isGlass;
  const border = glass ? 0 : tokens.border.thick;
  const boxes: TabsBox[] = [];
  let cursor = 0;
  const widths = triggers.map((trigger) => triggerSize(measure(trigger.props.label, "small").width, tokens, trigger.props.glyph !== undefined).width);
  for (const width of widths) {
    boxes.push({ x: cursor, y: 0, width, height: tokens.size.touch });
    cursor += width + tokens.space["1"];
  }
  const tray = traySize(widths, tokens, border);
  const at = triggers.findIndex((trigger) => trigger.props.value === active);
  const indicator = at >= 0 ? indicatorBoxOf(boxes[at]) : null;

  // The whole tabs: the tray, then the panel --gz-space-4 below it (.gz-tabs__content). The pieces of the
  // panel place themselves in design px from its top-left corner, through the frame below.
  const frame = React.useMemo<SpatialSurfaceFrame>(
    () => ({
      width: tray.width,
      height: tray.height,
      px: px(1),
      place: (piece, liftPx = 0) => [
        (piece.x + piece.width / 2 - tray.width / 2) * px(1),
        -(piece.y + piece.height / 2 - tray.height / 2) * px(1),
        px(1) * liftPx,
      ],
    }),
    [tray.width, tray.height, px],
  );
  // The frame of the panel, inside the group put at the panel's top-left corner: its pieces are given from that
  // corner and land relative to it, as the content of a layer is placed.
  const panelFrame = React.useMemo<SpatialSurfaceFrame>(
    () => ({
      width: 0,
      height: 0,
      px: px(1),
      place: (piece, liftPx = 0) => [(piece.x + piece.width / 2) * px(1), -(piece.y + piece.height / 2) * px(1), px(1) * liftPx],
    }),
    [px],
  );

  const activePanel = contents.find((panel) => panel.props.value === active);
  return (
    <TabsContext.Provider value={group}>
      <group position={position} rotation={rotation} scale={scale} name={tabsId} userData={{ spatialLabel: label }}>
        <SpatialSurfaceFrameContext.Provider value={frame}>
          <SpatialSurface
            position={frame.place({ x: 0, y: 0, width: tray.width, height: tray.height })}
            size={[tray.width * px(1), tray.height * px(1)]}
            tone="sunken"
            material={material}
            relief={glass ? "flat" : "sunken"}
            finish={glass ? "button" : "plain"}
            glassShade={GLASS_INSET.tray}
            radius={glass ? tokens.radius.full : tokens.radius.lg}
            animate={false}
            name={tabsId}
          >
            {/* .gz-tabs__list: the row scrolls along its window and hides its scrollbar — the one place the
                rule does (scrollbar-width: none). The padding is the rule's own. */}
            <SpatialScroller
              box={{ x: border, y: border, width: tray.width - 2 * border, height: tray.height - 2 * border }}
              axis="x"
              scrollbar="none"
              padding={{ top: TABS.padTop, right: TABS.padX, bottom: TABS.padBottom, left: TABS.padX }}
            >
              {indicator && <TabsIndicator box={indicator} material={material} />}
              {triggers.map((trigger, index) => React.cloneElement(trigger, { key: trigger.key ?? index, box: boxes[index] }))}
            </SpatialScroller>
          </SpatialSurface>
          {activePanel && (
            // .gz-tabs__content[data-state="active"]: the panel comes in on gz-rise, once each time its tab
            // takes its turn. The other panels are not mounted, as Radix mounts none.
            <group position={frame.place({ x: 0, y: tray.height + tokens.space["4"], width: 0, height: 0 })}>
              <PanelRise take={active}>
                <SpatialSurfaceFrameContext.Provider value={panelFrame}>{activePanel.props.children}</SpatialSurfaceFrameContext.Provider>
              </PanelRise>
            </group>
          )}
        </SpatialSurfaceFrameContext.Provider>
      </group>
    </TabsContext.Provider>
  );
}

/**
 * A panel of the tabs (the 2D TabsContent): what it holds is mounted by the tabs while its tab is the active
 * one, --gz-space-4 below the tray, and comes in on the rule's gz-rise. Declared on its own, it holds nothing.
 */
function SpatialTabsContent(_props: SpatialTabsContentProps) {
  return null;
}

export { SpatialTabs, SpatialTabsTrigger, SpatialTabsContent };
`;export{e as default};