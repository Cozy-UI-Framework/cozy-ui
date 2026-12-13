import{t as e}from"./CodeBlock-CwDvcr1V.js";import{t}from"./Preview-CTd3atP1.js";import{_t as n,z as r}from"./index-D28DpEU1.js";var i=n(),a=[[`press`,`A light, round thock, the pitch dipping a little as it squashes`,`A drop: a rising bubble and a faint glass ting`,`A fingertip tap on paper over the desk`],[`release`,`A light tock, springing back up`,`A smaller, higher drop`,`A paper flick`],[`hover`,`A tiny soft tick`,`A tiny crystal glint`,`A pencil grazing the paper`],[`tick`,`A plastic detent click`,`A crystal tick`,`A pencil tick`],[`panelOpen`,`Air, then a springy pop as the board lifts`,`A breath of air and two glass notes`,`A page turning`],[`panelClose`,`Air, then the board landing on its wall`,`Air falling and a lower glass note`,`A sheet laid down`],[`drag`,`A small pop up`,`A small drop`,`A short rustle`],[`drop`,`A thud and a little bounce`,`Glass set down: a muted knock and a ting`,`A soft paper thump`],[`success`,`Four toy marimba bars going up, C E G C`,`Four glass bells going up, G C E G`,`A pencil tick mark, then two happy taps of the pencil`],[`error`,`A soft two-note "oops" on the toy marimba`,`A soft two-note "oops" in glass`,`A light eraser rubbing back and forth`]];function o(){return(0,i.jsxs)(`article`,{children:[(0,i.jsx)(`h1`,{className:`doc-h1`,children:`UI Sound & Theme Packs`}),(0,i.jsx)(`p`,{className:`doc-lead`,children:`Optional UI sounds that match the material on screen: Plastic thocks and pops, Glass drops and glass, Paper pencil and paper. Every cue is synthesised in code from small physical models: no audio files, no MIDI, no beeps. Completely opt-in, with mute, volume and per-cue overrides.`}),(0,i.jsx)(`h2`,{className:`doc-h2`,id:`playground`,children:`Try every cue`}),(0,i.jsx)(t,{ex:r(`sound-demo`)}),(0,i.jsx)(`h2`,{className:`doc-h2`,id:`language`,children:`Sound design language`}),(0,i.jsx)(`p`,{className:`doc-p`,children:`A sound is part of the material, like its light and its edge. Each cue is rendered sample by sample from a small physical model (resonant modes that ring and die away, filtered noise for contact, friction and air), then passed through a small lofi "tape": the lows are cut, the top is rolled off, and a gentle flutter and warm saturation round it off. Goozz sounds are bright and cheerful on purpose: nothing booms, outcomes go up in a major key, and an error is a soft "oops". Each cue is kept as a buffer. A few takes of each cue are rendered and played in turn, with a slight change of speed, so pressing the same button twice never sounds identical.`}),(0,i.jsx)(`div`,{className:`doc-table-wrap`,children:(0,i.jsxs)(`table`,{className:`doc-table`,children:[(0,i.jsx)(`thead`,{children:(0,i.jsxs)(`tr`,{children:[(0,i.jsx)(`th`,{children:`Cue`}),(0,i.jsx)(`th`,{children:`Plastic: toys you can press`}),(0,i.jsx)(`th`,{children:`Glass: drops and glass`}),(0,i.jsx)(`th`,{children:`Paper: pencil on paper`})]})}),(0,i.jsx)(`tbody`,{children:a.map(([e,t,n,r])=>(0,i.jsxs)(`tr`,{children:[(0,i.jsx)(`td`,{children:(0,i.jsx)(`code`,{className:`doc-inline whitespace-nowrap [overflow-wrap:normal]`,children:e})}),(0,i.jsx)(`td`,{children:t}),(0,i.jsx)(`td`,{children:n}),(0,i.jsx)(`td`,{children:r})]},e))})]})}),(0,i.jsxs)(`ul`,{className:`doc-p list-disc pl-5`,children:[(0,i.jsxs)(`li`,{children:[(0,i.jsx)(`strong`,{children:`Plastic`}),` is light and round: a toy shell that thocks as its face sinks into the wall, pops when a board springs up and bounces once when something lands. Nothing is sharp.`]}),(0,i.jsxs)(`li`,{children:[(0,i.jsx)(`strong`,{children:`Glass`}),` is high and clear: the press is a drop (a bubble's pitch rises as it closes, like the swell on screen) and its edges are light, thin, slightly detuned glass partials with a breath of air.`]}),(0,i.jsxs)(`li`,{children:[(0,i.jsx)(`strong`,{children:`Paper`}),` is matte: taps, pencil grazes, page turns and an eraser, without any ringing tone except the pencil's own small wooden knock.`]})]}),(0,i.jsxs)(`p`,{className:`doc-p`,children:[`The default pack, `,(0,i.jsx)(`code`,{className:`doc-inline`,children:`goozz`}),`, follows the material of the piece that made the sound (the nearest`,` `,(0,i.jsx)(`code`,{className:`doc-inline`,children:`data-material`}),`), so one page can mix all three. To fix one, pass`,` `,(0,i.jsx)(`code`,{className:`doc-inline`,children:`preset="plastic"`}),`, `,(0,i.jsx)(`code`,{className:`doc-inline`,children:`"glass"`}),` or `,(0,i.jsx)(`code`,{className:`doc-inline`,children:`"paper"`}),`. When you play a cue yourself, pass the element: `,(0,i.jsx)(`code`,{className:`doc-inline`,children:`play("success", buttonRef.current)`}),`.`]}),(0,i.jsx)(`h2`,{className:`doc-h2`,id:`setup`,children:`Add sound to your app`}),(0,i.jsxs)(`p`,{className:`doc-p`,children:[`Wrap your app (or just a game/simulation screen) in `,(0,i.jsx)(`code`,{className:`doc-inline`,children:`GoozzSoundProvider`}),`. Controls like `,(0,i.jsx)(`code`,{className:`doc-inline`,children:`Button`}),`, `,(0,i.jsx)(`code`,{className:`doc-inline`,children:`Switch`}),`,`,` `,(0,i.jsx)(`code`,{className:`doc-inline`,children:`Slider`}),`, `,(0,i.jsx)(`code`,{className:`doc-inline`,children:`Knob`}),`,`,` `,(0,i.jsx)(`code`,{className:`doc-inline`,children:`GameShell`}),` and `,(0,i.jsx)(`code`,{className:`doc-inline`,children:`Inventory`}),` play their tactile cues automatically when inside the provider, and stay silent outside it. Pass`,` `,(0,i.jsx)(`code`,{className:`doc-inline`,children:`sound={false}`}),` to silence an individual control.`]}),(0,i.jsx)(e,{title:`App.tsx`,code:`import { GoozzSoundProvider, useGoozzSound, Button } from "@0xtrou/goozz-ui"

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
}`}),(0,i.jsx)(`h2`,{className:`doc-h2`,id:`overrides`,children:`Replace cues or register a sound pack`}),(0,i.jsxs)(`p`,{className:`doc-p`,children:[`Override any cue with a custom Web Audio synth function or a URL to your own audio file, or register a reusable preset with `,(0,i.jsx)(`code`,{className:`doc-inline`,children:`registerSoundPreset`}),`.`]}),(0,i.jsx)(e,{title:`Custom cues`,code:`import { GoozzSoundProvider, registerSoundPreset } from "@0xtrou/goozz-ui"

// Per-cue override (audio URL or Web Audio synth function)
<GoozzSoundProvider overrides={{ press: "/sfx/click.wav", success: "/sfx/chime.ogg" }}>
  {children}
</GoozzSoundProvider>

// Reusable pack for a custom theme pack (target: the element that made the sound, when known)
registerSoundPreset("custom", {
  press: (ctx, vol, target) => { /* Web Audio nodes */ },
})

// Or fix one material for the whole app
<GoozzSoundProvider preset="paper">{children}</GoozzSoundProvider>`}),(0,i.jsx)(`h2`,{className:`doc-h2`,id:`theme-packs`,children:`Theme pack extension hook`}),(0,i.jsxs)(`p`,{className:`doc-p`,children:[`Goozz is the default theme pack (`,(0,i.jsx)(`code`,{className:`doc-inline`,children:`data-theme="goozz"`}),`). The token and bridge selectors (`,(0,i.jsx)(`code`,{className:`doc-inline`,children:`:root, [data-palette], [data-theme]`}),`) keep named theme packs isolated from the system dark fallback so future packs (such as an industrial Forge skin in Phase 2) can swap geometry, surface material, motion curves and sound presets without changing a single component API.`]})]})}export{o as Sound};