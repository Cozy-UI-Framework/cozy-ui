# Benchmark for agent cost and output quality

[Roadmap](plan.md) · [Platform trials](platforms.md)

## Measured documentation baseline

Snapshot [c573b93](https://github.com/goozz-ui/goozz-ui/tree/c573b93), 148 component pages including 75 Spatial pages. Count the text payload with `gpt-tokenizer@4.1.2` and `o200k_base`. This estimates documentation cost only. A smaller response could still force more follow-up calls.

| Request | Full page | Through props |
| --- | ---: | ---: |
| Button | 1,175 | 252 |
| Inventory | 5,537 | 712 |
| DataTable | 8,460 | 876 |
| GameShell | 12,083 | 1,720 |
| SpatialButton | 4,657 | 1,024 |
| SpatialInventory | 24,610 | 4,324 |
| Sum of individual page counts | 706,272 | 129,263 |

The full list response measured 14,715 tokens. A space-separated slug list measured 358 and omitted all descriptions. Trimming each page before Example or Source reduced the sum by 81.7%. It still leaves long prop tables. Compare like with like by keeping all headings, setup and props in the shorter sample.

Reproduce in a disposable directory with Node and the pinned tokenizer installed. Supply the path to the checked-in [MCP snapshot](../../../packages/goozz-ui-mcp/data.json) as the first argument to this CommonJS script.

```js
const { encode } = require("gpt-tokenizer/encoding/o200k_base")
const { components } = JSON.parse(require("node:fs").readFileSync(process.argv[2], "utf8"))
const count = text => encode(text).length
const rows = components.map(({ slug, markdown }) => ({
  slug, full: count(markdown),
  throughProps: count(markdown.split(/^### (?:Example|Source)\b/m)[0])
}))
console.table(rows)
for (const key of ["full", "throughProps"])
  console.log(key, rows.reduce((sum, row) => sum + row[key], 0))
```

The Example section on all 148 pages contained an internal `@/` path. Of those, 81 referenced `@/docs/`. This is a portability risk for npm consumers. A shadcn project may deliberately define its own alias. Use consumer compilation to determine actual failures.

## Thirty fixed briefs

Use the first row in each group as the smoke suite. Supply the same permitted images, fonts, records and initial state to each run. Freeze an equivalent Vietnamese brief for each English brief before testing. Reserve IDs ending in 5 or 0 for release evaluation and keep their solution code out of the recipe index.

| ID | Brief | Required observation |
| --- | --- | --- |
| 01 | Make a weekly habit dashboard with a friendly empty state. | Add a habit and complete today by keyboard. |
| 02 | Build a narrow spending tracker with a monthly chart. | Long currency and category labels fit. |
| 03 | Create a shop workspace with a resizable inspector. | Collapse and restore without losing selection. |
| 04 | Design a plant journal in Paper with reminders. | Vietnamese text remains legible in light and dark. |
| 05 | Build a searchable order table with a command palette. | Filter, select, close and restore focus. |
| 06 | Make a landscape racing HUD with drift and steering. | Two touches work while the camera moves. |
| 07 | Create a paper duel with three moving scenery planes. | Pan both ways with no visible seams. |
| 08 | Show an inventory and a rare reward. | Claim once and restore focus. |
| 09 | Build a simulation console with live telemetry. | Pause updates and retain the selected gauge. |
| 10 | Add an accessible game pause and settings menu. | No input reaches the game while paused. |
| 11 | Create a square paper village poster with a title. | 1080² output matches the chosen crop. |
| 12 | Adapt a cover to a vertical story. | Keep subject and title inside safe bounds. |
| 13 | Export a transparent sticker with a ribbon. | No unwanted matte at alpha edges. |
| 14 | Build a store capsule with a game screenshot. | Text remains readable at 616×353. |
| 15 | Compose a 4K wallpaper from layered artwork. | Export at exact dimensions without missing assets. |
| 16 | Render a 10-second product reveal at 30 fps. | Exactly 300 frames with a repeatable cut. |
| 17 | Animate an infographic with a caption track. | Captions remain clear of metrics. |
| 18 | Build a paper page transition at 24 fps. | Seeking reproduces the tear edge. |
| 19 | Make a silent looping toy animation. | Seam matches without a duplicate end frame. |
| 20 | Render a 60 fps trailer with a beat-synced end card. | Verify event frame and audio offset. |
| 21 | Build a desktop toy product viewer with a paint selector. | Orbit, reset and change material. |
| 22 | Create a lit miniature village with weather. | Low quality retains legible labels. |
| 23 | Show a Spatial inventory in a small room. | Ray, keyboard and DOM mirror agree. |
| 24 | Build an orbiting 3D metrics panel. | Occlusion and focus remain predictable. |
| 25 | Mix a 3D scene with a fixed DOM toolbar. | Dragging a control does not orbit the camera. |
| 26 | Place an AR control panel on a table. | Confirm placement and reposition on demand. |
| 27 | Preview artwork on an AR wall. | Recover after tracking loss or explain fallback. |
| 28 | Build a VR wrist menu with a recenter action. | Select by ray and supported hand input. |
| 29 | Build a seated VR dashboard with readable labels. | Controls stay in reach after recentering. |
| 30 | Enter XR from a desktop product viewer. | Denied entry and exit preserve selection. |

## Protocol and release targets

Run baseline and candidate in fresh projects with the same model revision, system prompt, tools, sampling settings and per-task cap. Alternate the order. Use three runs per brief per language per variant. Save initial output, final patch, raw usage, tool calls, wall time, repair count, screenshots and failure reason. Include unsuccessful runs and timeouts. Report cold and cached runs separately. Do not count the same tool response twice in billed usage.

| Measure | Proposed promotion gate |
| --- | --- |
| Discovery | Median framework context under 2,000 tokens on the six smoke tasks. Publish p95 and tool calls. |
| End-to-end cost | At least 70% reduction in median paired total input plus output tokens versus baseline. Report per group and all attempts, including failures. |
| First build | At least 95% compile before any repair. Missing packages or private imports fail. |
| Reuse | At least 90% of predefined eligible UI needs use a public component or recipe. Exclude domain logic. |
| Responsive | At least 98% of applicable captures pass clipping, overlap and overflow checks. No unreachable primary action. |
| Repeatability | Re-render all sampled frames in shuffled order on a pinned host. Require identical hashes for deterministic fixtures. Document GPU variance separately. |
| Runtime | Target 60 fps desktop, at least 30 fps mobile with a 60 fps high tier. Measure p95 frame time, memory, draw calls and dropped frames after warm-up over 60 seconds. XR must fit the selected headset refresh budget. |

Record the actual hardware, browser, renderer, resolution, DPR and thermal state before setting a result. Capture 390×844, 568×320, 844×390 and 1280×800 where applicable. Check Village and Lantern at minimum. Exercise focus, contrast, touch, host isolation and reduced motion. Separate simulator, physical mobile and headset scores. Unavailable hardware is unverified.

Two reviewers score randomized output pairs from 1 to 5 on hierarchy, material consistency, typography, composition and motion or static finish. A 1 blocks use, a 3 is usable with visible defects, a 5 is ready to publish. Require a mean of at least 4, no criterion below 3 and no decline against the baseline within any group. Resolve differences of two points or more with a third review. Fail missing interactions, inaccessible primary actions, wrong output dimensions and lost state before averaging scores.

Publish one row per task and variant with the denominator, median, p95, pass count and linked evidence. If compact lookup saves tokens but raises repair cost or reduces quality, retain the richer response for that task and rerun it.
