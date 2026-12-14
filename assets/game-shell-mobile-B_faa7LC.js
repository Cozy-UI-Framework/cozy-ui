var e=`import * as React from "react";
import {
  GameShell,
  GameShellActionBar,
  GameShellHud,
  GameShellMenu,
  GameShellMenuItem,
  GameShellMenuLabel,
  GameShellOverlay,
  GameShellStage,
  GameShellStrip,
} from "@/components/ui/game-shell";
import { Button } from "@/components/ui/button";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { CircleQuestionMark, Coin, Rice, RotateCcw, Sprout, Volume2, VolumeX } from "@goozz-ui/icons";

const TOOLS = ["Hoe", "Can", "Seeds", "Basket", "Sickle"];

/** A phone game screen in a 360 px frame: one compact HUD row with the "⋯" menu at its right, the board filling the
 *  stage, and the tool strip and the primary action in the thumb zone. On a phone the menu is a bottom sheet. */
export default function GameShellMobileDemo() {
  const [coins, setCoins] = React.useState(12);
  const [ripe, setRipe] = React.useState<number[]>([1, 4, 8]);
  const [tool, setTool] = React.useState("Basket");
  const [muted, setMuted] = React.useState(false);
  const [help, setHelp] = React.useState(false);

  const pick = (i: number) => {
    if (!ripe.includes(i)) return;
    setRipe((r) => r.filter((x) => x !== i));
    setCoins((c) => c + 5);
  };

  return (
    <div className="mx-auto w-full max-w-[360px]" style={{ height: 600 }}>
      <GameShell layout="fill" className="rounded-[var(--gz-radius-xl)] border-3 border-[var(--gz-outline)]" style={{ background: "var(--gz-page)" }}>
        <GameShellHud position="top" compact docked>
          <span className="gz-badge gz-badge--outline gap-1 px-3 py-1 text-base"><Coin size={20} aria-hidden /><span className="tabular-nums">{coins}</span><span className="sr-only">coins</span></span>
          <GameShellMenu title="Field menu">
            <GameShellMenuItem icon={<RotateCcw size={20} tint={false} />} onClick={() => { setCoins(12); setRipe([1, 4, 8]); }}>Restart</GameShellMenuItem>
            <GameShellMenuItem icon={muted ? <VolumeX size={20} tint={false} /> : <Volume2 size={20} tint={false} />} pressed={!muted} detail={muted ? "Off" : "On"} onClick={() => setMuted((m) => !m)}>
              Sound
            </GameShellMenuItem>
            <GameShellMenuLabel>Help</GameShellMenuLabel>
            <GameShellMenuItem icon={<CircleQuestionMark size={20} tint={false} />} onClick={() => setHelp(true)}>How to play</GameShellMenuItem>
          </GameShellMenu>
        </GameShellHud>
        <GameShellStage label="Field">
          <div className="grid h-full grid-cols-3 content-center gap-3 p-3">
            {[...Array(9).keys()].map((i) => (
              <button
                key={i}
                type="button"
                onClick={() => pick(i)}
                aria-label={ripe.includes(i) ? \`Plot \${i + 1}: ripe, pick it\` : \`Plot \${i + 1}: growing\`}
                className="gz-card gz-card--interactive aspect-square items-center justify-center p-0 text-2xl"
                style={{ font: "inherit" }}
              >
                {ripe.includes(i) ? <Rice size={36} aria-hidden /> : <Sprout size={28} aria-hidden />}
              </button>
            ))}
          </div>
        </GameShellStage>
        <GameShellActionBar>
          <GameShellStrip>
            <ToggleGroup type="single" value={tool} onValueChange={(v) => v && setTool(v)} aria-label="Tool">
              {TOOLS.map((t) => <ToggleGroupItem key={t} value={t}>{t}</ToggleGroupItem>)}
            </ToggleGroup>
          </GameShellStrip>
          <Button variant="reward" disabled={!ripe.length} onClick={() => { setCoins((c) => c + ripe.length * 5); setRipe([]); }}>
            Pick all
          </Button>
        </GameShellActionBar>
        <GameShellOverlay layerId="field-help" open={help} onOpenChange={setHelp} title="How to play" size="sm">
          <p className="m-0 text-sm">Tap a ripe plot to pick it, or Pick all. Everything else is in the ⋯ menu.</p>
        </GameShellOverlay>
      </GameShell>
    </div>
  );
}
`;export{e as default};