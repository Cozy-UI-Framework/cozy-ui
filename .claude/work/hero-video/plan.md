# Plan: Goozz hero video (GoozzPaper, 40 s, 1920x1080 render)

## What changes on screen
- Wordmark everywhere is "Goozz UI" (Goozz Paper ExtraBold, "UI" in the palette primary); the old lowercase "goozz ui" is gone. The goose mark (video/public/logo.svg) was already swapped in.
- No thin weights: the ExtraLight face is no longer loaded; the intro line is Regular 400 with "coloured pencil." in ExtraBold. Intro lockup only fades/scales in (no rotation).
- End card keeps the goose + Goozz UI lockup (spring scale), npm line, framework.solo.engineer/goozz-ui, and adds "music and sound made in code". No beak animation.
- No "cozy" in the composition (grep clean). Rest of the composition is unchanged.

## Scene timeline (30 fps)
0-5 s intro | 5-15 three ways to appear | 15-21 materials | 21-28 palettes | 28-34 presses/toasts | 34-40 end card.

## Song (audio/form.json, marketing-audio song.py)
Anchors: 15.0 s (material switch, hook 1) and 28.0 s (press scene, final hook); 6 bars between = ~110.8 bpm, D major.
intro 0 / verse 5 / build 10 (ends in snare roll + swell into the cut) / hook 15 / verseB 21 (palettes, half-time) / final 28 / outro 34 (resolving chord, fade).
Mix: effects x0.75 and softened; music Audio volume 0.85; render, then two-pass loudnorm to -16 LUFS (scripts/finish-paper.sh).
One command: `cd video && PYTHON=<python with numpy scipy soundfile> npm run render:paper`.
