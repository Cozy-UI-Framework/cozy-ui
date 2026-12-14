---
name: story-video
description: Make a narrated story video (a short animated tale, a history or a fan summary) in the Goozz Paper style with Remotion — storyboard table, narration-timed scenes that stretch to the voice, paper cutout tokens, pencil lines that draw themselves, paper-tear transitions, a chapter Badge and Progress HUD, paged subtitles in a narrator Card, a code-made score and SFX cue sheet, and the Goozz end card, in 9:16 and 16:9. Use when asked for a story, tale, history or chapter-by-chapter narrated video built with Goozz UI. For promo or launch videos use marketing-video.
---

# Story video

The worked example is the Aegon film ("Aegon conquest Westeros - created with Goozz UI", on the Solo Engineer
YouTube channel). This skill is its pipeline written down so the next story is faster. Shared pieces live in the
sibling skills: **marketing-video** (stack, Paper setup, `GoozzFrame`, fonts, end card, render settings) and
**marketing-audio** (music, SFX and the mix). Read both first; this file only adds what a *story* needs.

## Rules

- Original stories, or a fan summary told in our own words, with an on-screen credit line naming the source work
  and author. No footage, art, music, logo or actor likeness from an adaptation.
- **Voice:** a stock or designed TTS voice that belongs to no real person. Never clone or imitate a real person's
  voice, and never use a dataset speaker as a "clone" target. Credit the voice and its licence on the end card.
- Show a **10 s demo** in both formats and get the user's OK on look, voice and sound before the full render.
- End on the Goozz end card (marketing-video) and credit voice, music ("made in code") and any art source.

## Files of a story project

```
STORYBOARD.md        beats table (copy templates/STORYBOARD.template.md)
narration.json       ["line 1", "line 2", ...]  one entry per narrated beat
build-timeline.py    narration durations -> src/timeline.base.json (templates/build-timeline.py)
build-audio.py       SFX cue sheet + music + VO -> src/timeline.json "audio" (marketing-audio)
public/vo/lineN.wav  narration, trimmed, loudnorm -16 LUFS, 48 kHz
public/sfx/*.wav     code-made SFX (marketing-audio)
src/index.ts Root.tsx      compositions: Vertical 1080x1920, Horizontal 1920x1080, DemoVertical, DemoHorizontal
src/Story.tsx        scene switcher, HUD, subtitles, audio track
src/scenes.tsx       one component per beat, driven only by local time t (seconds)
src/camera.tsx       2.5D camera keys, handheld drift, kick, depth Layers (templates/camera.tsx)
src/timeline.ts      typed import of timeline.json
render.mjs           bundle + renderMedia / renderStill (templates/render.mjs)
```

## Steps

1. **Storyboard.** Fill the beats table: beat, narration, picture, sound. 8–10 beats, 60–100 s. One idea per beat;
   each beat has one Goozz component that carries information (Gauge falling, Checkbox list ticking, a Switch that
   stays off, a counter Card, a VictoryBanner at the end). Show it to the user before making audio.
2. **Narration.** Write `narration.json`, synthesize each line separately, then trim silence, speed ~1.05,
   high-pass 60 Hz, loudnorm (ffmpeg chain in the header of `templates/build-timeline.py`).
3. **Timeline.** Edit `SPEC` in `build-timeline.py` and run it. Each scene lasts
   `max(min_total, lead + line + tail)`, so pictures stretch to the voice. Scenes get `start`, `dur`, the line's
   offset, and a `progress` value for the HUD bar.
4. **Sound.** In `build-audio.py`, write cues against *nominal* scene times and scale them by each scene's
   `stretch = dur / nominal`, so a cue stays on its picture when the voice moves. Always add a paper-tear cue
   0.05 s before every scene start. Build the music bed to the total length, duck it under VO (marketing-audio).
5. **Scenes.** Every scene is a pure function of `t`: no timers, no CSS transitions on real time. Use `ease`,
   `easeOut`, `clamp`, `lerp`, `kick` and camera keys from `camera.tsx`. Patterns that read well:
   - pencil lines that draw themselves: SVG `stroke-dasharray` driven by `t`, then a hatch fill fading in;
   - paper tokens: pop (scale overshoot), slide, bump (two `kick`s), flip (rotateY), crumple (scale + rotate + fade);
   - creatures from folded sheets: unfold (scaleX from 0 with a fold line), flap (scaleY wobble);
   - fire and wind as torn-paper shapes and paper confetti;
   - battles as two token armies marching, a shaking front line, then a sweep.
6. **HUD.** Chapter `Badge` + `Progress` at the top (hidden on intro and end via `chrome: false`), subtitles in a
   narrator `Card` at the bottom, paged by word count so no page is over two lines in the vertical cut.
7. **Demo.** `node render.mjs DemoVertical` and `DemoHorizontal` (10 s). Get the OK.
8. **Render.** `node render.mjs Vertical out/<slug>-vertical.mp4`, then Horizontal. `gl: "swangle"`, crf 20,
   concurrency 3. Make `-share` copies at a lower bitrate for chat apps if asked.
9. **Review.** Stills at each scene's middle (`node render.mjs Vertical out/v03.png <frame>`), a contact sheet
   (`ffmpeg -vf "fps=1/8,scale=216:-1,tile=7x2"`), and listen to the whole mix once. Check: subtitles never cover a
   key picture, no clipped VictoryBanner, every cue lands on its picture, the credit line is on the end card.

## Publishing

Upload is the owner's call. If the film goes into the Goozz Play store, add it to `src/play/data/videos.ts` with the
owner's YouTube id and thumbnail, and make its store art with the **launch-shots** skill.
