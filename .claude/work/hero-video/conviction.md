# Conviction: the home-page hero video and its sound, for Goozz UI

## Goal
Owner (2026-12-13): "sau đó làm sound và video để trên heroes nhé", after the gallery rebuild, with the new project skills
`.claude/skills/marketing-video` and `.claude/skills/marketing-audio` (PR #73).
In plain words: a new hero video (public/media/goozz-ui-paper.mp4 + poster .jpg, shown by src/docs/pages/home/Hero.tsx as a
muted autoplay loop with a Sound on button) that is fully Goozz-branded, with a new soundtrack made the way the marketing-audio skill says.

## Why
The live hero still shows the old "cozy ui" keycap logo in the video and its poster. Launch on Product Hunt is 2026-12-15.

## Taste
- Keep what works: the GoozzPaper composition (video/src/paper, real kit painter, Paper drawing in, materials/palettes, presses, toasts), 16:9, ~40 s, seamless-ish loop.
- Goozz brand: goose mark (video/public/logo.svg), Goozz Paper font (Regular/Bold, not thin), end card per the marketing-video skill: "Goozz UI", framework.solo.engineer/goozz-ui, no beak animation, no honk.
- Sound per marketing-audio: ONE bright major-key song (song.py + synth_lib.py, form.json with sections laid on the video's scene timeline, hooks landing on cuts), softened paper/pencil SFX on the visual beats (draws, presses, tears), final ≈ −16 LUFS. No narration (hero plays muted by default; sound is opt-in), so no TTS, no voices.
- Looks right muted too (it autoplays muted).

## Non-negotiables
- No "cozy" anywhere on screen. No real person's voice. Everything made in code (DEC-006).
- Real components, deterministic render.
- No commits, pushes, deploys or external publishing. No generated-art API calls are needed; don't use them.

## Done means
- video/out/goozz-ui-paper.mp4 (1920x1080 render) and a web copy at public/media/goozz-ui-paper.mp4 (1280x720, h264 crf ~26, aac 128k, +faststart, ≲ 4 MB) plus public/media/goozz-ui-paper.jpg poster (1280x720, a frame showing the goose + Goozz UI).
- A music-only mp3 and a contact sheet + key stills in /tmp/claude-0/s/489043023506/scratchpad/hero/.
- Loudness measured and reported. Hero.tsx aria-label still true (update it if the content changes).
- video/README.md updated for how the sound is now made.

## Out of scope
The 1920x1080 X launch video (GoozzLaunch), Product Hunt, merges.
