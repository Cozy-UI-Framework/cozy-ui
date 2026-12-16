var e=`import { useState } from "react";
import {
  AppShell,
  Workspace,
  Dashboard,
  MetricCard,
  Chart,
  NotificationCenter,
  Onboarding,
  Button,
} from "@/index";
import { Plate } from "../art/plate";
export default function Harvest() {
  const [week, setWeek] = useState(true),
    [read, setRead] = useState(false),
    [guide, showGuide] = useState(false);
  const values = week ? [46, 32, 18] : [21, 26, 14];
  const sum = values.reduce((a, b) => a + b, 0);
  return (
    <AppShell
      aria-label="Harvest ledger"
      toolbar={
        <>
          <strong>Harvest ledger</strong>
          <Button size="sm" variant="outline" onClick={() => showGuide(!guide)}>
            {guide ? "Close guide" : "Guide"}
          </Button>
        </>
      }
    >
      <Workspace>
        {guide && (
          <Onboarding
            steps={[
              {
                title: "Compare harvests",
                content: "Switch weeks to see how the crops changed.",
              },
              {
                title: "Check your inbox",
                content: "Mark a delivery as read to clear it.",
              },
            ]}
            onFinish={() => showGuide(false)}
          />
        )}
        <Dashboard>
          {["Harvest", "Sales", "New plants"].map((label, i) => (
            <MetricCard
              key={label}
              art={
                <Plate
                  name={["barn", "coin", "sprout"][i]}
                  style={{ width: 54, height: 40 }}
                />
              }
              label={label}
              value={[sum + " kg", "$" + sum * 3, week ? 12 : 8][i]}
            />
          ))}
        </Dashboard>
        <div className="flex flex-wrap gap-3 pt-2">
          {["This week", "Last week"].map((name, i) => (
            <Button
              key={name}
              size="sm"
              aria-pressed={week === (i === 0)}
              variant={week === (i === 0) ? "success" : "outline"}
              onClick={() => setWeek(i === 0)}
            >
              {name}
            </Button>
          ))}
        </div>
        <Chart
          label="Harvest by crop"
          data={["Corn", "Rice", "Pumpkin"].map((label, i) => ({
            label,
            value: values[i],
          }))}
          formatValue={(n) => n + " kg"}
        />
        <NotificationCenter
          label="Inbox"
          items={
            read
              ? []
              : [
                  {
                    id: "delivery",
                    unread: true,
                    content: "Fresh seeds arrived at the barn.",
                    action: (
                      <Button size="sm" onClick={() => setRead(true)}>
                        Mark read
                      </Button>
                    ),
                  },
                ]
          }
        />
      </Workspace>
    </AppShell>
  );
}
`;export{e as default};