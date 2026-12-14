// The films the store shows. Facts from video/README.md and the kit. Dependency-free.
export const LAUNCH_VIDEO = {
  id: "eufvzhyC2jE",
  url: "https://youtu.be/eufvzhyC2jE",
  embed: "https://www.youtube-nocookie.com/embed/eufvzhyC2jE",
  title: "Goozz UI launch video",
  /** Length and frame size, for the page's VideoObject (the summary says the same in words; a test keeps them equal). */
  seconds: 37, width: 1920, height: 1080,
  summary: "A 37-second, 1920 by 1080 launch film. Every component on screen is the real kit CSS (public/r/goozz.css), driven frame by frame with Remotion, and every sound is synthesized in code, so there are no samples or music licences. Source: video/ (the GoozzLaunch composition).",
} as const;

export const PAPER_VIDEO = {
  mp4: "/media/goozz-ui-paper.mp4",
  poster: "/media/goozz-ui-paper.jpg",
  title: "Goozz Paper video",
  seconds: 40, width: 1280, height: 720,
  /** The day the file was added to this site (its first commit). */
  uploaded: "2026-12-13",
  summary: "A 40-second tour of the Paper material: the three ways components appear (at once, drawn in, drawn in with the pencil), switching material and palette, pressing buttons and toasts. Every piece is the kit's real painter (src/paper), rendered at 2x from video/ (the GoozzPaper composition). Served from this site, no third party.",
} as const;

/**
 * A short animated story made with Goozz UI, published on YouTube by Solo Engineer. Only what is known is here: the title and channel
 * (YouTube oEmbed), the id and the owner's own thumbnail (stored as the poster). The length and the upload date are not known, so they
 * are not claimed: the page's VideoObject leaves out duration and uploadDate.
 */
export const AEGON_VIDEO = {
  id: "aN1HLmfZhbU",
  url: "https://www.youtube.com/watch?v=aN1HLmfZhbU",
  embed: "https://www.youtube-nocookie.com/embed/aN1HLmfZhbU",
  title: "Aegon conquest Westeros - created with Goozz UI",
  channel: "Solo Engineer",
  channelUrl: "https://www.youtube.com/@solo_engineer_bruh",
  /** The poster served from this site: the thumbnail of the owner's own video (a coloured-pencil card), on a matching paper background. */
  poster: "/play/art/aegon-film@2x.webp",
  summary: "A short animated story made with Goozz UI components, published on YouTube by Solo Engineer. It is the owner's own video: the poster is its thumbnail, a coloured-pencil card titled \"The Targaryen Conquest\".",
} as const;

/** The films that load from YouTube on a press (privacy-friendly youtube-nocookie.com embed): item id -> the video and the words of its poster. */
export const YOUTUBE_FILMS = {
  "launch-film": { video: LAUNCH_VIDEO, label: "Watch the launch film", note: "37 seconds. Nothing is requested from YouTube until you press this." },
  "aegon-film": { video: AEGON_VIDEO, label: "Watch the film", note: "Nothing is requested from YouTube until you press this." },
} as const;
