# Installing Goozz UI

Every command below is from the docs (https://framework.solo.engineer/goozz-ui/docs/installation/). Use the project's
package manager (from the lock file) for every install.

## Before and after

1. Read `package.json`, the lock file and the config files. Note the React version, the framework (Next.js App Router
   or Pages Router, Vite, Remix / React Router, Astro), Tailwind CSS v4 or not, and whether `components.json` exists.
2. Monorepo (`pnpm-workspace.yaml`, `"workspaces"`, `turbo.json`, `nx.json`): install and run in the workspace package that owns the app.
3. Baseline: run the `build`, `test` and `typecheck` scripts that exist in `package.json`. With no `typecheck` script,
   run `npx tsc --noEmit` only when `tsconfig.json` exists. Do not invent scripts or add TypeScript.
4. Install, then run the same scripts again. A failure counts as yours only if it is new.

## Path A: shadcn registry (components.json and Tailwind CSS v4)

```
npx shadcn@latest add goozz-ui/goozz-ui/goozz-theme goozz-ui/goozz-ui/button
```
Then install `@0xtrou/goozz-ui` (it ships the Goozz Paper font files) and add to the global CSS file:
```
@import "@0xtrou/goozz-ui/fonts.css";
@import "<relative path to the goozz.css the CLI wrote, usually styles/goozz.css>";
```
No registries entry in `components.json` is needed. The source is copied into the repo, so never overwrite files that
differ locally; on a conflict, stop and ask. goozz.css also defines shadcn-style variables (`--background`, `--primary`,
...): in an existing app keep the imports with the file's other `@import` lines at the top, so the app's own `:root`
values come later, and check the existing screens afterwards.

More components: `npx shadcn@latest add goozz-ui/goozz-ui/<name>` (for example `game-shell`, `inventory`,
`knob`, `gauge`, `sound`, `sonner`, `tooltip`, `spatial-button`). `get_install_command` of the MCP server builds it.

## Path B: npm package (React 18 or 19, Tailwind optional)

Install `@0xtrou/goozz-ui`, then in the root entry file (Vite `src/main.tsx`, Next.js App Router `app/layout.tsx`,
Pages Router `pages/_app.tsx`, Remix / React Router `app/root.tsx`):
```
import "@0xtrou/goozz-ui/fonts.css";
import "@0xtrou/goozz-ui/styles.css";   // on Tailwind CSS v4: "@0xtrou/goozz-ui/goozz.css" instead
```
`styles.css` has no Paper skin and sets a zero-specificity body baseline (the app's own body rules win); `goozz.css`
includes Paper and sets nothing on body. For Paper with `styles.css`, also import `@0xtrou/goozz-ui/paper.css`.
Spatial needs the optional peers `three`, `@react-three/fiber` and `@react-three/xr`.

## Path C: CSS only

```
<link rel="stylesheet" href="https://unpkg.com/@0xtrou/goozz-ui/dist/fonts.css" />
<link rel="stylesheet" href="https://unpkg.com/@0xtrou/goozz-ui/dist/goozz.css" />
<button class="gz-button gz-button--reward">Harvest</button>
```

## Next.js App Router: "use client"

Check before adding any directive. The npm package's component files start with `"use client"` (the library build adds
it to `dist/components/*`; open `node_modules/@0xtrou/goozz-ui/dist/components/ui/button.js` to confirm). The shadcn
registry's source files do not carry it (check the top of the copied `components/ui/button.tsx`): import the copies,
and providers such as `Toaster`, `TooltipProvider` and `GoozzSoundProvider`, only from a file that starts with
`"use client"`. Other frameworks need nothing.

## Sound, toast, tooltip

- `GoozzSoundProvider`: B `import { GoozzSoundProvider } from "@0xtrou/goozz-ui"`; A `from "@/components/ui/sound"`.
- `<Toaster />` once at the root (B from `@0xtrou/goozz-ui`; A add `goozz-ui/goozz-ui/sonner`, then
  `import { Toaster } from "@/components/ui/sonner"` and `toast` from `sonner`).
- `<TooltipProvider>` around the root (B from `@0xtrou/goozz-ui`; A from `@/components/ui/tooltip`).
