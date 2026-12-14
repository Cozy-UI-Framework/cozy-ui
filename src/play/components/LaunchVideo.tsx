import { useState } from "react";
import { capsuleArt } from "../art";
import { LAUNCH_VIDEO } from "../data/inventory";
import { useProgress } from "../progress";
import { Play } from "./icons";

/** The launch film. YouTube is not contacted until the visitor presses the poster, and then only youtube-nocookie.com. */
export function LaunchVideo({ className = "" }: { className?: string }) {
  const [loaded, setLoaded] = useState(false);
  const progress = useProgress();
  const art = capsuleArt("launch-film");
  return (
    <div className={`pl-video ${className}`}>
      {loaded ? (
        <iframe
          className="pl-video__frame" title={LAUNCH_VIDEO.title} src={`${LAUNCH_VIDEO.embed}?autoplay=1&rel=0`}
          allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen referrerPolicy="strict-origin-when-cross-origin"
        />
      ) : (
        <button type="button" className="pl-video__poster" onClick={() => { setLoaded(true); progress.video(); }}>
          {art ? <img className="pl-video__img" src={art.src} srcSet={art.srcSet} alt="" width={616} height={353} decoding="async" /> : <span className="pl-video__scene" aria-hidden />}
          <span className="pl-video__play"><Play size={40} tint={false} aria-hidden /></span>
          <span className="pl-video__title">Watch the launch film</span>
          <span className="pl-video__note">37 seconds. Nothing is requested from YouTube until you press this.</span>
        </button>
      )}
    </div>
  );
}
