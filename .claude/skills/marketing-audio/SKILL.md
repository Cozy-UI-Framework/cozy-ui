---
name: marketing-audio
description: Make the sound for a Goozz UI marketing video — narration, sound effects and a music bed written as one song (intro, groove, build, hook, breakdown, final hook, outro) laid out on the video's scene timeline, all made in code. Use when a marketing or story video needs a voice-over, SFX, background music, or when its audio sounds drifting, gritty, too dark or too loud.
---

# Marketing audio

Everything is made in code or from openly licensed sources: no sample packs, no MIDI files, no music licences
(DEC-006). The house sound is **bright and playful** — a storybook, not a horror trailer — to match the Paper look.

## Rules

- **No real person's voice.** Never clone or imitate a named actor or celebrity, even if asked. Use a licensed
  reference voice (e.g. a LibriTTS-R speaker, CC BY 4.0) and credit it on screen.
- **One song, not a playlist.** The bed is one piece in one key and one tempo with a recognisable 4-bar hook.
  Separate cues crossfaded per scene sound like they drift ("lạc trôi"); do not do that.
- **Major key, light instruments**: marimba, glockenspiel, plucked ukulele, round bass, shaker/snap/soft kick,
  pads, a little brass for the finale. Minor drones, low rumbles and big roars read as horror — avoid them.
- **The voice always wins**: music ducks ~6 dB under narration; nothing else masks a spoken word.

## Workflow

1. **Narration** (one wav per line). TTS with [Chatterbox](https://github.com/resemble-ai/chatterbox) (MIT) on a
   licensed reference voice; `exaggeration≈0.4`, `cfg≈0.5` gives a calm documentary read. Pin `setuptools<81`
   (its watermarker needs `pkg_resources`) and, with numpy 1.x, `pyarrow<16`. Then per line:
   ```bash
   ffmpeg -i raw.wav -af "silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse,atempo=1.05,highpass=f=60,loudnorm=I=-16:TP=-1.5" -ar 48000 line1.wav
   ```
   Check every line with a speech-to-text pass (e.g. faster-whisper `base.en`): TTS sometimes drops or repeats words.
   The line durations then set the scene lengths (see the marketing-video skill).
2. **Sound effects**: synthesize them with numpy (paper tear, fold, pop, crumple, pencil scribble/tick, whoosh,
   wing flap, fire). Paper sounds come out gritty; soften every paper/pencil file with
   `lowpass=f=5200,highshelf=f=2500:g=-7,equalizer=f=350:t=q:w=1:g=3,volume=-2dB`. Creature sounds: pitch them up
   (`asetrate=48000*1.3,aresample=48000`), high-pass at 180 Hz, keep them short and quiet so they read as cartoon.
   Put a short paper tear on every scene change. Scale all SFX to ~0.75 of their first guess: they always sound louder in the mix.
3. **Music** — `scripts/song.py` (uses `scripts/synth_lib.py`):
   - Write a `form.json`: total length, the section start times (seconds, from the scene timeline) and two
     **anchors** — the moments the hook must land on a downbeat (e.g. the battle and the finale). The tempo is
     derived from the anchors, so both hooks hit exactly on the scene cut.
   - Map scenes to sections: quiet titles → `intro`; exposition → `verse`; rising tension → `build`
     (ends with a snare roll and a swell); the big moment → `hook` (crash + full band + hook melody);
     a calm stretch → `verseB` (half-time, hook fragment); the climax → `final` (hook + brass); end card → `outro`
     (resolving chord, bells, fade).
   - `python song.py form.json song-raw.wav` (≈10 s). Change the hook (`HOOK`) or progressions (`PROG`) per film,
     keeping the hook singable: 4 bars, stepwise, ending on the tonic.
4. **Mix** — `python scripts/duck.py song-raw.wav vo.json music-full.wav` ducks the song under every voice line,
   brightens it slightly and normalises it to −19 LUFS. In the video, the music track plays at ~0.85, voice at 1.
5. **Check before rendering**:
   - RMS every 4 s should draw the song's shape: low intro, rising build, loudest at the hooks, a dip in the breakdown.
   - Final file: integrated ≈ −16 LUFS (`ffmpeg -i video.mp4 -af ebur128 -f null -`), voice ≈ 6 dB over the music.
   - Send the user a music-only mp3 to approve before the long video render.

## Files

| File | What |
|---|---|
| `scripts/synth_lib.py` | Instruments (marimba, glock, Karplus-Strong pluck, bass, brass, pad, kick, shaker, snap, tom), `Track`, `reverb`. |
| `scripts/song.py` | The song form on a timeline: `python song.py form.json out.wav` (format in the file header). |
| `scripts/duck.py` | Voice ducking + EQ + loudness: `python duck.py music.wav vo.json out.wav`. |

Dependencies: Python 3.11, numpy, scipy, soundfile, ffmpeg.
