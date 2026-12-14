# Pump Station

Interactive 3D pump station combining GameShell, synced 2D/3D valve selection, 3D SpatialButton & SpatialGauge mounted on the pump body, live TimeSeriesChart, GoozzSound feedback, geometric occlusion and Desktop 3D / VR / AR modes.

- Store page: https://www.goozz.io/play/pump-station/
- Launch: https://www.goozz.io/demos/pump-station/
- Source: https://github.com/goozz-ui/goozz-ui/blob/main/src/docs/examples/demo-pump-station.tsx
- Shelf: Apps and HUDs
- Tags: 3D, VR, AR, simulation
- License: MIT

## What is inside

- Synced 2D and 3D valve selection
- 3D buttons and gauges mounted on the pump body
- A live time-series chart
- Desktop 3D, VR and AR modes

## Get it

Install:

```bash
npm install @goozz-ui/ui three @react-three/fiber @react-three/xr
```

Parts this one is built from:

```tsx
import { Knob, Gauge, StatusIndicator, GoozzSoundProvider } from "@goozz-ui/ui";
import { SpatialProvider, SpatialA11yMirror } from "@goozz-ui/ui/spatial";
```

The full source of this scene is the file below: read it, copy it, change it.
