import { CodeBlock } from "../site/CodeBlock";
import { Preview } from "../site/Preview";
import { example } from "../content";

const SOUNDS: [cue: string, plastic: string, glass: string, paper: string][] = [
  ["press", "A light, round thock, the pitch dipping a little as it squashes", "A drop: a rising bubble and a faint glass ting", "A fingertip tap on paper over the desk"],
  ["release", "A light tock, springing back up", "A smaller, higher drop", "A paper flick"],
  ["hover", "A tiny soft tick", "A tiny crystal glint", "A pencil grazing the paper"],
  ["tick", "A plastic detent click", "A crystal tick", "A pencil tick"],
  ["panelOpen", "Air, then a springy pop as the board lifts", "A breath of air and two glass notes", "A page turning"],
  ["panelClose", "Air, then the board landing on its wall", "Air falling and a lower glass note", "A sheet laid down"],
  ["drag", "A small pop up", "A small drop", "A short rustle"],
  ["drop", "A thud and a little bounce", "Glass set down: a muted knock and a ting", "A soft paper thump"],
  ["success", "Four toy marimba bars going up, C E G C", "Four glass bells going up, G C E G", "A pencil tick mark, then two happy taps of the pencil"],
  ["error", "A soft two-note \"oops\" on the toy marimba", "A soft two-note \"oops\" in glass", "A light eraser rubbing back and forth"],
];

export function Sound() {
  return (
    <article>
      <h1 className="doc-h1">UI Sound &amp; Theme Packs</h1>
      <p className="doc-lead">
        Optional UI sounds that match the material on screen: Plastic thocks and pops, Glass drops and glass,
        Paper pencil and paper. Every cue is synthesised in code from small physical models: no audio files,
        no MIDI, no beeps. Completely opt-in, with mute, volume and per-cue overrides.
      </p>

      <h2 className="doc-h2" id="playground">Try every cue</h2>
      <Preview ex={example("sound-demo")} />

      <h2 className="doc-h2" id="language">Sound design language</h2>
      <p className="doc-p">
        A sound is part of the material, like its light and its edge. Each cue is rendered sample by sample from a
        small physical model (resonant modes that ring and die away, filtered noise for contact, friction and air),
        then passed through a small lofi "tape": the lows are cut, the top is rolled off, and a gentle flutter and warm
        saturation round it off. Goozz sounds are bright and cheerful on purpose: nothing booms, outcomes go up in a major
        key, and an error is a soft "oops". Each cue is kept as a buffer. A few takes of each cue are rendered and played in turn, with a slight change of speed,
        so pressing the same button twice never sounds identical.
      </p>
      <div className="doc-table-wrap">
        <table className="doc-table">
          <thead><tr><th>Cue</th><th>Plastic: toys you can press</th><th>Glass: drops and glass</th><th>Paper: pencil on paper</th></tr></thead>
          <tbody>
            {SOUNDS.map(([cue, a, b, c]) => <tr key={cue}><td><code className="doc-inline whitespace-nowrap [overflow-wrap:normal]">{cue}</code></td><td>{a}</td><td>{b}</td><td>{c}</td></tr>)}
          </tbody>
        </table>
      </div>
      <ul className="doc-p list-disc pl-5">
        <li><strong>Plastic</strong> is light and round: a toy shell that thocks as its face sinks into the wall, pops when a board springs up and bounces once when something lands. Nothing is sharp.</li>
        <li><strong>Glass</strong> is high and clear: the press is a drop (a bubble's pitch rises as it closes, like the swell on screen) and its edges are light, thin, slightly detuned glass partials with a breath of air.</li>
        <li><strong>Paper</strong> is matte: taps, pencil grazes, page turns and an eraser, without any ringing tone except the pencil's own small wooden knock.</li>
      </ul>
      <p className="doc-p">
        The default pack, <code className="doc-inline">goozz</code>, follows the material of the piece that made the sound (the nearest{" "}
        <code className="doc-inline">data-material</code>), so one page can mix all three. To fix one, pass{" "}
        <code className="doc-inline">preset="plastic"</code>, <code className="doc-inline">"glass"</code> or <code className="doc-inline">"paper"</code>. When you play a cue
        yourself, pass the element: <code className="doc-inline">play("success", buttonRef.current)</code>.
      </p>

      <h2 className="doc-h2" id="setup">Add sound to your app</h2>
      <p className="doc-p">
        Wrap your app (or just a game/simulation screen) in <code className="doc-inline">GoozzSoundProvider</code>.
        Controls like <code className="doc-inline">Button</code>, <code className="doc-inline">Switch</code>,{" "}
        <code className="doc-inline">Slider</code>, <code className="doc-inline">Knob</code>,{" "}
        <code className="doc-inline">GameShell</code> and <code className="doc-inline">Inventory</code> play their
        tactile cues automatically when inside the provider, and stay silent outside it. Pass{" "}
        <code className="doc-inline">sound=&#123;false&#125;</code> to silence an individual control.
      </p>
      <CodeBlock
        title="App.tsx"
        code={`import { GoozzSoundProvider, useGoozzSound, Button } from "@0xtrou/goozz-ui"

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
}`}
      />

      <h2 className="doc-h2" id="overrides">Replace cues or register a sound pack</h2>
      <p className="doc-p">
        Override any cue with a custom Web Audio synth function or a URL to your own audio file, or register a
        reusable preset with <code className="doc-inline">registerSoundPreset</code>.
      </p>
      <CodeBlock
        title="Custom cues"
        code={`import { GoozzSoundProvider, registerSoundPreset } from "@0xtrou/goozz-ui"

// Per-cue override (audio URL or Web Audio synth function)
<GoozzSoundProvider overrides={{ press: "/sfx/click.wav", success: "/sfx/chime.ogg" }}>
  {children}
</GoozzSoundProvider>

// Reusable pack for a custom theme pack (target: the element that made the sound, when known)
registerSoundPreset("custom", {
  press: (ctx, vol, target) => { /* Web Audio nodes */ },
})

// Or fix one material for the whole app
<GoozzSoundProvider preset="paper">{children}</GoozzSoundProvider>`}
      />

      <h2 className="doc-h2" id="theme-packs">Theme pack extension hook</h2>
      <p className="doc-p">
        Goozz is the default theme pack (<code className="doc-inline">data-theme="goozz"</code>). The token and bridge
        selectors (<code className="doc-inline">:root, [data-palette], [data-theme]</code>) keep named theme packs
        isolated from the system dark fallback so future packs (such as an industrial Forge skin in Phase 2) can swap
        geometry, surface material, motion curves and sound presets without changing a single component API.
      </p>
    </article>
  );
}
