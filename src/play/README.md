# Goozz Play (`src/play/`)

The "Made with Goozz" store: a game-store style showcase of the finished games, apps and films made with Goozz UI (the library pieces they are made from are listed in the docs, at `/showcase`), with its own layout (no docs
header, sidebar or table of contents). Today it ships inside the docs build at **www.goozz.io/play/**; it is written so it can
move to **play.goozz.io** with little work.

## What is in the folder

| Path | What |
| --- | --- |
| `config.ts` | **The one place** that knows `PLAY_BASE` (`"/play"` today), the docs origin (`DOCS_ORIGIN`) and the helpers `playHref`, `playUrl`, `playFileUrl`, `docsUrl`. Links to the docs are absolute (`https://www.goozz.io/...`). |
| `fullscreen.ts`, `pages/PlayerPage.tsx` | The in-store player, `/play/<id>/play`: a Goozz `GameShell` with Back, the title, a sound switch, a fullscreen switch and the collection chip, around the docs example of the item (one source: `data/source.ts` loads it with `example()`). `fullscreen.ts` is the dependency-free controller: native Fullscreen API on the document element (so dialogs and sheets in portals stay visible), else a fixed full-viewport layout with the page scroll locked (iPhone Safari). The Play button requests fullscreen. A direct visit shows Start. During play, the desktop toolbar returns on hover or keyboard focus. Phones use a single floating menu. Launch rewards appear in the stage and ignore pointer input. |
| `PlayApp.tsx`, `router.tsx` | The store's shell (top bar, footer, toasts) and its own tiny router. It knows nothing about the docs router. |
| `pages/`, `components/` | Store home, item page, collection, How to use Goozz; hero carousel, shelves, tiles, covers. |
| `data/inventory.ts` | The inventory: the store's items (8: four games, one app and three films) and the library pieces the docs' `/showcase` lists (13), built from the repo's real routes and data. Every item maps to a route, a source path and verified code samples (`tests/play-inventory.test.mjs`). |
| `data/source.ts` | **The only file that imports the docs site's data** (`@/docs/content`, fonts, the agent prompt, the icon count). |
| `data/progress.ts`, `progress.tsx` | Collecting, achievements, rank, the chest (localStorage key `gz-play`, this device only). |
| `data/howto.ts` | Install paths, quest steps and code samples of How to use Goozz. |
| `play.css` | All the store's styles, scoped to `.play`, written with the kit's `--gz-*` tokens. |
| `art/` | `manifest.json`: which art files exist, with their alt text (written by `scripts/launch-shots.mjs --store`). |

Prerendering (`scripts/prerender.mjs`) writes one HTML page per route (player routes too, `noindex` and left out of the sitemap with a reason, `sitemapExclusions()` in `scripts/agent-files.mjs`), `play/catalog.json` and `play/catalog.md` (generated from the
same data), a sitemap entry per page and a store section in `llms.txt` / `llms-full.txt`.

## Art

Every capsule and featured backdrop in `public/play/art/` is **made from the real products**, never by an image model, and listed in
`art/manifest.json`. `scripts/launch-shots.mjs --store` (the `launch-shots` skill, `.claude/skills/launch-shots/`) mounts each game or app
alone on the dev-only harness `shots.html` (the same docs example the player at `/play/<id>/play` runs), plays it for a few seconds so the
shot is mid-game (crops growing and coins, cards turned up, moles up and a score, the 3D pump through WebGL), screenshots it and composes
the capsule in the launch-shots slide style: a short headline with one highlighted phrase, the screenshot in a browser frame, a floating
real kit piece and the village path.

| Files | Size | What |
| --- | --- | --- |
| `<id>.webp`, `<id>@2x.webp`, `<id>@3x.webp` | 616x353, 1232x706, 1848x1059 | The capsule. `art.ts` gives them as a `srcSet` with width descriptors and each place sets `sizes`, so the item page (about 940 CSS px) gets the 1848 px file on a 2x screen. |
| `<id>-hero.webp`, `<id>-hero@2x.webp` | 1920x620, 3840x1240 | The featured carousel's backdrop (pump station, tiny farm, launch film, Aegon film): the slide's scenery in the item's palette, with no text and no second screenshot, because the title card and the capsule cover it. |
| `aegon-film-poster.jpg` | 1280x720 | The Aegon film's own YouTube thumbnail, unchanged: the film's poster (`AEGON_VIDEO.poster`). |

The films use real frames: the Paper film's capsule is a frame of `public/media/goozz-ui-paper.mp4` (ffmpeg), the launch film's is a
Remotion still of its composition (`video/`, `GoozzLaunch`; the film itself is only on YouTube), and the Aegon film's is the card of its
YouTube thumbnail. The art inside the games (soil, moles, card backs) is the kit's own illustration set (`public/art/<material>/`),
shown as the games show it. An item without a manifest entry draws a styled fallback made of those illustrations, so the store never
shows a hole. Redo the art with no code change:

```sh
node scripts/launch-shots.mjs --store                    # every item; or: --store --only tiny-farm
```

Look at every image before committing it: a blank 3D frame means the wait was too short. The Aegon film's length and upload date
are not known, so the page's `VideoObject` has neither (no `duration`, no `uploadDate`).

## Moving to play.goozz.io

1. **Hosting.** Either a separate GitHub Pages repo (a `CNAME` file with `play.goozz.io`) or Cloudflare Pages. In the Cloudflare zone
   `goozz.io` add a `play` CNAME record to the host (the owner does the DNS; nothing in this repo touches it).
2. **Config.** In `config.ts` set `PLAY_BASE = ""` and `PLAY_ORIGIN = "https://play.goozz.io"`. `DOCS_ORIGIN` stays. Paths of the
   art (`art.ts`) and `playHref` follow `PLAY_BASE`; move `public/play/art/` to `public/art-play/` or point `ART_BASE` at it. The kit
   illustrations the covers use (`/art/<material>/`) come from `public/art/`: copy that folder or use `docsUrl`.
3. **Entry.** Add an entry that mounts the store alone: an `index.html` with `<div id="root">`, and
   `createRoot(root).render(<PlayApp path={window.location.pathname} />)` (`PlayApp` takes the full path). Add `@/styles/index.css`
   to it (kit CSS) and keep the inline theme script of the docs `index.html` so the saved material and palette apply before paint.
4. **Data.** Replace `data/source.ts` with a copy of the data it reads (demos, blocks, fonts, sections, the agent prompt, the icon
   count), or keep the monorepo and add a second Vite entry. `HowToPage` and `ItemPage` borrow `CodeBlock` and `PaperRuntime` from
   `src/docs/site/`: copy those two files (and the `.doc-code` rules of `docs.css`) or keep the import.
5. **Prerender.** Reuse the "Goozz Play" block of `scripts/prerender.mjs` for a store-only build; `playRoutes()` lists the routes.
6. **Redirects.** Once live, make `www.goozz.io/play/*` point at the new host (a static redirect page per route, or a Cloudflare redirect rule).
   `playUrl()` becomes the canonical URL on its own once `PLAY_ORIGIN` changes.
7. **Docs side.** The docs top-nav item "Made with Goozz" (`src/docs/site/site-nav.ts`) and the footer link use `PLAY_BASE`; point them at
   `PLAY_ORIGIN` when the host changes. The store sets no analytics: `src/main.tsx` skips analytics on store paths.
