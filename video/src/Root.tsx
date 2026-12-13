import { Composition } from "remotion";
import { CozyLaunch, TOTAL } from "./CozyLaunch";
import { PaperLaunch, PAPER_TOTAL } from "./paper/PaperLaunch";

export const Root = () => (
  <>
    <Composition id="CozyLaunch" component={CozyLaunch} durationInFrames={TOTAL} fps={30} width={1920} height={1080} />
    {/* drawn at 960x540 and rendered at --scale 2: the painter draws at the device pixel ratio, so the pencil stays sharp */}
    <Composition id="CozyPaper" component={PaperLaunch} durationInFrames={PAPER_TOTAL} fps={30} width={960} height={540} />
  </>
);
