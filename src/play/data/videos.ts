// The two films the store shows. Facts from video/README.md and the kit. Dependency-free.
export const LAUNCH_VIDEO = {
  id: "eufvzhyC2jE",
  url: "https://youtu.be/eufvzhyC2jE",
  embed: "https://www.youtube-nocookie.com/embed/eufvzhyC2jE",
  title: "Goozz UI launch video",
  summary: "A 37-second, 1920 by 1080 launch film. Every component on screen is the real kit CSS (public/r/goozz.css), driven frame by frame with Remotion, and every sound is synthesized in code, so there are no samples or music licences. Source: video/ (the GoozzLaunch composition).",
} as const;

export const PAPER_VIDEO = {
  mp4: "/media/goozz-ui-paper.mp4",
  poster: "/media/goozz-ui-paper.jpg",
  title: "Goozz Paper video",
  summary: "A 40-second tour of the Paper material: the three ways components appear (at once, drawn in, drawn in with the pencil), switching material and palette, pressing buttons and toasts. Every piece is the kit's real painter (src/paper), rendered at 2x from video/ (the GoozzPaper composition). Served from this site, no third party.",
} as const;
