# Italics: Goozz Sans 0.22 and Goozz Paper 0.4

Source: HQ builds (Goozz Sans 0.220 with RFN "Goozz Sans", HQ DEC-021; Goozz Paper 0.400, RFN "Goozz Paper" unchanged).

1. src/fonts: all Sans and Paper WOFF2 replaced, 9 italics added per family (Regular's italic is `-Italic`).
   Sans files are subsets to Goozz Paper's 496 code points (fontTools.subset, features/names kept); Paper files are the dist WOFF2 as-is.
   OFL-GoozzSans.txt replaced (declares the RFN).
2. src/styles/fonts.css and scripts/pack-assets.mjs: 54 @font-face rules each, explicit font-style normal/italic;
   pack-assets copies the italics into dist/fonts and dist/fonts.css and asserts three italic files exist.
3. public/fonts/goozz-sans and goozz-paper: full TTF + WOFF2 (uprights replaced, italics added), OFL.txt, then `pnpm fonts:pack`.
4. Docs: `italic: true` on the family, `italicOf`/`faceItalics`/`faceStyles` in src/docs/fonts.ts; Upright/Italic toggles in the
   tester and the weights waterfall, italics in downloads and CSS snippets; Goozz Sans `reservedName: "Goozz Sans"`; RFN line
   (a modified version, including a subset someone else makes, must use another name) on both pages and on the index.
   THIRD_PARTY_NOTICES.md updated. Tests: fonts-docs and font-choice extended.
5. Gates and a Playwright check at 390 and 1280 (light); screenshots in the session scratchpad, not in the repo.
