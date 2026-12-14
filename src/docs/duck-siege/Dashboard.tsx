import {
  Tabs,
  TabsList,
  TabsTrigger,
  TabsContent,
  TimeSeriesChart,
  Leaderboard,
  DataTable,
  Achievements,
  Card,
  Badge,
} from "@/index";
import { Trophy } from "@goozz-ui/icons";
import { machines, type Run } from "./game";
export function Dashboard({ runs }: { runs: Run[] }) {
  const best = Math.max(0, ...runs.map((r) => r.wave)),
    kills = runs.reduce((v, r) => v + r.kills, 0),
    score = Math.max(0, ...runs.map((r) => r.score));
  const goals = [
    ["First stand", 1, runs.length],
    ["Gatekeeper", 5, best],
    ["Royal guard", 10, best],
    ["Fox catcher", 100, kills],
  ] as const;
  return (
    <Tabs defaultValue="Overview">
      <TabsList>
        {["Overview", "Runs", "Ranks", "Badges"].map((t) => (
          <TabsTrigger key={t} value={t}>
            {t}
          </TabsTrigger>
        ))}
      </TabsList>
      <TabsContent value="Overview">
        <div className="metrics">
          {["Best wave", "High score", "Defeated", "Runs", "Time (s)"].map(
            (label, i) => (
              <Card key={label}>
                <small>{label}</small>
                <strong>
                  {
                    [
                      best,
                      score,
                      kills,
                      runs.length,
                      Math.round(runs.reduce((s, r) => s + r.time, 0)),
                    ][i]
                  }
                </strong>
              </Card>
            ),
          )}
        </div>
        {runs.length > 1 ? (
          <TimeSeriesChart
            title="Last 20 scores"
            height={140}
            series={[
              {
                id: "score",
                label: "Score",
                area: true,
                points: runs
                  .slice(-20)
                  .map((r) => ({ t: r.date, value: r.score })),
              },
            ]}
          />
        ) : (
          <p>Finish two runs to chart your scores.</p>
        )}
        <h3>Defeats by machine</h3>
        <div className="row">
          {machines.slice(0, 5).map(([label], i) => (
            <Badge variant="reward" key={i}>
              {label} · {runs.reduce((s, r) => s + r.stats[i], 0)}
            </Badge>
          ))}
        </div>
      </TabsContent>
      <TabsContent value="Runs">
        <DataTable
          label="Run history"
          columns={["wave", "score", "kills", "time"].map((k) => ({
            accessorKey: k,
            header: k === "time" ? "Seconds" : k.toUpperCase(),
          }))}
          data={[...runs].reverse()}
        />
      </TabsContent>
      <TabsContent value="Ranks">
        <Leaderboard
          entries={[...runs]
            .sort((a, b) => b.score - a.score)
            .slice(0, 10)
            .map((r, i) => ({
              id: String(r.date),
              rank: i + 1,
              name: "Wave " + r.wave,
              subtitle: new Date(r.date).toLocaleString("en-US"),
              score: r.score,
            }))}
        />
      </TabsContent>
      <TabsContent value="Badges">
        <Achievements
          achievements={goals.map(([name, target, current], i) => ({
            name,
            id: String(i),
            description: [
              "Finish one run",
              "Reach wave 5",
              "Reach wave 10",
              "Defeat 100 enemies",
            ][i],
            icon: <Trophy />,
            progress: { current: Math.min(current, target), target },
            unlockedAt: current >= target ? runs.at(-1)?.date : undefined,
          }))}
        />
      </TabsContent>
    </Tabs>
  );
}
