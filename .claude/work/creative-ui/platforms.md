# Platform decision for One and GPUI

**Proposed decision · 2026-12-16** · [Roadmap](plan.md) · [Shared benchmark](benchmark.md)

Keep React DOM, React Three Fiber and WebXR as the supported path. Evaluate One first as an optional host for a small 2D app. Defer GPUI implementation until a concrete Rust desktop tool needs it. Neither trial changes the npm entry points, release schedule or required toolchain.

This is a source and documentation review. No native app, comparative GPU benchmark or device compatibility result is claimed.

## Evidence and fit

| Dimension | One | GPUI |
| --- | --- | --- |
| Programming model | HTML, CSS and React on web, with a portable subset driving native views. Test the actual consumer before promising compatibility. | Rust views and GPU drawing. React components, hooks, CSS selectors and DOM event handlers require separate implementations. |
| Best first product | A cozy dashboard shared between browser and phone. | A desktop artboard, timeline editor or local preview utility with measured interaction bottlenecks. |
| Reusable inputs | Public React examples where supported, tokens, assets, pure state modules and fixtures. | Serialized tokens, assets with redistribution rights, layouts, scene fixtures and interaction tests. |
| Graphics | One offers its own drawing, shader and 3D APIs. Coverage differs across platforms. | Native GPU UI and a browser path via WebAssembly. A web build still needs a Rust renderer. |
| Cost to agents | Could reduce duplicated app code if the same recipe passes on each host. Count all compatibility wrappers and build repairs. | Adds Rust concepts and build dependencies to every task that targets GPUI. Keep those instructions outside the default skill. |
| Risk | One reports alpha status. Portable styling, third-party libraries, overlays and platform coverage need testing. | Separate component behavior, text metrics, accessibility, input, packaging and release maintenance. |

The current [Spatial demo stage](../../../src/docs/spatial/demo-stage.tsx) coordinates browser accessibility, Canvas and XR placement. The [glass stylesheet](../../../src/styles/glass.css) and [paper stylesheet](../../../src/styles/paper.css) rely on browser paint behavior. In the baseline, 19 of 78 top-level UI TSX files matched at least one of `window.`, `document.`, `getBoundingClientRect`, `ResizeObserver` or `createPortal`. The scan is a triage list. Guarded code may be portable, and transitive dependencies can introduce additional constraints.

<a id="one-trial"></a>

## Trial A · One

Timebox the first experiment to five engineering days after P0.1. Use a separate consumer pinned to the tested One, Bun, React and Goozz versions. Keep the reference Vite project unchanged.

1. Run the same npm dashboard recipe in Vite and One web. Verify a single React instance, CSS order, fonts, themes, hydration, portal targeting and production bundle. Record import or peer failures before adding any adapter.
2. Run `one check` and classify findings for Button, Card, Slider, Input, Dialog, Tooltip, Progress, DataTable, GameShell and Inventory. Cover keyboard, touch, focus return, safe areas, text input, scroll containment and reduced motion. Test Plastic first, then Paper and Liquid Glass. Record exact substitutions.
3. Build iOS first and Android next. Run the same flows on at least one real device per claimed platform. Capture latency, cold start, frame pacing, accessibility output, token cost, changed lines and unsupported styles. Compare against the web reference using the same assets.
4. Isolate optional graphics experiments. Try a seeded 2D effect and one textured mesh before considering any 3D work. Record differences in camera, shaders, picking and capture. Keep R3F, WebXR and frame export on the existing path until each can pass its own fixtures.

**Proceed** with an optional example if at least nine of ten controls work unchanged, every critical flow passes, visual scores meet the shared rubric and the recipe uses at least 20% fewer tokens than maintaining equivalent separate web and mobile examples. Publish individual platform results. A web-only pass earns a web example. If native needs a new control library, stop the port and document only reusable tokens and state.

<a id="gpui-trial"></a>

## Trial B · GPUI

Start only when an editor workload misses its frame budget after profiling and optimizing the current renderer, or a named consumer requires a Rust desktop UI. Allocate a separate five-day prototype. A native product sponsor must own ongoing releases.

1. Export a versioned, read-only JSON subset with colors, typography, spacing, radii, asset references, scene units and action IDs. Preserve the original token source of truth. Check font and asset licenses.
2. In a separate Rust project, implement a selectable asset grid, inspector and timeline scrubber using the same fixtures as the web editor. Pin matching GPUI and platform dependencies. Do not require Rust to install Goozz UI.
3. Replay identical scrolling and scrubbing traces over 1,000 thumbnails on the same machine. Record p50 and p95 input-to-paint, peak memory, cold start, visual scores, keyboard and assistive technology coverage, build time, generated code and repair tokens.
4. Consider a desktop companion only if p95 latency or peak memory improves by at least 30% without a critical accessibility or fidelity regression and the team accepts the maintenance cost. Otherwise archive the trial. Do not infer AR, VR or offline video support from GPU acceleration.

## Evidence to retain

For either trial, publish versions, reproducible commands, hardware, raw benchmark rows, paired captures, incompatibilities and the go or stop decision. Remove the optional consumer to roll back. Revisit after material platform changes or a new product constraint. Treat vendor benchmarks as hypotheses until the Goozz fixtures reproduce them.

## Primary references

- [One platform and tooling status](https://onestack.dev/docs/status)
- [One programming model and runtime](https://onestack.dev/docs/faq)
- [One graphics and 3D](https://onestack.dev/docs/guides-graphics-and-3d)
- [GPUI architecture](https://gpui.rs/)
- [GPUI browser target](https://gpui.rs/docs/platforms/web/)
