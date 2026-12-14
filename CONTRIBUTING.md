# Contributing to Goozz UI

Thanks for helping! Bug reports, component ideas and pull requests are all welcome.

## Issues

Use the templates when you [open an issue](https://github.com/goozz-ui/goozz-ui/issues/new/choose):

- **Bug report**: the component, what happened vs what you expected, steps to reproduce (a CodeSandbox or StackBlitz link helps a lot), your browser, framework and versions.
- **Feature or component request**: the problem it solves, a proposed API, and alternatives you considered.

## Pull requests

1. Fork, then branch from `main`.
2. `pnpm install`, then `pnpm dev` for the docs at http://localhost:5173/.
3. Follow the [component rules](#adding-a-component) below.
4. Before pushing: `pnpm build && pnpm contrast && pnpm test`.
5. Open the PR and fill in the template. A check reads it:
   - **Title** in [Conventional Commits](https://www.conventionalcommits.org/) form: `fix(slider): thumb jumps on touch`, `feat(data-table): column resizing`, `docs: …`. Add `!` for a breaking change.
   - **Summary** of what changes and why.
   - **Type of change**: tick at least one.
   - **Bug fix** → link the issue (or write “no issue”), steps to reproduce, root cause and the fix.
   - **New component or feature** → what it adds, why, and the API.
   - **Visual, motion or component change** → screenshots, before and after, at 390 px and 1280 px, light and Lantern (dark).
   - **Breaking change** → what breaks and how to migrate.
   - **Checklist**: `pnpm build` and `pnpm contrast` ticked at least.

Run the same check locally: `PR_TITLE="fix(slider): …" pnpm check-pr path/to/description.md`.

## Git hooks

`pnpm install` also installs [Husky](https://typicode.github.io/husky/) hooks, so a problem is caught before it reaches GitHub:

- `commit-msg`: the commit subject follows the same Conventional Commits rule as the PR title. Git-written merge and revert commits are let through.
- `pre-commit`: `pnpm contrast` and `pnpm test`.
- `pre-push`: `pnpm typecheck` and `pnpm build:package`.

The hooks are wired by the `prepare` script, which runs when `pnpm install` changes something. In a checkout that was already up to date, run `pnpm prepare` once. To skip the hooks for one commit, use `--no-verify`; to switch them off for a shell, set `HUSKY=0`.

## Project layout

| Path | What |
|---|---|
| `src/tokens/tokens.json` | Source of truth: base tokens and the five palettes. |
| `src/styles/components.css` | Component skins and motion as plain classes (`gz-button`, `gz-card`, …). |
| `public/r/goozz.css` | Generated: tokens + skins in one file, what users install. |
| `src/components/ui/` | The components (shadcn APIs). |
| `src/docs/` | The documentation site. |
| `registry.json` → `public/r/*.json` | shadcn registry, built by `shadcn build`. |
| `scripts/` | Tokens, contrast check, prerender (SEO), logo and social card, `xr-check.mjs` (`pnpm xr`). |
| `scripts/agent-files.mjs` | robots.txt, sitemap.xml, the facts block of llms.txt and the audit of everything an AI agent reads (run by `pnpm build`; tests in `tests/agent-files.test.mjs`). |
| `packages/goozz-ui-xr-emulator/` | An emulated Meta Quest (IWER) as `navigator.xr`, for tests and apps; the kit never imports it. |

**Paper material.** `src/styles/paper.css` is the skin (CSS only, `data-material="paper"`). `src/paper/` is the painter that draws it (`@goozz-ui/ui/paper`; `painter.ts` and `motion.ts` touch the DOM only inside functions, `react.tsx` is the hook). The painter must not import three.js, and `tests/paper-package.test.mjs` checks that.

## Develop

```bash
pnpm install
pnpm dev        # docs at http://localhost:5173/
pnpm build      # tokens, registry, type check, static site with prerendered pages in dist/
pnpm contrast   # WCAG AA check for every palette
pnpm test       # unit tests (dependency-free: no node_modules needed) and the PR template checks
pnpm spatial:collect  # after a change under src/spatial: the index, the registry and the READMEs
pnpm build:package  # the npm package in packages/goozz-ui/dist
pnpm xr         # after pnpm build: an emulated Quest enters VR and AR on a docs page (see PLAYBOOK section 16)
```

Releases are cut from a maintainer machine or container, not CI: bump `packages/goozz-ui/package.json` (and `packages/goozz-ui-icons` or `packages/goozz-ui-mcp`, with its `server.json`, if it changed), commit, then run `NPMJS_API_KEY=... pnpm release`. It checks, builds, publishes any version not yet on npm (`@goozz-ui/icons` first, as `@goozz-ui/ui` depends on it) and pushes the `vX.Y.Z` tag. npm may hold a new version as a staged package until a maintainer approves it with 2FA.

The docs deploy by hand, never on push. The workflow `.github/workflows/pages.yml` runs only on `workflow_dispatch`: after your PR is merged, trigger it with `gh api -X POST repos/goozz-ui/goozz-ui/actions/workflows/pages.yml/dispatches -f ref=main` (or `npm run deploy`, which does the same and waits for the run). It publishes `dist/` to the `gh-pages` branch, served at https://goozz-ui.github.io/goozz-ui/ and proxied at https://www.goozz.io/ by a Vercel rewrite in the `solo-framework` project. `npm run deploy:check` diffs the live setup against `deploy/production.json`.

## What agents read (llms.txt, Markdown twins, sitemap, robots)

`scripts/prerender.mjs` writes `llms.txt`, `llms-full.txt`, a Markdown twin of every indexed page (`<path>.md`, `/index.md`, `/play/<id>.md`),
`sitemap.xml`, `robots.txt` and `/play/catalog.json` + `catalog.md` from the same data the pages render from. Nothing in them is typed
twice: counts are `components.length`, the icon data and the store inventory, versions are read from each `package.json`, and the facts block
of `llms.txt` comes from `factsMarkdown` in `scripts/agent-files.mjs`. At the end of every build the same file's `auditAgentFiles` checks
what was written (every page in the sitemap and in `llms.txt`, every link resolving, counts and versions, twins that keep their code, the
icon tint sentence, the catalog against the store, no blocked crawler, no rating in JSON-LD) and fails the build on drift. A page that must
stay out of the sitemap goes in `SITEMAP_EXCLUDED` with its reason, and is `noindex`. A hand-written document that states a count (the
icon count in the README, the skill and the icons README) carries an `<!-- icons:count:start -->` marker that `pnpm spatial:collect` writes.

## Adding a component

1. Write it on a Radix primitive in `src/components/ui/`, following shadcn's API.
2. Style it as a `gz-<name>` block in `src/styles/components.css`, using only `--gz-*` variables. Raised blocks use `background: var(--gz-shadow-plastic), <face>` and the `rim, bevel, wall, outline, contact` shadow stack; wells use `--gz-shadow-well`. Animate `translate`, `scale` and `rotate`, not `transform`.
3. Add it to `registry.json`, and to `src/docs/content.ts` with examples in `src/docs/examples/`.
4. `pnpm build && pnpm contrast`, then check it at 390 px.

## Adding a Goozz Spatial component

A Goozz Spatial component (`SpatialButton`, `SpatialProgress`, `SpatialTooltip`, …) is the 2D one drawn in depth, for
3D, VR and AR scenes. The full recipe, with the parts to assemble from and the samples to copy, is
[`src/spatial/PLAYBOOK.md`](src/spatial/PLAYBOOK.md). What it comes down to:

1. The 2D rule is the source. Every number, colour, shadow and duration comes from `.gz-<name>` in `src/styles/components.css`
   and `glass.css` and `paper.css`, through `src/tokens/tokens.json`: read it in a test with `tests/kit-css.mjs`, and at run time
   through `cssColor`, `cssShadows`, `cssGradient` and `paintGradient` with the `read` of `useGoozzSpatialTheme`. Nothing
   is designed in 3D and nothing is retyped by hand.
2. A component assembles `SpatialSurface`, `SpatialText`, the layout functions and the parts of the foundation, and
   decides no look of its own: no colour literal, no gradient, no canvas, no three.js material of its own
   (`tests/spatial-boundary.test.mjs`). Every list is a `SpatialList` in a `SpatialScroller`, from its first row.
3. A component is four files: `src/spatial/components/spatial-<name>.tsx` (with a pure `<name>-state.ts` beside it when
   there is arithmetic), its page in `src/docs/entries/`, its demo in `src/docs/examples/`, and
   `tests/spatial-<name>.test.mjs`. Then `pnpm spatial:collect`, which writes the index, the registry and the READMEs:
   those are never edited by hand.
4. The tests run in CI without `node_modules`, so a test imports only dependency-free `.ts` modules
   (`tests/dependency-free.test.mjs` names the chain when one reaches a package). A module that needs three or react
   keeps it apart from its pure part, as `paint.ts` is apart from `texture.ts` and `fonts.ts`.
5. Gates, in order: `pnpm spatial:collect`, `pnpm typecheck`, `pnpm test`, and `pnpm build` before a pull request. No
   dependency is added, and nothing in `src/spatial` imports drei.
6. To check a change in VR and AR without a headset, run `pnpm build && pnpm xr`: an emulated Meta Quest 3 enters both
   sessions on the Spatial Button page and the screenshots land in `xr-shots/` (PLAYBOOK section 16).


By contributing you agree that your work is released under the [MIT license](LICENSE).
