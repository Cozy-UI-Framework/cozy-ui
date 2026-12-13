var e=`import * as React from "react";
import { cn } from "@/lib/utils";
import { bumpScale } from "@/lib/moments";
import { useChangedAt, useMoment } from "@/components/ui/moment-core";

export type ScoreSide = {
  /** The team or player name. Shown in capitals. */
  name: string;
  /** The score. */
  score: number;
  /** Clock time in seconds the score last changed. Pass it in a GoozzFrame; live it is noticed on its own. */
  changedAt?: number;
  /** Colour of the name. Default: \`primary\` for home, \`info\` for away. */
  tone?: "primary" | "info" | "success" | "reward";
};

export type ScoreboardProps = Omit<React.ComponentProps<"div">, "children"> & {
  home: ScoreSide;
  away: ScoreSide;
  /** Text between the two scores. Default "–". */
  separator?: string;
  /** Announce each change to screen readers as a polite live region. Live use only. Default false. */
  live?: boolean;
};

/**
 * A compact score card: two names and two scores, the scores bump when they change. Inside a GoozzFrame it is a pure
 * function of the frame time and each side's \`changedAt\`; live it notices the change itself.
 */
export function Scoreboard({ home, away, separator = "–", live = false, className, ...props }: ScoreboardProps) {
  const { t, frame, reduced } = useMoment();
  const homeChangedAt = useChangedAt(home.score, { t, frame, given: home.changedAt });
  const awayChangedAt = useChangedAt(away.score, { t, frame, given: away.changedAt });
  const homeScale = reduced ? 1 : bumpScale(t, homeChangedAt);
  const awayScale = reduced ? 1 : bumpScale(t, awayChangedAt);
  const announce = live && !frame;
  return (
    <div
      data-slot="scoreboard"
      role={announce ? "status" : undefined}
      aria-live={announce ? "polite" : undefined}
      aria-atomic={live ? true : undefined}
      className={cn("gz-scoreboard", className)}
      {...props}
    >
      <span className="gz-sr-only">{\`\${home.name} \${home.score}, \${away.name} \${away.score}\`}</span>
      <div className="gz-scoreboard__row" aria-hidden="true">
        <span className="gz-scoreboard__name" data-tone={home.tone ?? "primary"}>
          {home.name}
        </span>
        <span className="gz-scoreboard__score">
          <span style={{ scale: homeScale }}>{home.score}</span>
          <span className="gz-scoreboard__sep">{separator}</span>
          <span style={{ scale: awayScale }}>{away.score}</span>
        </span>
        <span className="gz-scoreboard__name" data-tone={away.tone ?? "info"}>
          {away.name}
        </span>
      </div>
    </div>
  );
}
`;export{e as default};