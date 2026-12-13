import { Composition } from "remotion";
import { GoozzLaunch, TOTAL } from "./GoozzLaunch";
import { PaperLaunch, PAPER_TOTAL } from "./paper/PaperLaunch";

export const Root = () => (
  <>
    <Composition id="GoozzLaunch" component={GoozzLaunch} durationInFrames={TOTAL} fps={30} width={1920} height={1080} />
    {/* drawn at 960x540 and rendered at --scale 2: the painter draws at the device pixel ratio, so the pencil stays sharp */}
    <Composition id="GoozzPaper" component={PaperLaunch} durationInFrames={PAPER_TOTAL} fps={30} width={960} height={540} />
  </>
);
