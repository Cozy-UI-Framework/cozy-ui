import { useState } from "react";
import { capsuleArt, SIZES } from "../art";
import { YOUTUBE_FILMS } from "../data/videos";
import { useProgress } from "../progress";
import { Play } from "./icons";

/** The ids of the films that load from YouTube on a press. */
export const isYouTubeFilm = (id: string): id is keyof typeof YOUTUBE_FILMS => id in YOUTUBE_FILMS;

/** A film hosted on YouTube (the launch film, the Aegon film). YouTube is not contacted until the visitor presses the poster, and then only youtube-nocookie.com. */
export function LaunchVideo({ id = "launch-film", className = "", size = "page" }: { id?: keyof typeof YOUTUBE_FILMS; className?: string; size?: keyof typeof SIZES }) {
  const [loaded, setLoaded] = useState(false);
  const progress = useProgress();
  const { video, label, note } = YOUTUBE_FILMS[id];
  const art = capsuleArt(id);
  return (
    <div className={`pl-video pl-video--${id} ${className}`}>
      {loaded ? (
        <iframe
          className="pl-video__frame" title={video.title} src={`${video.embed}?autoplay=1&rel=0`}
          allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen referrerPolicy="strict-origin-when-cross-origin"
        />
      ) : (
        <button type="button" className="pl-video__poster" onClick={() => { setLoaded(true); progress.video(); }}>
          {art ? <img className="pl-video__img" src={art.src} srcSet={art.srcSet} sizes={SIZES[size]} alt="" width={616} height={353} decoding="async" /> : <span className="pl-video__scene" aria-hidden />}
          <span className="pl-video__play"><Play size={40} tint={false} aria-hidden /></span>
          <span className="pl-video__title">{label}</span>
          <span className="pl-video__note">{note}</span>
        </button>
      )}
    </div>
  );
}
