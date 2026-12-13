# Spatial Button

3D plastic button mesh mounted directly inside React Three Fiber and WebXR scenes. Depresses physically along its local -Z axis on press, with a generous invisible hit box, hover/focus collar, 3D pending spinner, disabled state, procedural GoozzSound click and keyboard/screen-reader DOM mirror.

Docs: https://framework.solo.engineer/goozz-ui/docs/components/spatial-button/

Install: `npx shadcn@latest add goozz-ui/goozz-ui/spatial-button`

### Usage

```tsx
import { Canvas } from "@react-three/fiber"
import { GoozzSoundProvider } from "@0xtrou/goozz-ui"
import {
  SpatialProvider,
  SpatialA11yMirror,
  SpatialButton,
  SpatialOrbitControls,
} from "@0xtrou/goozz-ui/spatial"

<GoozzSoundProvider>
  <SpatialProvider>
    <Canvas shadows camera={{ position: [0, 0.5, 2.2], fov: 38 }}>
      <SpatialButton
        label="Test"
        variant="reward"
        position={[0, 0.3, 0]}
        pending={testing}
        onPress={runTest}
      />
      <SpatialOrbitControls />
    </Canvas>
    <SpatialA11yMirror />
  </SpatialProvider>
</GoozzSoundProvider>
```

### Props

| Prop | Type | Default | Description |
|---|---|---|---|
| label | `string` | – | Text rendered on the high-DPI button face. |
| variant | `"primary" \| "reward" \| "success" \| "secondary" \| "destructive" \| "outline"` | `"reward"` | Face and wall colours read live from the active Goozz palette. `outline` is the kit's quiet button: the surface colour on its wall, as `.gz-button--outline`. |
| material | `"plastic" \| "glass"` | `inherits data-material` | Surface material: tactile plastic (local -Z press) or Liquid Glass (translucent capsule with press swell). |
| position / rotation / scale | `[number, number, number] / number` | `[0, 0, 0] / 1` | 3D transform in scene units (meters). |
| width / height | `number` | `0.42 / 0.18` | Physical button dimensions in scene units. |
| travel | `number` | `lift - press` | How far the pressed block sinks along the button's local -Z axis, in scene units. Default: --gz-depth-lift minus --gz-depth-press, so a pressed block keeps exactly the wall the kit leaves it. |
| pending | `boolean` | `false` | Holds the cap half-depressed, shows the kit's .gz-spinner ring before the label, sets aria-busy on the DOM mirror and blocks presses. |
| disabled | `boolean` | `false` | Flattens the face with a dashed outline and disables pointer, VR ray and keyboard activation. |
| sound | `boolean` | `true` | Plays GoozzSound press and release cues when wrapped in GoozzSoundProvider. |
| onPress | `() => void` | – | Called on release inside the hit area (mouse, touch, VR controller ray or keyboard Enter/Space on SpatialA11yMirror). |
| id | `string` | `auto` | Stable control id for SpatialA11yMirror focus sync. |

Imports from `@0xtrou/goozz-ui/spatial` share the exact system version with `@0xtrou/goozz-ui` while adding zero Three.js footprint to 2D apps.

Mount `<SpatialA11yMirror />` inside `<SpatialProvider>` so every `SpatialButton` is keyboard-focusable (`Tab`/`Enter`/`Space`) with a rounded keyboard-only focus halo — never a square border on hover or pointer click.

Supports Liquid Glass automatically via `data-material="glass"` or `material="glass"` (falling back to solid opaque surfaces under `prefers-reduced-transparency: reduce`).

Press travel, glass press swell and spinner rotation automatically respect `prefers-reduced-motion`.

The block is built from the same numbers as the 2D `.gz-button`: its outline band, the wall it stands on, the glint bar and the pressed squash all come from the tokens.

A pending button shows the kit's `.gz-spinner` before its label: 1.1em across, a `--gz-border-thick` line, three quarters of a turn in 0.8s, its head round and its tail running out.

A label is set in the kit's font at `.gz-button` size and never wraps or squeezes. One too wide for the room the padding and the ring leave shrinks in both directions alike, so it keeps its letterforms.

### Example

```tsx
import * as React from "react";
import { SpatialButton } from "@/spatial";
import { GoozzConsole, SpatialDemoFrame } from "@/docs/spatial/demo-stage";

function ButtonRows({
  pending,
  disabled,
  onPress,
}: {
  pending: boolean;
  disabled: boolean;
  onPress: (name: string) => void;
}) {
  return (
    <>
      {/* Top row: primary, reward, success */}
      <SpatialButton
        id="demo-btn-primary"
        label="Start"
        variant="primary"
        position={[-0.62, 0.44, 0.02]}
        pending={pending}
        disabled={disabled}
        onPress={() => onPress("Start (primary)")}
      />
      <SpatialButton
        id="demo-btn-reward"
        label="Test"
        variant="reward"
        position={[0, 0.44, 0.02]}
        pending={pending}
        disabled={disabled}
        onPress={() => onPress("Test (reward)")}
      />
      <SpatialButton
        id="demo-btn-success"
        label="Ready"
        variant="success"
        position={[0.62, 0.44, 0.02]}
        pending={pending}
        disabled={disabled}
        onPress={() => onPress("Ready (success)")}
      />

      {/* Bottom row: secondary, outline, destructive */}
      <SpatialButton
        id="demo-btn-secondary"
        label="Reset"
        variant="secondary"
        position={[-0.62, 0.08, 0.02]}
        disabled={disabled}
        onPress={() => onPress("Reset (secondary)")}
      />
      <SpatialButton
        id="demo-btn-outline"
        label="Details"
        variant="outline"
        position={[0, 0.08, 0.02]}
        disabled={disabled}
        onPress={() => onPress("Details (outline)")}
      />
      <SpatialButton
        id="demo-btn-danger"
        label="Stop"
        variant="destructive"
        position={[0.62, 0.08, 0.02]}
        disabled={disabled}
        onPress={() => onPress("Stop (destructive)")}
      />
    </>
  );
}


export default function SpatialButtonDemo() {
  const [pending, setPending] = React.useState(false);
  const [disabled, setDisabled] = React.useState(false);
  const [pressCount, setPressCount] = React.useState(0);
  const [lastLabel, setLastLabel] = React.useState("");

  const handlePress = (name: string) => {
    setPressCount((n) => n + 1);
    setLastLabel(name);
  };

  return (
    <SpatialDemoFrame
      toggles={[
        { id: "pending", label: "Pending", checked: pending, onChange: setPending },
        { id: "disabled", label: "Disabled", checked: disabled, onChange: setDisabled },
      ]}
      status={`Presses: ${pressCount}${lastLabel ? ` · last: ${lastLabel}` : ""}`}
      camera={{ position: [0.31, 0.35, 2.07], fov: 38 }}
      target={[0, 0.24, 0]}
      orbit={{ minDistance: 1.1, maxDistance: 4.8 }}
    >
      <GoozzConsole />
      <ButtonRows pending={pending} disabled={disabled} onPress={handlePress} />
    </SpatialDemoFrame>
  );
}
```

### Source (spatial/components/spatial-button.tsx)

```tsx
import * as React from "react";
import * as THREE from "three";
import { BUTTON, type ButtonSize } from "../button-state";
import type { GoozzSpatialMaterial, SpatialSurfaceState, SpatialTone } from "../material";
import { useSpatialControl } from "../input";
import { useGoozzSpatialTheme } from "../theme";
import { fitText, type LayoutBox } from "../layout";
import { SpatialLoop } from "../pose-group";
import { makeSpinnerTexture } from "../texture";
import { SpatialInkContext, SpatialOrderContext, SpatialSurface, useSpatialFrame, useSpatialPlacement, type SpatialBox } from "../surface";
import { SpatialText, useSpatialMeasure } from "../text";
import { SpatialUnlitMaterial } from "../materials";

export type SpatialButtonVariant = "primary" | "reward" | "success" | "secondary" | "destructive" | "outline";

/** The text a button's label is set in, by size: .gz-button at size-md, .gz-button--sm at size-sm, both on .gz-button's own line. */
const LABEL_VARIANT = { md: "label", sm: "label-sm" } as const;

export type SpatialButtonProps = {
  /** Unique control id used for A11y DOM mirror & focus sync. */
  id?: string;
  /** The group the button is in: what a floating layer (SpatialLayer) anchors to. */
  ref?: React.Ref<THREE.Group>;
  label: string;
  variant?: SpatialButtonVariant;
  /**
   * The 2D Button's size: md by default, or sm (.gz-button--sm — 36px tall at least, standing --gz-depth-lift-sm
   * off its wall, its label at size-sm in --gz-space-3 of room either side). How big the button is, and where,
   * is for `box` or for `width` and `height` to say, as for the md one.
   */
  size?: ButtonSize;
  /** Override surface material ("plastic" | "glass"). Inherits data-material / SpatialProvider by default. */
  material?: GoozzSpatialMaterial;
  /**
   * Where the button stands in the frame around it (useSpatialFrame: a board, a window that scrolls), in
   * design px, and how big it is there: the way a button is sized and placed on a board, as it is in 2D.
   * `width`, `height` and `position` are then not read.
   */
  box?: SpatialBox;
  /** How far the button stands off the face it is on, in design px, when `box` places it. */
  lift?: number;
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
  /** Physical width and height in scene units (meters). */
  width?: number;
  height?: number;
  /**
   * How far the block sinks along its local -Z axis when pressed (plastic mode), in scene units. Default:
   * --gz-depth-lift minus --gz-depth-press, so a pressed block keeps exactly the wall the kit leaves it.
   */
  travel?: number;
  disabled?: boolean;
  pending?: boolean;
  sound?: boolean;
  /** The page the user is on, when the button is one of a pager's: the mirror says aria-current="page", as the 2D link does. */
  current?: boolean;
  onPress?: () => void;
};

const TONE = {
  primary: "primary",
  reward: "reward",
  success: "success",
  secondary: "secondary",
  destructive: "danger",
  // .gz-button--outline: the face is --gz-surface on its --gz-surface-wall
  outline: "surface",
} as const satisfies Record<SpatialButtonVariant, SpatialTone>;

/**
 * The shade a tinted button's label throws under itself, as its rule writes it (.gz-button--primary,
 * --success, --destructive); a secondary, a reward or an outline one throws none. Glass.css gives every button
 * text-shadow: none, as components.css does a disabled one, so it is painted in plastic alone.
 */
const LABEL_SHADOW: Partial<Record<SpatialButtonVariant, string>> = {
  primary: "0 1px 0 var(--gz-primary-wall)",
  success: "0 1px 0 var(--gz-success-wall)",
  destructive: "0 1px 0 var(--gz-danger-wall)",
};

/** .gz-spinner: a 1.1em ring, border-thick wide, three quarters drawn; gz-spin turns it once in 0.8 s. */
const SPINNER = { diameterEm: 1.1, arc: Math.PI * 1.5 } as const;

/**
 * The pending ring of a button (.gz-spinner): a line border-thick wide with a round, solid head whose tail
 * runs out into nothing. It is painted once, in the ink of the face, and turned as a whole, so it spins in
 * VR and AR as it does on a screen.
 */
function PendingSpinner({ box, colour, em }: { box: LayoutBox; colour: string; em: number }) {
  const frame = useSpatialFrame();
  const { tokens, px, scale } = useGoozzSpatialTheme();
  const order = React.useContext(SpatialOrderContext);
  const texture = React.useMemo(
    () => makeSpinnerTexture(SPINNER.diameterEm * em, tokens.border.thick, SPINNER.arc, colour, scale),
    [em, tokens.border.thick, colour, scale],
  );
  React.useEffect(() => () => texture?.dispose(), [texture]);

  if (!frame) return null;
  return (
    // The ring turns about its own centre, the way 2D spins, clockwise (gz-spin).
    <group position={frame.place(box)}>
      <SpatialLoop animation="gz-spin 0.8s linear infinite" unit={px(1)}>
        <mesh renderOrder={order + 3}>
          <planeGeometry args={[box.width * px(1), box.height * px(1)]} />
          <SpatialUnlitMaterial map={texture} depthWrite={false} />
        </mesh>
      </SpatialLoop>
    </group>
  );
}

/**
 * The button's content on its face, as the 2D .gz-button lays it out: a pending ring before the label with
 * the button gap between, the two centred. A label never wraps. It has the width the padding and the ring
 * leave, and never less than half the face; one too wide, or too tall for the face, shrinks in both
 * directions alike, with its ring and gap, so it keeps the letterforms of the kit's font.
 */
function ButtonFace({ label, pending, shadow, size }: { label: string; pending: boolean; shadow: string; size: ButtonSize }) {
  const frame = useSpatialFrame();
  const { tokens, colors } = useGoozzSpatialTheme();
  const ink = React.useContext(SpatialInkContext);
  const measure = useSpatialMeasure();
  if (!frame) return null;
  const ring = pending ? SPINNER.diameterEm * tokens.font[size === "sm" ? "sizeSm" : "sizeMd"] : 0;
  const gap = ring ? tokens.space["2"] : 0;
  // The label is set in its size's own type (.gz-button--sm: font-size var(--gz-font-size-sm)) and has the
  // padding of its size either side.
  const text = measure(label, LABEL_VARIANT[size]);
  const room = Math.max(frame.width / 2, frame.width - 2 * BUTTON.padX[size] - ring - gap);
  const scale = fitText(text, { width: room, height: frame.height });
  const x = (frame.width - (ring + gap + text.width) * scale) / 2;
  return (
    <>
      {pending && (
        <PendingSpinner
          box={{ x, y: (frame.height - ring * scale) / 2, width: ring * scale, height: ring * scale }}
          colour={ink ?? colors.text}
          em={size === "sm" ? tokens.font.sizeSm : tokens.font.sizeMd}
        />
      )}
      <SpatialText variant={LABEL_VARIANT[size]} scale={scale} box={{ x: x + (ring + gap) * scale, y: 0, width: text.width * scale, height: frame.height }} shadow={shadow}>
        {label}
      </SpatialText>
    </>
  );
}

/**
 * 3D button, assembled from SpatialSurface: tactile plastic that sinks along -Z when pressed, or a
 * Liquid Glass capsule that swells like a drop. Same anatomy as the 2D .gz-button, read from the tokens.
 */
function SpatialButton({
  id,
  ref,
  label,
  variant = "reward",
  size = "md",
  material,
  box,
  lift = 0,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
  width = 0.42,
  height = 0.18,
  travel,
  disabled = false,
  pending = false,
  sound = true,
  current,
  onPress,
}: SpatialButtonProps) {
  const controlId = id ?? `spatial-btn-${React.useId()}`;
  const { tokens, px, colors } = useGoozzSpatialTheme(material);
  const { state, pointerHandlers } = useSpatialControl({ id: controlId, label, disabled, pending, sound, current, onPress });
  // The label's shade is thrown in plastic alone, and not by a disabled button.
  const labelShadow = disabled || colors.isGlass ? "none" : (LABEL_SHADOW[variant] ?? "none");
  // On a board the button is as big and as far along as its box says, in design px of the board.
  const placed = useSpatialPlacement(box, lift, position, px(1));
  const at = placed.at;
  const extent: [number, number] = placed.size ?? [width, height];

  const surfaceState: SpatialSurfaceState = disabled
    ? "disabled"
    : pending
      ? "pending"
      : state.phase === "pressed"
        ? "pressed"
        : state.phase === "hovered"
          ? "hover"
          : "rest";

  // How far the block stands on its wall at rest: what the state asks of the material, or what .gz-button--sm
  // asks (--gz-depth-lift-sm). A small button in plastic is the one whose wall is its size's own: hovered it
  // stands 2px higher, pending it takes the drop off its own rest. Under glass there is no wall: a capsule is a
  // slab of the thickness the material gives it, whatever its size.
  const small = size === "sm" && !colors.isGlass;
  const restLift = small ? BUTTON.lift.sm : tokens.depth.lift;
  // An explicit travel keeps its meaning: the pressed block sits `travel` below where it rests.
  const pressedDepth = travel === undefined ? undefined : Math.max(tokens.depth.press, restLift - travel / px(1));
  const depth = !small
    ? undefined
    : surfaceState === "hover"
      ? BUTTON.hoverLift.sm
      : surfaceState === "pending"
        ? Math.max(tokens.depth.press, restLift - tokens.feedback.pendingDrop)
        : surfaceState === "disabled"
          ? restLift
          : surfaceState === "pressed"
            ? pressedDepth
            : restLift;

  return (
    <SpatialSurface
      ref={ref}
      size={extent}
      tone={TONE[variant]}
      state={surfaceState}
      material={material}
      animate
      // Only a keyboard earns the halo (SpatialA11yMirror :focus-visible), never a hover or a pointer press.
      focus={state.focused && !disabled}
      depth={depth}
      // The small button's corner and glint are its rule's own in plastic (.gz-button--sm: --gz-radius-sm, the bar
      // 3px down and 6px in); a glass capsule is round, with no glint, at either size.
      radius={small ? tokens.radius.sm : undefined}
      glint={small ? BUTTON.glintSm : undefined}
      handlers={pointerHandlers}
      hitPadding={tokens.space["2"]}
      position={at}
      rotation={rotation}
      scale={scale}
      name={controlId}
    >
      <ButtonFace label={label} pending={pending} shadow={labelShadow} size={size} />
    </SpatialSurface>
  );
}

export { SpatialButton };
```

npm: `import { SpatialButton } from "@0xtrou/goozz-ui/spatial"` (after `npm install @0xtrou/goozz-ui three @react-three/fiber @react-three/xr`, `import "@0xtrou/goozz-ui/fonts.css"` and `import "@0xtrou/goozz-ui/styles.css"`, or `"@0xtrou/goozz-ui/goozz.css"` on Tailwind CSS v4).

Types: `import type { SpatialButtonVariant } from "@0xtrou/goozz-ui/spatial"`
