var e=`import * as React from "react";
import { Button } from "@/components/ui/button";
import {
  ExportFrame,
  formats,
  palettes,
  surfaces,
  type Format,
  type Palette,
  type Finish,
  type ImageType,
} from "@/creative";
import { TeaPrint } from "../creative/tea";

export default function CreativeStudio() {
  const [format, setFormat] = React.useState<Format>("wide");
  const [palette, setPalette] = React.useState<Palette>("village");
  const [material, setMaterial] = React.useState<Finish>("paper");
  const [frame, setFrame] = React.useState(0),
    [play, setPlay] = React.useState(false);
  const [error, setError] = React.useState("");
  const stage = React.useRef<HTMLDivElement>(null);
  const start = React.useRef(0);
  React.useEffect(() => {
    if (!play) return;
    let id = 0;
    const tick = (now: number) => {
      const f = Math.min(299, Math.floor((now - start.current) * 0.03));
      setFrame(Math.max(0, f));
      if (f === 299) setPlay(false);
      else id = requestAnimationFrame(tick);
    };
    id = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(id);
  }, [play]);
  async function save(type: ImageType) {
    setPlay(false);
    try {
      const blob = await ExportFrame(
        stage.current!.querySelector("svg")!,
        type,
      );
      const link = document.createElement("a");
      link.href = URL.createObjectURL(blob);
      link.download = "matcha-" + frame + "." + type;
      link.click();
      setTimeout(() => URL.revokeObjectURL(link.href), 1000);
      setError("");
    } catch (e) {
      setError(String(e));
    }
  }
  const [w, h] = formats[format];
  return (
    <div className="grid w-full min-w-0 gap-3" data-creative-studio="">
      <div className="flex flex-wrap gap-3">
        <label>
          Size{" "}
          <select
            value={format}
            onChange={(e) => setFormat(e.target.value as Format)}
          >
            {Object.entries(formats).map(([k, [x, y]]) => (
              <option value={k} key={k}>
                {x} × {y}
              </option>
            ))}
          </select>
        </label>
        <label>
          Palette{" "}
          <select
            value={palette}
            onChange={(e) => setPalette(e.target.value as Palette)}
          >
            {Object.keys(palettes).map((k) => (
              <option key={k}>{k}</option>
            ))}
          </select>
        </label>
        <label>
          Finish{" "}
          <select
            value={material}
            onChange={(e) => setMaterial(e.target.value as Finish)}
          >
            {Object.keys(surfaces).map((k) => (
              <option key={k}>{k}</option>
            ))}
          </select>
        </label>
      </div>
      <div
        ref={stage}
        style={{ width: "100%", maxWidth: (480 * w) / h, margin: "auto" }}
      >
        <TeaPrint
          label="Matcha Morning, a kitten in a teacup"
          format={format}
          palette={palette}
          material={material}
          frame={frame}
        />
      </div>
      <div className="flex items-center gap-3">
        <Button
          onClick={() => {
            start.current =
              performance.now() - (frame === 299 ? 0 : frame) / 0.03;
            setPlay(!play);
          }}
        >
          {play ? "Pause" : frame === 299 ? "Replay" : "Play"}
        </Button>
        <input
          aria-label="Video frame"
          className="min-w-0 flex-1"
          type="range"
          min="0"
          max="299"
          value={frame}
          onChange={(e) => {
            setPlay(false);
            setFrame(e.target.valueAsNumber);
          }}
        />
        <output>{frame} / 299</output>
      </div>
      <div className="flex flex-wrap gap-2">
        {(["png", "webp", "svg"] as const).map((type) => (
          <Button key={type} onClick={() => void save(type)}>
            {type.toUpperCase()}
          </Button>
        ))}
      </div>
      {error && <p role="alert">{error}</p>}
    </div>
  );
}
`;export{e as default};