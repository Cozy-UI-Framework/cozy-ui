# Goozz creative UI roadmap

**Proposed · 2026-12-16 · baseline [v0.27.2 source](https://github.com/goozz-ui/goozz-ui/tree/c573b93)**

Help an agent turn a short brief into an attractive, accessible result with fewer lookups, fewer generated lines and fewer repair attempts. Keep one small default path through the kit. A developer still owns content, artwork, product data, narrative and game rules. Goozz supplies reusable presentation, interaction, motion and rendering tools.

Start with [the benchmark](benchmark.md). Read [the platform decision](platforms.md) before adding a renderer. All new names, budgets and gates below are proposals. Nothing here changes a published API.

## Delivery order

| Batch | Lead area | Depends on | First reviewable result |
| --- | --- | --- | --- |
| P0.1 | Tooling and QA | Current release | Pinned benchmark, public export inventory and failure examples |
| Trial A | One web and native | P0.1 | Ten-control dashboard, compatibility matrix and adoption decision |
| P0.2 | MCP and docs | P0.1 | Compact lookup with runnable npm examples |
| P0.3 | Skills and registry | P0.2 | Six verified recipes and English/Vietnamese retrieval |
| P1.1 | Design system | P0.3 | Shared material, typography and motion fixtures |
| P1.2 | App and game UI | P1.1 | Responsive workspace and reusable game controls |
| P1.3 | Scene and motion | P1.1 | Layered scene with repeatable camera and effects |
| P1.4 | Spatial | P1.1, camera contract from P1.3 | Desktop 3D scene plus separate AR and VR entry examples |
| P2.1 | Creative tools | P1.3 | Poster and video from the same composition |
| P2.2 | Schema and adapters | P1.2, P1.4, P2.1 | Validated scene document, React preview and export |
| P2.3 | QA and release | Starts in P0.1, completes after P2.2 | Visual audit, safe repairs and measured release report |
| Trial B | Goozz Studio with GPUI | P2.2 document subset and a measured desktop need | Rust editor prototype compared with the web editor |

Run P1.2 and P1.3 in parallel once shared fixtures pass. Keep native trials independent of the releases. Split each batch into a fixture PR and focused implementation PRs where it spans multiple packages. A failed quality gate blocks promotion of that feature. Existing entry points stay available.

## P0 · Make discovery inexpensive

### P0.1 · Establish a reproducible baseline

1. Snapshot the published UI, icons, MCP data and public declarations. Record package versions and hashes separately. Extract each public symbol, import path, platform, peer dependency, provider, stylesheet, asset requirement and reduced-motion behavior. Compare declarations with registry entries, examples and MCP exports in CI.
2. Implement the benchmark harness in [benchmark.md](benchmark.md). Commit the prompts, expected capabilities and scoring rules before optimizing retrieval. Start with six smoke tasks, one per group.
3. Capture failures for provider lookup, unavailable aliases, wrong renderer, missing fonts and a broken nested scroll area. Keep a clean npm consumer outside the monorepo and a separate shadcn consumer. Internal path aliases must fail the npm test.

### P0.2 · Return the smallest useful answer

Extend [the MCP server](../../../packages/goozz-ui-mcp/server.js) and its data generator. Generate structured sections at build time. Preserve full Markdown resources, current tool names and existing defaults for unversioned clients. Have the [public skill](../../../skills/goozz-ui/SKILL.md) explicitly request compact responses. Keep full examples and source opt-in on the new path.

| Proposed request | Response contract |
| --- | --- |
| `list_components(surface, category, detail, cursor, limit)` | Stable ordered page, next cursor, slug and purpose. Default new page size 12. |
| `get_component(name, target, detail, fields)` | Exact symbol before fuzzy search. Include required peers, providers and props. Allow one prop or example at a time. |
| `search_docs(query, surface, locale, limit)` | Rank exact exports, intent aliases and guide headings before source matches. Return short excerpts and stable IDs. |
| `get_install_command(components, method)` | Deduplicate dependencies and include only requested symbols plus mandatory setup. Explain optional peers. |
| `get_recipe(intent, surface, target, budget)` | One tested composition, version constraints and references to optional details. |

Budget each index entry at 20–40 tokens, compact result at 80–200, usage at 200–500 and reference at 500–2,000. Return a continuation link for long props tables. Never cut code or omit a required setup step to fit a budget. On a miss return at most three alternatives and a search hint. Cache by package version, target, symbol and detail.

First regression fixtures include `SpatialProvider`, `SpatialA11yMirror`, `SpatialText`, `SpatialArPlacementRig`, `GoozzSoundProvider` and `GoozzFrame`. Resolve provider-only symbols to setup guides. Verify that a Spatial provider wraps Canvas and the DOM mirror stays outside Canvas. Check every published npm snippet in isolation with its advertised peers.

### P0.3 · Supply verified compositions

Build a graph with edges for requires, wraps, conflicts with, optional enhancement and fallback. Detect cycles, duplicate providers, incompatible versions and imported assets outside the consumer. Generate recipe manifests from the same data. Each contains an intent, target, imports, setup, slots, a working example, accessibility expectations, a screenshot and a smaller fallback. Keep the long explanation addressable separately.

Start with a habit dashboard, a landscape HUD, a paper cover, a 10-second product clip, a 3D product viewer and an XR panel with AR and VR variants. Search by intent in English and Vietnamese. Examples include “đặt bảng điều khiển lên mặt bàn” and “poster giấy khổ dọc”. A table-placement query should retrieve AR placement ahead of a data table. A video query should retrieve frame timing before unrelated animation source.

**P0 gate.** Publish paired results, compile all six recipes from clean projects, resolve the setup fixtures, and preserve old MCP calls. Require top-three retrieval on at least 27 of 30 English prompts and separately 27 of 30 Vietnamese prompts. Review failures before adding more recipes.

## P1 · Improve composition and visual quality

### P1.1 · Foundations

Build reference compositions for Plastic, Paper and Liquid Glass across Village, Meadow, Lotus, River and Lantern. Model surface thickness, bevel, roughness, grain, transparency, contact shadows, light direction, type scale, line length, safe areas, spring timing, camera damping, effect density and audio mix as semantic roles. Document units and conversions between CSS pixels, scene units and seconds. Give each role a static or low-cost fallback.

Review the same content at thumbnail size and full size. Expect a clear focal point, legible hierarchy, comfortable spacing, recognizable material and restrained decoration. Check long Vietnamese names and diacritics. Paper needs stable grain across frames. Glass needs a readable opaque fallback. Plastic needs consistent highlights and pressed depth. Retain the existing font, icon and sound systems. Keep sound optional, gesture-unlocked and scoped to its host.

### P1.2 · Apps and games

Ship recipes before promoting a component. Require two independent consumers with the same behavior before extracting a new primitive.

- Start with AppShell, Sidebar, Workspace, SplitPane and Inspector. Exercise resizing, keyboard navigation, local persistence, stacked phone panels, safe areas and embedding without global style changes.
- Follow with CommandPalette, PropertyGrid, EmptyState, MetricCard, Chart, Onboarding and NotificationCenter. Extend existing table, chart, dialog and simulation controls first. Exercise loading, error, empty and populated states.
- Reuse GameShell, HUD, inventory, map, Progress, SpeedLines and sound. Compare Honeyhill, Bloomguard and The Last Vesper for shared action pads, menus and camera overlays. Test simultaneous touch, blur, rotation, pause and restoring focus. Prevent input leaking to an underlying game.

**Gate.** Build a dashboard and an inspector from one layout recipe. Rebuild one existing HUD with fewer custom styles and no lost interactions. Keep the site shell, game shell and embedded Docs preview independently usable.

### P1.3 · Scenes and effects

Start with [ParallaxScene](../../../src/components/ui/parallax-scene.tsx), the camera and particle helpers and the existing timeline. Define a shared scene description for layer order, asset bounds, focal point, camera, lighting, seed and clock. Prototype Scene, Backdrop, Diorama and DepthLayer as compositions. Add CameraRig presets for follow, orbit, dolly and focus. Offer LightRig, ContactShadow, Atmosphere, Weather, ParticleEmitter and SceneTransition only where existing helpers fall short.

Use a paper theatre and a toy village as fixtures. Pan to all edges, zoom, pause, seek and render at multiple aspect ratios. Keep HUD and hit targets aligned. Cap particle counts, reuse buffers and reduce shadows before lowering text quality. Freeze camera motion and remove decorative flashes under reduced motion.

### P1.4 · Spatial, AR and VR

Compose SpatialStage from existing providers, controls, camera, mirror and XR capabilities. Offer explicit desktop, AR, VR and capability-based entry. Require a user gesture to enter XR. Keep orbit mode available on unsupported devices or denied permission.

Prototype SpatialWorkspace, SpatialDock, SpatialWindow, SpatialAnchor, SpatialBillboard, SpatialInteractionHint, SpatialEnvironment and SpatialPerformance as recipes over public exports. Use actual placement and tracking events in AR. Test place, reposition, loss and reacquisition. In VR test ray, hand, keyboard alternatives, recenter, distance, occlusion, comfort and session exit. Preserve user state on fallback. Record emulation and device evidence separately.

**P1 gate.** Pass the benchmark visual rubric, paired input checks and performance budgets. Verify a 2D-only consumer never loads Three, XR or video tooling. Withhold device support claims until hardware checks pass.

## P2 · Reuse scenes across outputs

### P2.1 · Artwork and video

- Define Artboard, AssetSlot, SafeArea and ExportFrame. Compose Poster, Cover, Sticker, DecorativeFrame, Ribbon, Seal, Pattern and TypographyLockup. Expose crop, bleed, focal point, transparent backgrounds and font readiness. Test 1200×630, 1080×1080, 1080×1920, 1280×720, 616×353 and 3840×2160. Verify PNG and WebP dimensions and alpha. Restrict SVG to compatible nodes and report unsupported effects.
- Build Composition, Sequence, SceneCut, TitleScene, LowerThird, KineticText, CaptionTrack, CameraShot, AudioTrack, Transition and EndCard around GoozzFrame, SpatialGoozzFrame and existing timeline helpers. Keep Remotion optional. Convert frame index to seconds once. Define end-exclusive cuts, audio trim, fades and caption-safe bounds. Pin seeds, fonts and assets before rendering.
- Produce a cover and a 10-second clip from the same source. Compare the cover to the selected frame. Test 24, 30 and 60 fps, seeking in reverse, silent export and rendering without network access.

### P2.2 · An optional scene document

Start with one poster and one interactive panel. Validate before rendering. A proposed minimal document follows.

```json
{
  "version": 1,
  "surface": "artwork",
  "preset": "square",
  "material": "paper",
  "palette": "village",
  "assets": { "hero": "asset:village" },
  "children": [
    { "type": "AssetSlot", "asset": "hero", "fit": "cover" },
    { "type": "DisplayText", "text": "Honeyhill", "position": "bottom" }
  ]
}
```

Support app, game UI, artwork, video, spatial, AR and VR through versioned capability lists. Use allowlisted nodes, named action bindings supplied by the host, local asset IDs and bounded depth, node count, image size and duration. Reject unknown fields, executable strings and undeclared network access. Return errors with a JSON path, explanation and suggested correction. Add migrations and a React escape hatch. Compare the schema and direct React on the same tasks before expanding the format.

### P2.3 · Audit and repair

Expose search_recipes, get_schema, validate_scene, render_preview and audit_scene incrementally. Share validation with a proposed CLI. Return rule ID, severity, location, evidence and a small suggested patch. Check duplicate kit implementations, hardcoded colors, missing providers or fonts, clipping, contrast, focus, hit area, frame drift, draw calls and XR reach. Treat stylistic suggestions as warnings. Only apply reversible mechanical changes on request. Rerender, diff and stop after two failed repair passes.

**P2 gate.** Validate old and current documents, compare direct React and schema output, reproduce exports and publish the quality and token scorecard. Keep adapters optional. If a new path underperforms, disable its skill routing and retain the last passing examples.

## Optional platforms and Goozz Studio

Keep React DOM for web UI, React Three Fiber and WebXR for spatial experiences, and the frame clock for artwork and video. Agents request a recipe and a target. Resolve assets, tokens, fonts, interactions and scene units once, then load only the selected adapter and its instructions. Return explicit capability gaps before generation. Never silently replace an interactive control with a picture.

### Trial A · One in parallel with P0.2

Once P0.1 captures the baseline, spend up to five engineering days on [the One trial](platforms.md#one-trial). Reuse the habit dashboard brief and ten controls. Start with One web, then iOS and Android. Compare against the current Vite consumer. Log setup and repair tokens, unsupported CSS, accessibility, input and device performance. Repeat with the verified P0.3 recipe before recommending native adoption.

Promote a platform to an optional example only if nine of ten controls work unchanged, every critical flow passes, the visual rubric passes and total agent tokens fall by at least 20% against equivalent separate web and mobile examples. Record untested devices explicitly. If the trial fails, keep the web recipe and publish the incompatibilities. Defer 3D, XR and video migration to independent evidence.

### Trial B · Goozz Studio with GPUI after P2.2

First build a small web editor fixture using the P1 workspace, P2.1 composition and P2.2 document. Start [the GPUI trial](platforms.md#gpui-trial) only with a maintenance owner and a measured web bottleneck or a concrete Rust desktop requirement. Limit the experiment to five engineering days.

| Studio workflow | Acceptance example |
| --- | --- |
| Visual scene editor and asset browser | Select a licensed asset from 1,000 thumbnails, place it and reorder layers. |
| Material editor and artwork designer | Switch Plastic to Paper, adjust typography and check the same crop in square and portrait. |
| Animation timeline | Scrub a 10-second composition and reproduce a selected frame in the existing exporter. |
| AI-assisted preview | Preview a validated change, inspect its diff, accept or reject it and undo an accepted edit. |

Prototype only the grid, inspector and scrubber in Rust during the trial. The full workflows above define the product direction if the trial passes. Round-trip the same document through both editors without losing IDs, asset references, timing or unsupported fields. Preserve unsupported nodes as read-only. Keep preview edits local until accepted.

Compare p95 input-to-paint and peak memory on the same hardware. Proceed to a separate desktop companion only with at least a 30% improvement in one measure, no critical fidelity or accessibility regression and an accepted maintenance budget. Otherwise retain the web editor. The npm consumer must never require a Rust or One toolchain.

## Release discipline

Each implementation PR records an owner, dependency, fixture, measured delta, screenshots when visual, rollback and docs impact. Follow [CONTRIBUTING.md](../../../CONTRIBUTING.md), including registry, Spatial collection, package checks and the PR template. Keep proposed APIs out of public installation examples until published. Regenerate skill references, MCP data and examples from one versioned source. Track any duplicate setup or failed recipe as a regression case.
