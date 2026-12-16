var e=`// Public entry of @goozz-ui/ui/spatial (Goozz Spatial, React Three Fiber + WebXR).
// Shares versioning with @goozz-ui/ui while staying completely out of the 2D root bundle.

export {
  createSpatialControlState,
  reduceSpatialControl,
  createArPlacementState,
  reduceArPlacement,
  sliderFractionOf,
  sliderValueAt,
  sliderStepped,
  reduceSpatialSliderDrag,
} from "./control-state";
export type {
  SpatialInputMode,
  SpatialControlPhase,
  SpatialControlState,
  SpatialControlEvent,
  SpatialControlTransition,
  SpatialSliderKey,
  SpatialSliderDrag,
  SpatialSliderDragEvent,
  ArPlacementStatus,
  ArPlacementState,
  ArPlacementEvent,
} from "./control-state";

export {
  readGoozzSpatialColors,
  useGoozzSpatialColors,
  useGoozzSpatialTheme,
  resolveSpatialMaterial,
  computeSpatialGlassSwatch,
  prefersReducedMotion,
  prefersReducedTransparency,
  createRoundedRectShape,
} from "./theme";
export type {
  GoozzSpatialColors,
  GoozzSpatialMaterial,
  GoozzSpatialScheme,
  SpatialGlassVariant,
  SpatialGlassSwatch,
  SpatialTheme,
} from "./theme";

export {
  SpatialProvider,
  SpatialA11yMirror,
  SpatialLayerMirrorContext,
  SpatialLayerStackContext,
  useSpatialContext,
  useOptionalSpatialContext,
  useSpatialControl,
  useSpatialGroup,
  useSpatialToggle,
  useSpatialSlider,
  SpatialTriggerContext,
  SpatialTriggerOpensContext,
  SpatialGroupContext,
  useSpatialTrigger,
} from "./input";
export type {
  SpatialMirrorItem,
  SpatialContextValue,
  SpatialProviderProps,
  UseSpatialControlOptions,
  UseSpatialToggleOptions,
  UseSpatialSliderOptions,
  SpatialControlRole,
  SpatialGroupRole,
  SpatialHaspopup,
  SpatialLayerRole,
  SpatialListEntry,
  SpatialTriggerState,
} from "./input";

export {
  createSpatialOpenState,
  reduceSpatialOpen,
  spatialLayerMounted,
} from "./open-state";
export type {
  SpatialOpenPhase,
  SpatialOpenState,
  SpatialOpenEvent,
  SpatialOpenTiming,
} from "./open-state";

export {
  placeSpatialLayer,
  placeSpatialLayerInView,
  keepInside,
  layerRoom,
} from "./layer-layout";
export type {
  LayerRect,
  LayerMargin,
  SpatialLayerSide,
  SpatialLayerAlign,
  SpatialLayerView,
  SpatialLayerPlacement,
  SpatialLayerAnchorOptions,
  SpatialLayerViewOptions,
} from "./layer-layout";

export { layerMarkOf, layersFirst } from "./layer-order";
export type { LayerMark, LayeredNode } from "./layer-order";

export {
  beginScrollDrag,
  clampScroll,
  dragScroll,
  scrollbarOf,
  scrollAtThumb,
  scrollRange,
  scrollToShow,
  thumbAt,
  wheelScroll,
  SCROLL_WHEEL_LINE_PX,
  SPATIAL_SCROLLBAR_PX,
  SPATIAL_SCROLL_SLOP,
} from "./scroll-state";
export type { SpatialScrollAxis, SpatialScrollDrag, SpatialScrollDragResult, SpatialScrollbar } from "./scroll-state";

export { SpatialScroller, SpatialViewportContext } from "./scroller";
export type { SpatialScrollerProps, SpatialViewport } from "./scroller";

// The list that mounts only the rows its window shows: every list of the kit in 3D is one.
export { SpatialList } from "./list";
export type { SpatialListProps } from "./list";
export { SpatialListRowContext } from "./list-context";
export type { SpatialListRow } from "./list-context";
export { layoutList, listLength, listRowAt, listRowPlace, listRows, listStep, uniformList, SPATIAL_LIST_OVERSCAN } from "./list-state";
export type { SpatialListLayout, SpatialListRows, SpatialListStep } from "./list-state";

// A field you write in (SpatialField, which SpatialInput and SpatialTextarea are): its value is laid out on its
// lines by pure functions, painted by the scene, and held by a real <input> or <textarea> in the DOM mirror.
export {
  caretAnchor,
  caretEdge,
  caretIsCollapsed,
  caretPlace,
  caretScroll,
  caretTo,
  graphemeStarts,
  layoutText,
  lineCaretStep,
  lineEnd,
  moveCaret,
  offsetAtPoint,
  selectionRects,
  wordAround,
  SPATIAL_CARET_BLINK_MS,
  SPATIAL_TAB_SIZE,
} from "./text-state";
export type { SpatialCaret, SpatialCaretPlace, SpatialCaretStep, SpatialTextLayout, SpatialTextLine, SpatialTextRect } from "./text-state";
export { SpatialField, useSpatialField } from "./field";
export type { SpatialFieldProps, SpatialFieldState, UseSpatialFieldOptions } from "./field";

// The outer box shadow of a flat piece of the kit (.gz-input's light line), on a plane just behind the piece.
export { SpatialCast } from "./cast";
export type { SpatialCastProps } from "./cast";
export { GLASS_INSET, glassInset, parseInsetShadows, parseOuterShadows, paintInsetShadows, paintOuterShadows } from "./shadows";
export type { BoxShadow, InsetShadow } from "./shadows";

// The wheel of a piece that scrolls by itself, taken before the page's, innermost first.
export { useSpatialWheel } from "./wheel";
export type { SpatialWheelTaker } from "./wheel";

// The animations of the kit as its stylesheet writes them: kitAnimation reads the rule a component names
// ("gz-bob 1.6s ease-in-out infinite"), and a piece plays it once with useSpatialPose or round after round with
// useSpatialLoop, or simply stands inside a SpatialLoop that carries it.
export {
  resolveSpatialKeyframes,
  resolveSpatialLayerMotion,
  SPATIAL_EASE_IN,
  SPATIAL_REST,
  spatialPoseAt,
  spatialRoundReversed,
} from "./material";
export type { SpatialAnimation, SpatialDirection, SpatialExtent, SpatialFill, SpatialKey, SpatialKeyframes, SpatialLayerMotion, SpatialLength, SpatialPose } from "./material";
export { SPATIAL_EASINGS } from "./motion";
export { readSpatialKeyframes } from "./keyframes";
export { KIT_KEYFRAMES, kitAnimation } from "./kit-keyframes";
export type { SpatialAnimationOptions } from "./kit-keyframes";
export { useKitAnimation, useSpatialLoop, useSpatialPose, useSpatialTween } from "./use-motion";
export { SpatialLoop, SpatialPoseGroup } from "./pose-group";
export type { SpatialLoopProps, SpatialPoseGroupProps } from "./pose-group";
// A background layer a pose's flow slides: the stripes of a progress, the sheen of a skeleton.
export { SpatialFlow } from "./flow";
export type { SpatialFlowProps } from "./flow";
// A rounded box that clips what it holds, as overflow: hidden does: a track, a stage of slides, a scrolling strip.
export { SpatialWindow } from "./window";
export type { SpatialWindowProps } from "./window";
// A flat piece a component paints itself once, at the density of a face: a gloss, a badge, a plot, a divider.
export { SpatialPaint } from "./paint-plane";
export type { SpatialPaintProps } from "./paint-plane";
// The kit's own words, read: a colour (var(), color-mix()), a length (calc(), cqw), a box-shadow and a background, as
// the rules write them; and the painters that fill a gradient or a whole background in, layer by layer.
export {
  cssAmount,
  cssBackground,
  cssColor,
  cssColorString,
  cssColorText,
  cssGradient,
  cssInsetShadows,
  cssOuterShadows,
  cssPx,
  cssReadFrom,
  cssShadows,
  withContainer,
  withVars,
} from "./css";
export { cssTextShadows, cssTextStroke } from "./css";
export type { CssAmount, CssColor, CssGradient, CssLayer, CssPlace, CssRead, CssStop, CssTextStroke } from "./css";
export { paintBackground, paintGradient } from "./gradient";
export type { PaintBox } from "./gradient";
// The arithmetic of the kit's progress bar: where its fill stands, how wide it is while pending, and its animations.
export { PROGRESS, PROGRESS_ANIMATION, PROGRESS_PAINT, progressAnimations, progressState } from "./progress-state";
export type { ProgressState, ProgressTone } from "./progress-state";
export { TOOLTIP, TOOLTIP_CLOSED, reduceTooltip } from "./tooltip-state";
export type { TooltipEvent, TooltipState } from "./tooltip-state";
// The arithmetic of the kit's toasts: what the toaster's stack holds, which of its boards show, where each
// stands while the stack is collapsed and expanded, and when a timer closes one.
export { TOAST, TOAST_EMPTY_STACK, reduceToasts, toastPlaces } from "./toast-state";
export type { SpatialToastVariant, ToastEvent, ToastItem, ToastPlace, ToastStack } from "./toast-state";
export { createFaceGeometry } from "./shapes";
// An image fitted to its box under object-fit, clipped to its rounded corners, on a face.
export { SpatialImage, useSpatialImage } from "./image";
export type { SpatialImageProps } from "./image";
export { GLASS_RUN_LIGHT, paintArc, paintInsetLight, paintPolyline, paintProgressEdge, paintProgressStripes, paintRepeatingGradient, paintSegment } from "./paint";
export type { StrokeStyle } from "./paint";
// The kit's glyphs, every one components/ui/glyphs.tsx defines, stroked from its own paths; an icon an app gives a
// component, rasterised by the browser from its own <svg>; and what a rule draws round and under its letters.
export { GLYPH, GLYPHS, castTextShadows, paintGlyph, paintTextBlock, textDecorReach } from "./paint";
export type { Glyph, GlyphShape, SpatialGlyphName, TextBlock, TextDecor } from "./paint";
export { SpatialGlyph } from "./glyph";
export type { SpatialGlyphProps } from "./glyph";
export { SpatialIcon, iconMarkup } from "./icon";
export { iconSvg, svgIn } from "./icon-source";
export type { SpatialIconProps } from "./icon";
// The arithmetic of the kit's rotary knob: where the value puts its arc and its ticks, and how a drag moves it.
export { KNOB, knobAngle, knobArc, knobDragValue, knobFraction, knobKeyValue, knobPoint, knobSnapped, knobTickAngles, knobTickLit, knobWheelValue } from "./knob-state";
export { autoFill, fitImage, layoutGrid } from "./layout";
export type { GridItem, GridOptions, GridLayout, GridTrack, ImageFit } from "./layout";

export {
  SpatialLayer,
  useSpatialLayerSpace,
  SpatialLayerSpaceContext,
  SpatialSessionContext,
} from "./layer";
export type { SpatialLayerProps, SpatialLayerAnchor } from "./layer";
export { SPATIAL_LAYER_DISTANCE, LAYER_LOOK, LAYER_RULE } from "./layer-rule";
export type { SpatialLayerKind, SpatialLayerRule } from "./layer-rule";

export {
  XR,
  useGoozzXR,
  SpatialOrbitControls,
  SpatialArPlacementRig,
  SpatialSessionOrigin,
} from "./xr";
export type {
  GoozzXRSessionState,
  GoozzXRStore,
  GoozzXRHandle,
  SpatialOrbitControlsProps,
  SpatialArPlacementRigProps,
  SpatialSessionOriginProps,
} from "./xr";
export { SESSION_DISTANCE, sessionOriginPosition } from "./session-origin";
export type { SessionKind } from "./session-origin";

// The clock the props and the camera are drawn by: a \`t\` prop, a SpatialClock, or the kit's own clock.
export { SpatialClock, useSpatialTime } from "./clock";
export type { SpatialClockProps, SpatialTimeOptions } from "./clock";

// What the props of Goozz Spatial are painted with, decided once from the palette's roles.
export { treePaint } from "./prop-look";
export type { TreePaint } from "./prop-look";

// The arithmetic of a keyframed camera: keys eased between, a portrait pull-back and shake impulses.
export { CAMERA, cameraAt, cameraFrame, cameraPortrait, cameraShake } from "./camera-state";
export type { CameraKey, CameraPortrait, CameraShake, CameraShot } from "./camera-state";

// The parallax camera: the 2D camera of src/lib/camera.ts (a copy, cam.ts) and its mapping into a diorama of real depth.
export { STAGE, WIDE, camera, camMix, camAt, camLength, camKick, camShake, camFrame, handheld, layerView, layerStyle, tiltOf, tearEdge, tearClipPath, tearOutgoing, tearProgress, tearFade } from "./cam";
export type { Cam, CamState, CamKey, CamKick, CamEase, TearDirection, TearOptions } from "./cam";
export { PARALLAX, layerPlacement, parallaxRig } from "./parallax-state";
export type { ParallaxRig, ParallaxOptions } from "./parallax-state";
export { tearSheet, TEAR_EDGE, TEAR_SHEET } from "./paper-tear-state";

// The components, one line per entry file in src/docs/entries and in the order of the docs.
// spatial:components:start
export * from "./components/spatial-button";
export * from "./components/spatial-label";
export * from "./components/spatial-panel";
export * from "./components/spatial-gauge";
export * from "./components/spatial-checkbox";
export * from "./components/spatial-switch";
export * from "./components/spatial-radio-group";
export * from "./components/spatial-toggle-group";
export * from "./components/spatial-slider";
export * from "./components/spatial-input";
export * from "./components/spatial-textarea";
export * from "./components/spatial-calendar";
export * from "./components/spatial-select";
export * from "./components/spatial-knob";
export * from "./components/spatial-time-series-chart";
export * from "./components/spatial-status-indicator";
export * from "./components/spatial-accordion";
export * from "./components/spatial-separator";
export * from "./components/spatial-dialog";
export * from "./components/spatial-sheet";
export * from "./components/spatial-popover";
export * from "./components/spatial-tooltip";
export * from "./components/spatial-dropdown-menu";
export * from "./components/spatial-alert";
export * from "./components/spatial-progress";
export * from "./components/spatial-skeleton";
export * from "./components/spatial-toaster";
export * from "./components/spatial-table";
export * from "./components/spatial-data-table";
export * from "./components/spatial-badge";
export * from "./components/spatial-avatar";
export * from "./components/spatial-breadcrumb";
export * from "./components/spatial-pagination";
export * from "./components/spatial-tabs";
export * from "./components/spatial-display-text";
export * from "./components/spatial-goozz-frame";
export * from "./components/spatial-game-map";
export * from "./components/spatial-item-info";
export * from "./components/spatial-character-info";
export * from "./components/spatial-perk-picker";
export * from "./components/spatial-skill-tree";
export * from "./components/spatial-buff-bar";
export * from "./components/spatial-inventory";
export * from "./components/spatial-item-card";
export * from "./components/spatial-gallery";
export * from "./components/spatial-quest-log";
export * from "./components/spatial-achievements";
export * from "./components/spatial-daily-reward";
export * from "./components/spatial-plot-grid";
export * from "./components/spatial-growth-timer";
export * from "./components/spatial-day-clock";
export * from "./components/spatial-season-calendar";
export * from "./components/spatial-game-shell";
export * from "./components/spatial-dialogue-box";
export * from "./components/spatial-reward-reveal";
export * from "./components/spatial-game-menu";
export * from "./components/spatial-game-moments";
export * from "./components/spatial-cut-in";
export * from "./components/spatial-skill-charge";
export * from "./components/spatial-victory-banner";
export * from "./components/spatial-combo-counter";
export * from "./components/spatial-scoreboard";
export * from "./components/spatial-character-portrait";
export * from "./components/spatial-speed-lines";
export * from "./components/spatial-screen-flash";
export * from "./components/spatial-currency-bar";
export * from "./components/spatial-shop";
export * from "./components/spatial-purchase-dialog";
export * from "./components/spatial-crafting";
export * from "./components/spatial-order-board";
export * from "./components/spatial-leaderboard";
export * from "./components/spatial-tree";
export * from "./components/spatial-camera-path";
export * from "./components/spatial-world";
export * from "./components/spatial-parallax";
export * from "./components/spatial-paper-tear";
// spatial:components:end

export { SpatialText, useSpatialMeasure } from "./text";
export type { SpatialTextProps, SpatialTextAnchor } from "./text";

// Paper for Goozz Spatial: re-skins every surface as coloured pencil on paper when data-material="paper" (src/paper).
export { SpatialPaper, paperifyMaterial } from "../paper/spatial-paper";
export type { SpatialPaperProps } from "../paper/spatial-paper";
export { SpatialEffects } from "./world-effects";
`;export{e as default};