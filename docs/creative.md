# Creative kit

Import `@goozz-ui/ui/creative` for artwork, video and document helpers. Load `@goozz-ui/ui/styles.css` once for interactive controls. Import `@goozz-ui/ui/creative/spatial` separately when rendering a 3D document. It uses the same optional peers as Goozz Spatial. No new runtime dependency is required.

## Artwork

```tsx
import { Artboard, DecorativeFrame, Pattern, Ribbon, TypographyLockup } from "@goozz-ui/ui/creative"

export function Cover() {
  return (
    <Artboard label="Sổ tay mùa hè" format="square" palette="lotus" material="paper">
      <Pattern />
      <DecorativeFrame />
      <Ribbon text="FIELD NOTES" />
      <TypographyLockup title="Sổ tay mùa hè" subtitle="Hội An" />
    </Artboard>
  )
}
```

The artboard scales in CSS. Its viewBox uses output pixels. Social is 1200×630, square 1080×1080, story 1080×1920, wide 1280×720, capsule 616×353 and cinema 3840×2160. Bleed adds up to 128 pixels on each side. SafeArea clips its children to a translated inner viewport. Use `useArtboard()` for geometry and resolved colors. The foundation's depth, bevel, text size and insets are fractions of the shorter edge. Spring time is in seconds, damping is per second and volume is linear. The low setting removes grain and uses an opaque surface. Spatial coordinates are metres, and SpatialWindow converts design pixels through the theme's px function.

Poster defaults to story, Cover to social and Sticker to square with a transparent background. AssetSlot accepts cover or contain and normalized focal coordinates snapped to SVG's nearest alignment region. Geometry stays in user space. Set a local image as a PNG, WebP or JPEG data URL for export. Pass an SVG ref to `await ExportFrame(ref.current, "webp")` for a Blob. Supported types are png, webp and svg. The portable subset rejects filters, foreign HTML, custom CSS and external images. It waits for document fonts but does not embed font binaries. For reproducibility use the same installed fonts and renderer. Use trusted React components for custom geometry.

## Video

Wrap an Artboard in Composition with a zero-based integer frame and fps of 24, 30 or 60. Each Sequence has an inclusive from and exclusive until, relative to its parent. A Sequence resets useComposition to local frame zero. GoozzFrame holds global seconds. SceneCut switches at the exact cut frame. CameraShot pans in pixels and scales around the board centre. Transition fades SVG groups. Place TitleScene, KineticText, CaptionTrack, LowerThird and EndCard inside the artboard. CaptionTrack uses the first active cue. Keep subtitles clear of the lower third.

AudioTrack constructs a data record. mixAudio accepts up to 32 mono Float32Array clips at the output sample rate, up to 120 seconds. Trim and fades use frames. The offline example generates its own chimes. Binary encoding uses local FFmpeg and ffprobe outside the UI bundle.

Run from the repository root with Node 24, Chromium for Playwright and the workspace dependencies. Set PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH for an existing browser. The renderer bundles locally and runs Chromium offline.

```sh
node scripts/render-creative.mjs /tmp/tea check
node scripts/render-creative.mjs /tmp/tea film
node scripts/render-creative.mjs /tmp/tea sound
```

The [shared illustration](../src/docs/creative/tea.tsx) produces cover.png at frame 60, a 300-frame silent matcha.mp4 and, with sound, matcha-morning.mp4. The source PNG is captured before lossy H.264 encoding. Use the [interactive controls](../src/docs/examples/creative-studio.tsx) to scrub and export individual frames.

## Recipes and documents

```tsx
import { ScenePreview, getRecipe } from "@goozz-ui/ui/creative"

export function Habit({ checkIn }: { checkIn: () => void }) {
  const { scene } = getRecipe("app")
  return <ScenePreview label="Daily habits" document={scene} actions={{ "check-in": checkIn }} />
}
```

searchRecipes returns up to three English or Vietnamese intent matches. getRecipe returns an independent document, ordered dependencies, entry point, peers, stylesheet, assets, actions, fallback and accessibility guidance. resolveModules checks missing requirements, cycles and conflicts. The manifests target the installed kit version. Treat them as starting points and keep application logic in the host.

Version 1 supports app and game panels, artwork and video trees, and one world for spatial, ar or vr. See [the allowlist and validator](../src/creative/schema.ts). Bind actions to callbacks and assets to embedded raster data in the host. A document cannot import code or fetch assets. Version 0 migrates layers to children. Limits include 64 nodes, six levels, 180 characters per field and 120 seconds. Errors include a path, rule and suggested change. For a custom component use React directly.

```tsx
import { getRecipe } from "@goozz-ui/ui/creative"
import { SpatialDocument } from "@goozz-ui/ui/creative/spatial"

export function Table() {
  return <SpatialDocument document={getRecipe("ar").scene} />
}
```

SpatialWorkspace composes SpatialWindow with an optional SpatialDock. SpatialAnchor sets a local transform. SpatialInteractionHint faces the viewer. Mount SpatialEffects once when the kit owns the render pass. It uses optional bloom and SSAO on desktop and passes through to the standard renderer for immersive, small, low-quality and comfort views. Use a current WebGL renderer with shadows enabled.

Pass an absolute directory URL with a trailing slash as profileBase to SpatialStage or SpatialDocument to host a generic controller trigger mapping without fetching third-party models. The docs serve [the local profile](../public/xr/profiles) with models disabled. Omit profileBase for the standard XR profile loader. AR preview requires a near-horizontal plane, hides when tracking is lost and reappears on the next hit. Selection fixes the position in world space. Select again to reposition. This does not persist an anchor across sessions.

## Validation and repair

```sh
node --import ./tests/resolve-ts.mjs scripts/creative-scene.mjs search "poster giấy khổ dọc"
node --import ./tests/resolve-ts.mjs scripts/creative-scene.mjs audit tests/fixtures/creative/repair.json
node scripts/render-creative.mjs /tmp/fixed repair tests/fixtures/creative/repair.json
node --import ./tests/resolve-ts.mjs scripts/creative-scene.mjs validate /tmp/fixed/repaired.json
node scripts/render-creative.mjs /tmp/fixed preview /tmp/fixed/repaired.json
node --import ./tests/resolve-ts.mjs scripts/creative-benchmark.mjs
```

The audit example intentionally exits nonzero on invalid frame bounds. Repair is explicit. It clamps numeric frame endpoints only, runs at most two passes, validates again and rolls back the changes on failure. The renderer writes a preview, a separate document and a before/after patch list. The input stays unchanged. CLI previews accept self-contained artwork or video at frame zero. Pass custom bindings through React. auditScene flags overlapping repeated layers and long text. auditPreview checks mounted controls for potential clipping, missing names, focus, loading fonts and small targets. Review warnings manually.

## Evidence and limits

The [fixed bilingual prompts](../tests/fixtures/creative/prompts.json) measure routing to a surface. Before synonym expansion the expected surface appeared among three candidates on 23/30 English and 22/30 Vietnamese prompts. After tuning on those same prompts the [scorecard](../tests/fixtures/creative/scorecard.json) records 30/30 for each, with first choice 26/30 and 24/30 respectively. This is a regression set. UTF-8 byte counts do not measure token cost. A held-out benchmark, paired model runs, device-level XR checks, performance measurements, visual diffs and review of repair quality are still required before claiming the roadmap's promotion targets.
