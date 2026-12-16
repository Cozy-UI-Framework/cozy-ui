var e=`import { useState } from "react";
import {
  AppShell,
  Sidebar,
  Inspector,
  Workspace,
  SplitPane,
  PropertyGrid,
  Button,
  Switch,
  Input,
  CommandPalette,
} from "@/index";
import { Plate } from "../art/plate";
const crops = ["Pumpkin", "Corn", "Rice"];
export default function GardenStudio() {
  const [id, pick] = useState(0);
  const [plots, setPlots] = useState(() =>
    crops.map((name, i) => ({ name, water: i !== 1 })),
  );
  const plot = plots[id];
  function edit(change: Partial<typeof plot>) {
    setPlots((old) => old.map((p, i) => (i === id ? { ...p, ...change } : p)));
  }
  return (
    <AppShell
      aria-label="Garden studio"
      menuLabel="Plots"
      toolbar={
        <>
          <strong>Garden studio</strong>
          <CommandPalette
            title="Find a plot"
            trigger={
              <Button size="sm" variant="reward">
                Find plot
              </Button>
            }
            commands={crops.map((crop, i) => ({
              id: crop,
              label: plots[i].name || crop,
              keywords: [crop],
              onSelect: () => pick(i),
            }))}
          />
        </>
      }
      sidebar={
        <Sidebar aria-label="Plots">
          {crops.map((crop, i) => (
            <Button
              type="button"
              key={crop}
              variant={i === id ? "success" : "outline"}
              size="sm"
              aria-current={i === id ? "page" : undefined}
              onClick={() => pick(i)}
            >
              {crop}
            </Button>
          ))}
        </Sidebar>
      }
    >
      <SplitPane
        storageKey="goozz.demo.garden.width"
        defaultSize={53}
        secondary={
          <Inspector aria-label="Plot settings">
            <strong>Plot settings</strong>
            <label className="grid gap-2">
              Name
              <Input
                maxLength={36}
                value={plot.name}
                onChange={(e) => edit({ name: e.target.value })}
              />
            </label>
            <PropertyGrid>
              <dt>Plot</dt>
              <dd>0{id + 1}</dd>
              <dt>Water</dt>
              <dd>
                <Switch
                  aria-label="Auto water"
                  checked={plot.water}
                  onCheckedChange={(water) => edit({ water })}
                />
              </dd>
            </PropertyGrid>
          </Inspector>
        }
      >
        <Workspace className="justify-items-center text-center">
          <Plate
            name={crops[id].toLowerCase()}
            style={{ width: "100%", height: 152 }}
          />
          <strong className="text-xl">{plot.name || crops[id]}</strong>
          <span>{plot.water ? "Automatic watering" : "Water by hand"}</span>
        </Workspace>
      </SplitPane>
    </AppShell>
  );
}
`;export{e as default};