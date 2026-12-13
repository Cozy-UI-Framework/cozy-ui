# UI Sound & Theme Packs

Optional UI sounds that match the material on screen: Plastic thocks and pops, Glass drops and glass, Paper pencil and paper. Every cue is synthesised in code from small physical models: no audio files, no MIDI, no beeps. Completely opt-in, with mute, volume and per-cue overrides.

## Try every cue

## Sound design language

A sound is part of the material, like its light and its edge. Each cue is rendered sample by sample from a small physical model (resonant modes that ring and die away, filtered noise for contact, friction and air), then passed through a small lofi "tape": the lows are cut, the top is rolled off, and a gentle flutter and warm saturation round it off. Goozz sounds are bright and cheerful on purpose: nothing booms, outcomes go up in a major key, and an error is a soft "oops". Each cue is kept as a buffer. A few takes of each cue are rendered and played in turn, with a slight change of speed, so pressing the same button twice never sounds identical.

| Cue | Plastic: toys you can press | Glass: drops and glass | Paper: pencil on paper |
|---|---|---|---|
| `press` | A light, round thock, the pitch dipping a little as it squashes | A drop: a rising bubble and a faint glass ting | A fingertip tap on paper over the desk |
| `release` | A light tock, springing back up | A smaller, higher drop | A paper flick |
| `hover` | A tiny soft tick | A tiny crystal glint | A pencil grazing the paper |
| `tick` | A plastic detent click | A crystal tick | A pencil tick |
| `panelOpen` | Air, then a springy pop as the board lifts | A breath of air and two glass notes | A page turning |
| `panelClose` | Air, then the board landing on its wall | Air falling and a lower glass note | A sheet laid down |
| `drag` | A small pop up | A small drop | A short rustle |
| `drop` | A thud and a little bounce | Glass set down: a muted knock and a ting | A soft paper thump |
| `success` | Four toy marimba bars going up, C E G C | Four glass bells going up, G C E G | A pencil tick mark, then two happy taps of the pencil |
| `error` | A soft two-note "oops" on the toy marimba | A soft two-note "oops" in glass | A light eraser rubbing back and forth |

- **Plastic** is light and round: a toy shell that thocks as its face sinks into the wall, pops when a board springs up and bounces once when something lands. Nothing is sharp.
- **Glass** is high and clear: the press is a drop (a bubble's pitch rises as it closes, like the swell on screen) and its edges are light, thin, slightly detuned glass partials with a breath of air.
- **Paper** is matte: taps, pencil grazes, page turns and an eraser, without any ringing tone except the pencil's own small wooden knock.

The default pack, `goozz`, follows the material of the piece that made the sound (the nearest `data-material`), so one page can mix all three. To fix one, pass `preset="plastic"`, `"glass"` or `"paper"`. When you play a cue yourself, pass the element: `play("success", buttonRef.current)`.

## Add sound to your app

Wrap your app (or just a game/simulation screen) in `GoozzSoundProvider`. Controls like `Button`, `Switch`, `Slider`, `Knob`, `GameShell` and `Inventory` play their tactile cues automatically when inside the provider, and stay silent outside it. Pass `sound={false}` to silence an individual control.

App.tsx:

```tsx
import { GoozzSoundProvider, useGoozzSound, Button } from "@0xtrou/goozz-ui"

function RunTestButton({ onRun }: { onRun: () => Promise<void> }) {
  const { play } = useGoozzSound()
  const [pending, setPending] = useState(false)
  return (
    <Button
      variant="reward"
      pending={pending}
      onClick={async () => {
        setPending(true)
        try {
          await onRun()
          play("success") // app triggers outcome cues only after real results
        } catch {
          play("error")
        } finally {
          setPending(false)
        }
      }}
    >
      Test
    </Button>
  )
}

export function App() {
  return (
    <GoozzSoundProvider defaultVolume={0.7}>
      <RunTestButton onRun={runPumpTest} />
    </GoozzSoundProvider>
  )
}
```

## Replace cues or register a sound pack

Override any cue with a custom Web Audio synth function or a URL to your own audio file, or register a reusable preset with `registerSoundPreset`.

Custom cues:

```tsx
import { GoozzSoundProvider, registerSoundPreset } from "@0xtrou/goozz-ui"

// Per-cue override (audio URL or Web Audio synth function)
<GoozzSoundProvider overrides={{ press: "/sfx/click.wav", success: "/sfx/chime.ogg" }}>
  {children}
</GoozzSoundProvider>

// Reusable pack for a custom theme pack (target: the element that made the sound, when known)
registerSoundPreset("custom", {
  press: (ctx, vol, target) => { /* Web Audio nodes */ },
})

// Or fix one material for the whole app
<GoozzSoundProvider preset="paper">{children}</GoozzSoundProvider>
```

## Theme pack extension hook

Goozz is the default theme pack (`data-theme="goozz"`). The token and bridge selectors (`:root, [data-palette], [data-theme]`) keep named theme packs isolated from the system dark fallback so future packs (such as an industrial Forge skin in Phase 2) can swap geometry, surface material, motion curves and sound presets without changing a single component API.

Docs: https://framework.solo.engineer/goozz-ui/docs/sound/
