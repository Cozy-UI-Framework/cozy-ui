<!--
Thanks for helping Goozz UI! Fill in every section that applies and delete the ones that don't
(a bug fix can delete "Feature details", a feature can delete "Bug details").
The PR check reads this description: it needs a summary, at least one ticked type,
the details for each ticked type, and the required checklist items ticked.
PR title: Conventional Commits, e.g. "fix(slider): thumb jumps on touch" or "feat(data-table): column resizing".
-->

## Summary

<!-- One or two sentences: what changes and why. -->

## Type of change

- [ ] Bug fix (non-breaking change that fixes an issue)
- [ ] New component or feature
- [ ] Visual change (skin, tokens, palette)
- [ ] Motion
- [ ] Accessibility
- [ ] Docs or demos
- [ ] Tooling, CI or build
- [ ] Breaking change (renames or removes a class, token, prop or registry item)

## Bug details

<!-- Required when "Bug fix" is ticked. -->

- Issue: <!-- e.g. Fixes #12 -->
- Steps to reproduce (before this PR):
  1.
- Expected:
- Actual:
- Root cause:
- Fix:

## Feature details

<!-- Required when "New component or feature" is ticked. -->

- What it adds:
- Why (use case):
- API (new props, classes, tokens or registry items):

## Breaking changes

<!-- Required when "Breaking change" is ticked: what breaks and how to migrate. -->

## Screenshots

<!-- Required for visual, motion and component changes: before and after, at 390 px and 1280 px,
     in a light palette and in Lantern (dark). Drag images here. -->

## Checklist

- [ ] `pnpm build` passes (tokens, registry, type check, prerender)
- [ ] `pnpm contrast` passes (WCAG AA in every palette)
- [ ] Checked at 390 px and 1280 px, in a light palette and in Lantern (dark)
- [ ] Keyboard and screen reader work; motion stops under `prefers-reduced-motion`
- [ ] `registry.json` and the docs (`src/docs/content.ts`, examples) are updated, if a component changed
- [ ] Styles use only `--gz-*` variables and `gz-*` classes; animations use `translate` / `scale` / `rotate`
