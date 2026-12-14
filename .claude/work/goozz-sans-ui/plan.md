# Plan: Goozz Sans in Goozz UI (record)

Single implementer, 2026-12-14. Conviction: `conviction.md` (binding).

1. **Fonts.** `src/fonts/GoozzSans{Text,Display}-<Weight>.woff2`, subset with fontTools to Goozz Paper's exact cmap
   (496 code points), all layout features, name table kept; `src/fonts/OFL-GoozzSans.txt`. Verify cmap size and
   shaping (Vietnamese stacked marks, `zero`) with uharfbuzz. Budget: if Text 9 + Display 9 add more than about 1 MB,
   ship Text 9 + only the Display weights the display token uses.
2. **CSS + package.** `src/styles/fonts.css` registers Goozz Sans Text / Display next to Goozz Paper;
   `scripts/pack-assets.mjs` copies the new files and writes the same faces into `dist/fonts.css`, and checks them.
3. **Tokens.** `font.family` = `"Goozz Sans Text", ui-sans-serif, system-ui, sans-serif`; new `font.family-display`
   = `"Goozz Sans Display", "Goozz Sans Text", …`. `paper.css` sets both to the Goozz Paper stack under
   `[data-material="paper"]`. Glass inherits Plastic. Display family on docs h1/h2/hero and component titles at 24px+.
4. **Spatial.** `tokens.font.family` default becomes the Sans stack; add a paper family and pick it where spatial
   already branches on the paper material. Tests follow (Paper assertions stay where Paper is meant).
5. **Docs font kit.** `FontFamily` gains optional optical sizes (Text, Display); `goozz-sans` entry first, full TTF +
   WOFF2 downloads + OFL in `public/fonts/goozz-sans/`, `pnpm fonts:pack`; credit line; reserved name empty handled.
6. **Prose.** README, package README, skills, agent prompt, Materials / Installation / Introduction pages,
   THIRD_PARTY_NOTICES (Goozz Sans section), regenerated MCP data and `public/r/*`.
7. **Gates** in the order of the brief, then Playwright screenshots (390 / 1280, light / dark, plastic / glass / paper,
   font page, Vietnamese block) with `document.fonts` and overflow checks.
