# Conviction: Goozz Sans in Goozz UI

## Goal
Founder, 2026-12-14: "ok, I trơn nhé, commit rồi đưa vào Goozz UI luôn, hợp lý rồi đó em".
Goozz Sans (made from Inter 4.1, OFL, HQ DEC-020, HQ PR https://github.com/0xtrou/solo-engineer-hq/pull/11)
becomes the default face of Goozz UI for the Plastic and Liquid Glass materials. Paper keeps Goozz Paper.

## Why
The founder wants a soft, round, professional UI sans for the default materials; Goozz Paper is the
hand-drawn face that belongs to the Paper material.

## Taste
- Soft and round, close to the Apple UI feel, but nothing taken from Apple; never write "SF", "San Francisco" or "Apple" about the font.
- Plain I, tailed l, open 1, slashed 0 only with the `zero` feature (HUD numbers turn it on).
- Clear visuals first: no overflow, no clipped diacritics, Vietnamese stacks must read.

## Non-negotiables
- OFL 1.1 for the fonts: keep OFL text and the copyright lines (Inter Project Authors 2016 + Goozz 2026); credit Inter in THIRD_PARTY_NOTICES and the font page. No Reserved Font Name for Goozz Sans yet (open in DEC-020).
- Outward names only Goozz (DEC-019); Inter is named only as the source/credit.
- Repo rules: PR template, commit check, all gates green. No merge, deploy or release without the founder's yes.

## Done means
- `--gz-font-family` resolves to Goozz Sans Text on Plastic and Glass and to Goozz Paper under `[data-material="paper"]`; a display token for large headings uses Goozz Sans Display.
- Goozz Spatial text follows the same rule.
- Docs font kit has a Goozz Sans page with downloads (zip with TTF + WOFF2 + OFL), Goozz Paper page unchanged.
- The npm package ships the Goozz Sans WOFF2 files and fonts.css registers them.
- All gates pass; screenshots at 390 and 1280, light and dark, Plastic, Glass and Paper, with Vietnamese text, show no overflow or clipping.

## Out of scope
Version bump, release, deploy, italics, variable font.
