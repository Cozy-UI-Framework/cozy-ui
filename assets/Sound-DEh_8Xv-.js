import{t as e}from"./CodeBlock-CBRKOyIp.js";import{t}from"./Preview-DTH8HBNG.js";import{_t as n,z as r}from"./index-DyQI7mWF.js";var i=n();function a(){return(0,i.jsxs)(`article`,{children:[(0,i.jsx)(`h1`,{className:`doc-h1`,children:`UI Sound & Theme Packs`}),(0,i.jsx)(`p`,{className:`doc-lead`,children:`Optional procedural Web Audio cues that extend Cozy’s press feel: soft plastic clicks, panel whooshes, rotary detent ticks and drag/drop thuds. Zero audio files to bundle, completely opt-in, with mute, volume and per-cue overrides.`}),(0,i.jsx)(`h2`,{className:`doc-h2`,id:`playground`,children:`Try every cue`}),(0,i.jsx)(t,{ex:r(`sound-demo`)}),(0,i.jsx)(`h2`,{className:`doc-h2`,id:`setup`,children:`Add sound to your app`}),(0,i.jsxs)(`p`,{className:`doc-p`,children:[`Wrap your app (or just a game/simulation screen) in `,(0,i.jsx)(`code`,{className:`doc-inline`,children:`CozySoundProvider`}),`. Controls like `,(0,i.jsx)(`code`,{className:`doc-inline`,children:`Button`}),`, `,(0,i.jsx)(`code`,{className:`doc-inline`,children:`Switch`}),`,`,` `,(0,i.jsx)(`code`,{className:`doc-inline`,children:`Slider`}),`, `,(0,i.jsx)(`code`,{className:`doc-inline`,children:`Knob`}),`,`,` `,(0,i.jsx)(`code`,{className:`doc-inline`,children:`GameShell`}),` and `,(0,i.jsx)(`code`,{className:`doc-inline`,children:`Inventory`}),` play their tactile cues automatically when inside the provider, and stay silent outside it. Pass`,` `,(0,i.jsx)(`code`,{className:`doc-inline`,children:`sound={false}`}),` to silence an individual control.`]}),(0,i.jsx)(e,{title:`App.tsx`,code:`import { CozySoundProvider, useCozySound, Button } from "@0xtrou/cozy-ui"

function RunTestButton({ onRun }: { onRun: () => Promise<void> }) {
  const { play } = useCozySound()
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
    <CozySoundProvider defaultVolume={0.7}>
      <RunTestButton onRun={runPumpTest} />
    </CozySoundProvider>
  )
}`}),(0,i.jsx)(`h2`,{className:`doc-h2`,id:`overrides`,children:`Replace cues or register a sound pack`}),(0,i.jsxs)(`p`,{className:`doc-p`,children:[`Override any cue with a custom Web Audio synth function or a URL to your own audio file, or register a reusable preset with `,(0,i.jsx)(`code`,{className:`doc-inline`,children:`registerSoundPreset`}),`.`]}),(0,i.jsx)(e,{title:`Custom cues`,code:`import { CozySoundProvider, registerSoundPreset } from "@0xtrou/cozy-ui"

// Per-cue override (audio URL or Web Audio synth function)
<CozySoundProvider overrides={{ press: "/sfx/click.wav", success: "/sfx/chime.ogg" }}>
  {children}
</CozySoundProvider>

// Reusable pack for a custom theme pack
registerSoundPreset("custom", {
  press: (ctx, vol) => { /* Web Audio nodes */ },
})`}),(0,i.jsx)(`h2`,{className:`doc-h2`,id:`theme-packs`,children:`Theme pack extension hook`}),(0,i.jsxs)(`p`,{className:`doc-p`,children:[`Cozy is the default theme pack (`,(0,i.jsx)(`code`,{className:`doc-inline`,children:`data-theme="cozy"`}),`). The token and bridge selectors (`,(0,i.jsx)(`code`,{className:`doc-inline`,children:`:root, [data-palette], [data-theme]`}),`) keep named theme packs isolated from the system dark fallback so future packs (such as an industrial Forge skin in Phase 2) can swap geometry, surface material, motion curves and sound presets without changing a single component API.`]})]})}export{a as Sound};