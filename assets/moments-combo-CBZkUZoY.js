var e=`import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardTitle } from "@/components/ui/card";
import { ComboCounter } from "@/components/ui/combo-counter";
import { useGoozzTime } from "@/components/ui/goozz-frame";
import { CharacterPortrait } from "@/components/ui/character-portrait";
import { CutIn } from "@/components/ui/cut-in";
import { ScreenFlash } from "@/components/ui/screen-flash";
import { Scoreboard } from "@/components/ui/scoreboard";
import { SkillCharge } from "@/components/ui/skill-charge";
import { VictoryBanner } from "@/components/ui/victory-banner";
import { ScrubStage } from "./moment-stage";

/* One 7.5 s combo: two cut-ins, a combo counter that climbs, a skill charge, a flash and a victory banner. */
function Scene() {
  const t = useGoozzTime();
  const combo = t >= 3.4 ? 3 : t >= 2.0 ? 2 : t >= 0.6 ? 1 : 0;
  const comboAt = [undefined, 0.6, 2.0, 3.4][combo];
  return (
    <>
      <div className="absolute inset-0" style={{ background: "linear-gradient(180deg, var(--gz-page-sky, var(--gz-surface-sunken)) 0 62%, var(--gz-success) 62% 100%)" }} />
      <div className="absolute left-1/2 top-[4%] flex -translate-x-1/2 items-center gap-2">
        <Scoreboard home={{ name: "Sun", score: t >= 6.0 ? 1 : 0, changedAt: 6.0 }} away={{ name: "Moon", score: 0, tone: "info" }} style={{ fontSize: "0.7rem" }} />
        <ComboCounter count={combo} changedAt={comboAt} style={{ fontSize: "0.7rem" }} />
      </div>
      <CutIn
        at={0.6}
        tone="primary"
        title="PETAL BURST!"
        badges={
          <>
            <Badge variant="secondary">COMBO ×1</Badge>
            <Badge variant="outline">Round 1</Badge>
          </>
        }
        portrait={<CharacterPortrait framed size="100%" mood="focus" topper="sprout" label="Hero with a sprout" />}
      />
      <CutIn
        at={2.0}
        side="right"
        tone="info"
        title="MOON DASH"
        badges={
          <>
            <Badge variant="secondary">COMBO ×2</Badge>
            <Badge variant="outline">Round 2</Badge>
          </>
        }
        portrait={<CharacterPortrait framed size="100%" mood="focus" topper="ears" label="Hero with ears" />}
      />
      <SkillCharge
        at={3.4}
        from={3.7}
        to={5.3}
        until={5.7}
        name={["SUN", "BLAZE!!"]}
        portrait={<CharacterPortrait framed size="100%" mood="focus" topper="ears" label="Hero with ears" />}
      />
      <ScreenFlash at={[5.7, 6.0]} />
      <VictoryBanner at={6.0} text="LEVEL UP!" scale={0.55}>
        <Card className="px-4 py-2">
          <CardContent className="flex flex-col items-center gap-2 p-0">
            <CardTitle>Round clear!</CardTitle>
            <CardDescription>Petal Burst → Moon Dash → Sun Blaze</CardDescription>
            <div className="flex gap-2">
              <Badge variant="secondary">COMBO ×3</Badge>
              <Badge variant="success">+300</Badge>
            </div>
          </CardContent>
        </Card>
      </VictoryBanner>
    </>
  );
}

export default function MomentsCombo() {
  return (
    <ScrubStage duration={7.5} initial={4.4} playable className="aspect-[4/5]">
      <Scene />
    </ScrubStage>
  );
}
`;export{e as default};