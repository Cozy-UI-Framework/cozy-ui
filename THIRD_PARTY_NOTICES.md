# Third-party notices

Goozz UI is licensed under the [MIT License](LICENSE). Some bundled assets are
licensed separately and keep their own terms:

## Goozz Sans

Goozz Sans (Goozz Sans Text and Goozz Sans Display) is the font Goozz UI uses by default, in the
Plastic and Liquid Glass materials. It is a Modified Version of Inter 4.1, made by Goozz:
Copyright 2016 The Inter Project Authors (https://github.com/rsms/inter) and Copyright 2026 Goozz
(Solo Engineer). It is licensed under the SIL Open Font License 1.1, separately from the MIT code,
and declares the Reserved Font Name "Goozz Sans": a modified version, including a subset someone else
makes, must use another name. It ships a true italic for every weight (version 0.220). The full license text, with both copyright lines, ships next to
the fonts: `src/fonts/OFL-GoozzSans.txt`, `public/fonts/goozz-sans/OFL.txt` (also in
`goozz-sans.zip` on the docs site), and `fonts/OFL-GoozzSans.txt` in the `@goozz-ui/ui` npm package.
The kit's WOFF2 files (upright and italic) are cut down to 496 characters (Latin, Latin Extended-A and full Vietnamese);
the full font is in the docs site's downloads.

## Goozz Paper

Goozz Paper is the font Goozz UI uses in the Paper material. It is first-party (Copyright 2026 Goozz (Solo Engineer),
Reserved Font Name "Goozz Paper") and licensed under the SIL Open Font License 1.1, separately from
the MIT code. It ships a true italic for every weight (version 0.500). Its ampersand (&) is derived from Goozz Sans, so
Goozz Paper also carries "Copyright 2016 The Inter Project Authors (https://github.com/rsms/inter)". The full license text ships next to the fonts: `src/fonts/OFL.txt`,
`scripts/fonts/OFL.txt`, and `fonts/OFL.txt` in the `@goozz-ui/ui` npm package.

## Lucide (test only, not shipped)

`lucide` is a devDependency of the repository, used only by the anti-copy test of Goozz Icons
(`packages/goozz-ui-icons/test/anti-copy.test.mjs`), which reads Lucide's icons from `node_modules` at test time to
check that no Goozz icon copies one. No Lucide path data is stored in this repository or shipped in any Goozz package.
Lucide is licensed under the ISC License, Copyright (c) Lucide Icons and Contributors; the icons it derives from
Feather are under the MIT License, Copyright (c) 2013-present Cole Bemis. Both notices are in
`node_modules/lucide/LICENSE`.

## Goozz Play art (AI-generated)

The capsule and hero images of the Goozz Play store (`public/play/art/`, listed in `src/play/art/manifest.json`) are AI-generated with
OpenAI gpt-image-2 via the Solo Engineer LLM gateway, in December 2026, from the prompts in `src/play/art/prompts.json` (the capsules and hero
images in that folder, converted to WebP). They show no people, text, logos or existing game characters, and are released under the
repository's MIT license. `scripts/play-art.mjs` can make more with an OpenAI key.

Two exceptions. `pump-station-hero.webp` is the AI-generated pump-station capsule enlarged and blurred into a slide backdrop (derived, no new art). The other is the Aegon film's art (`public/play/art/aegon-film.webp`, `aegon-film@2x.webp`, `aegon-film-hero.webp`): it is not AI-generated here. The
capsule is the thumbnail of the owner's own YouTube video ("Aegon conquest Westeros - created with Goozz UI", Solo Engineer, https://www.youtube.com/watch?v=aN1HLmfZhbU),
cropped, placed on a matching paper background and converted to WebP; the hero is plain paper of the same colour. The video and its thumbnail belong to their
publisher, Solo Engineer, and are shown here as the poster of a link to it; they are not covered by the repository's MIT licence on that account.
