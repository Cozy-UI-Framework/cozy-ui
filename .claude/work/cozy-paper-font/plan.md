# Plan: Cozy Paper replaces Nunito

1. Fonts: delete src/fonts/Nunito*, OFL; add 9 CozyPaper WOFF2 + TTF Regular/ExtraBold/ExtraLight? (TTF only for make-logo/make-og, kept in scripts/fonts) + OFL.txt (Cozy). Remove scripts/fonts Nunito + OFL.
2. CSS/tokens: fonts.css 9 @font-face; tokens.css/json family; docs.css comment; regenerate tokens.
3. scripts: make-fonts.py -> copy/verify from HQ dist; pack-assets 9 woff2 + OFL + fonts.css; prerender preload + install text; make-og/make-logo use Cozy Paper TTF.
4. Spatial family/doc, tests pinned to Nunito.
5. video (fonts + public woff2), docs Installation, agent-prompt (sync), skills, READMEs, THIRD_PARTY_NOTICES, registry.json dependency.
6. Regenerate generated files (spatial:collect, mcp data.json), bump versions.
7. Gates, screenshots before/after, fix, pr.md.
