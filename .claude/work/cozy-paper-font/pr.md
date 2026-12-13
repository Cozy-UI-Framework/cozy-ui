## Summary

Replaces Nunito with Cozy Paper (first-party, SIL OFL 1.1, weights 100 to 900) in every place the kit uses a font: tokens, `fonts.css` in the npm package, Spatial (3D) text, docs, logo and OG scripts, video, skill, MCP data, READMEs and third-party notices. Cozy UI now owns its font, ahead of the planned rebrand.

## Type of change

- [ ] Bug fix (non-breaking change that fixes an issue)
- [ ] New component or feature
- [x] Visual change (skin, tokens, palette)
- [ ] Motion
- [ ] Accessibility
- [x] Docs or demos
- [x] Tooling, CI or build
- [x] Breaking change (renames or removes a class, token, prop or registry item)

## Breaking changes

- `fonts.css` (`@0xtrou/cozy-ui/fonts.css`) now declares the family `"Cozy Paper"` with nine weights (100 to 900) instead of `"Nunito"` (200 and 400). The files `fonts/Nunito-*.woff2` are gone from the npm package; `fonts/CozyPaper-*.woff2` and `fonts/OFL.txt` replace them.
- The token name `--cz-font-family` is unchanged; its value is now `"Cozy Paper", ui-rounded, system-ui, sans-serif`. Apps that import `fonts.css` and use the token need no change. Apps that hard-coded `"Nunito"` or imported `@fontsource/nunito` for Cozy UI should switch to `@import "@0xtrou/cozy-ui/fonts.css";` and use `var(--cz-font-family)`.
- The shadcn registry item `cozy-theme` no longer depends on `@fontsource/nunito`; it depends on `@0xtrou/cozy-ui` (which ships the font files). Install docs, the agent prompt and the skill say so.
- Spatial's default text family (`tokens.ts`) is now `"Cozy Paper"`.
- Cozy Paper covers Basic Latin, Latin-1, Latin Extended-A, full Vietnamese, Romanian comma-below and common symbols. Latin Extended-B (except ȷ Ș ș Ț ț) and CJK fall back to the system fonts in the stack.
- Packages: `@0xtrou/cozy-ui` 0.15.3 to 0.16.0, `@0xtrou/cozy-ui-mcp` 0.1.20 to 0.1.21 (data.json regenerated).

## Screenshots

Before (main) and after, 390 px and 1280 px, light palette and Lantern (dark). Screenshots are top-of-page crops, hosted on the `screens/cozy-paper-font` branch (not for merge).

| Page | Before (Nunito) | After (Cozy Paper) |
|---|---|---|
| Home 1280 light | ![](https://raw.githubusercontent.com/Cozy-UI-Framework/cozy-ui/c171a893fd749566266d96e7bf87d8896f73564c/screens/cozy-paper-font/before-home-1280-light.jpg) | ![](https://raw.githubusercontent.com/Cozy-UI-Framework/cozy-ui/c171a893fd749566266d96e7bf87d8896f73564c/screens/cozy-paper-font/after-home-1280-light.jpg) |
| Home 1280 Lantern | ![](https://raw.githubusercontent.com/Cozy-UI-Framework/cozy-ui/c171a893fd749566266d96e7bf87d8896f73564c/screens/cozy-paper-font/before-home-1280-lantern.jpg) | ![](https://raw.githubusercontent.com/Cozy-UI-Framework/cozy-ui/c171a893fd749566266d96e7bf87d8896f73564c/screens/cozy-paper-font/after-home-1280-lantern.jpg) |
| Home 390 light | ![](https://raw.githubusercontent.com/Cozy-UI-Framework/cozy-ui/c171a893fd749566266d96e7bf87d8896f73564c/screens/cozy-paper-font/before-home-390-light.jpg) | ![](https://raw.githubusercontent.com/Cozy-UI-Framework/cozy-ui/c171a893fd749566266d96e7bf87d8896f73564c/screens/cozy-paper-font/after-home-390-light.jpg) |
| Home 390 Lantern | ![](https://raw.githubusercontent.com/Cozy-UI-Framework/cozy-ui/c171a893fd749566266d96e7bf87d8896f73564c/screens/cozy-paper-font/before-home-390-lantern.jpg) | ![](https://raw.githubusercontent.com/Cozy-UI-Framework/cozy-ui/c171a893fd749566266d96e7bf87d8896f73564c/screens/cozy-paper-font/after-home-390-lantern.jpg) |
| Button 390 light | ![](https://raw.githubusercontent.com/Cozy-UI-Framework/cozy-ui/c171a893fd749566266d96e7bf87d8896f73564c/screens/cozy-paper-font/before-button-390-light.jpg) | ![](https://raw.githubusercontent.com/Cozy-UI-Framework/cozy-ui/c171a893fd749566266d96e7bf87d8896f73564c/screens/cozy-paper-font/after-button-390-light.jpg) |
| Button 390 Lantern | ![](https://raw.githubusercontent.com/Cozy-UI-Framework/cozy-ui/c171a893fd749566266d96e7bf87d8896f73564c/screens/cozy-paper-font/before-button-390-lantern.jpg) | ![](https://raw.githubusercontent.com/Cozy-UI-Framework/cozy-ui/c171a893fd749566266d96e7bf87d8896f73564c/screens/cozy-paper-font/after-button-390-lantern.jpg) |
| Spatial Display Text 1280 light | ![](https://raw.githubusercontent.com/Cozy-UI-Framework/cozy-ui/c171a893fd749566266d96e7bf87d8896f73564c/screens/cozy-paper-font/before-spatialtext-1280-light.jpg) | ![](https://raw.githubusercontent.com/Cozy-UI-Framework/cozy-ui/c171a893fd749566266d96e7bf87d8896f73564c/screens/cozy-paper-font/after-spatialtext-1280-light.jpg) |
| Spatial Display Text 1280 Lantern | ![](https://raw.githubusercontent.com/Cozy-UI-Framework/cozy-ui/c171a893fd749566266d96e7bf87d8896f73564c/screens/cozy-paper-font/before-spatialtext-1280-lantern.jpg) | ![](https://raw.githubusercontent.com/Cozy-UI-Framework/cozy-ui/c171a893fd749566266d96e7bf87d8896f73564c/screens/cozy-paper-font/after-spatialtext-1280-lantern.jpg) |
| Data Table 390 light | ![](https://raw.githubusercontent.com/Cozy-UI-Framework/cozy-ui/c171a893fd749566266d96e7bf87d8896f73564c/screens/cozy-paper-font/before-table-390-light.jpg) | ![](https://raw.githubusercontent.com/Cozy-UI-Framework/cozy-ui/c171a893fd749566266d96e7bf87d8896f73564c/screens/cozy-paper-font/after-table-390-light.jpg) |

Vietnamese stacked diacritics, weights 100 to 900, buttons and badges (after only):

![](https://raw.githubusercontent.com/Cozy-UI-Framework/cozy-ui/c171a893fd749566266d96e7bf87d8896f73564c/screens/cozy-paper-font/after-diacritics-390-light.jpg) ![](https://raw.githubusercontent.com/Cozy-UI-Framework/cozy-ui/c171a893fd749566266d96e7bf87d8896f73564c/screens/cozy-paper-font/after-diacritics-390-lantern.jpg)

## Checklist

- [x] `pnpm build` passes (tokens, registry, type check, prerender)
- [x] `pnpm contrast` passes (WCAG AA in every palette)
- [x] Checked at 390 px and 1280 px, in a light palette and in Lantern (dark)
- [ ] Keyboard and screen reader work; motion stops under `prefers-reduced-motion`
- [ ] `registry.json` and the docs (`src/docs/content.ts`, examples) are updated, if a component changed
- [x] Styles use only `--cz-*` variables and `cz-*` classes; animations use `translate` / `scale` / `rotate`
