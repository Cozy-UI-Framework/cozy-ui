import { MATERIALS } from "../pages/home/materials-data";
import { palettes } from "./PaletteButton";
import { setMaterial, setPalette, setPaperMotion, useMaterial, usePalette, usePaperMotion } from "./palette";

export const sizes = {
  Fit: [0, 0], Phone: [390, 844], Landscape: [844, 390], Tablet: [768, 1024], Desktop: [1280, 800],
};
export type Size = keyof typeof sizes;

export function Inspector({ size, resize, muted, mute }: {
  size: Size; resize: (s: Size) => void; muted: boolean; mute: (value: boolean) => void;
}) {
  const palette = usePalette(), material = useMaterial(), motion = usePaperMotion();
  return <div className="doc-inspector">
    <fieldset>
      <legend>Stage size</legend>
      {Object.entries(sizes).map(([name, [width, height]]) => (
        <button type="button" key={name} aria-pressed={size === name} onClick={() => resize(name as Size)}>
          {name}<span>{width ? width + " × " + height : "Available space"}</span>
        </button>
      ))}
    </fieldset>
    <label>Palette<select value={palette} onChange={(e) => setPalette(e.target.value)}>
      <option value="auto">Auto</option>
      {palettes.map(([key, p]) => <option key={key} value={key}>{p.label}</option>)}
    </select></label>
    <label>Material<select value={material} onChange={(e) => setMaterial(e.target.value)}>
      {MATERIALS.filter((m) => m.status === "ready").map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
    </select></label>
    {material === "paper" && <label>Paper motion<select value={motion} onChange={(e) => setPaperMotion(e.target.value)}>
      <option value="off">Off</option><option value="draw">Draw</option><option value="pencil">Pencil</option>
    </select></label>}
    <button type="button" aria-pressed={!muted} onClick={() => mute(!muted)}>UI sound <span>{muted ? "Off" : "On"}</span></button>
    <small>Appearance applies across Docs. Stage size and sound apply to this preview.</small>
  </div>;
}
