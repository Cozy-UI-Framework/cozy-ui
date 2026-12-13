# Architecture rules

Source: https://framework.solo.engineer/goozz-ui/docs/game-ui/ ("Data in, events out") and /docs/spatial/.

1. UI layer only. Goozz UI does not own game logic, game state or art direction. It draws what you give it.
2. Data in, events out. Components take plain objects and call you back. Keep the real state in your store, server
   snapshot or ECS and pass the components a view of it. Items, cards, entries and markers carry a `data` field typed
   by you, so your own object returns in every event (`onSelect`, `onBuy`, `onPress`).
3. Do not copy state into components to "own" it. A component that needs a value gets a prop; a change is an event
   you handle.
4. Use documented components, props, tokens and APIs only. Look them up with the MCP server (`get_component`,
   `search_docs`) instead of guessing a prop.
5. Style with `--gz-*` tokens and the `gz-*` classes. Art direction (illustrations, game art, 3D models) stays outside
   the kit; icons and art are passed in.
6. Shared selection for simulations: `SelectionProvider` with `Knob`, `Gauge`, `StatusIndicator` and
   `TimeSeriesChart` keeps a 3D scene, a 2D schematic, a chart and an inspector on one `selectedId`.
7. 3D / VR / AR: wrap the `<Canvas>` in `SpatialProvider` and mount `SpatialA11yMirror` once, so every 3D control also
   exists as a keyboard-focusable DOM control. The 3D controls (`SpatialButton`, `SpatialGauge`, ...) take the same
   data and events as their 2D twins.
8. Sound is optional and belongs to the UI layer: `GoozzSoundProvider` around the app or one screen.
9. Existing apps: scope the kit to a wrapper (`data-material`, `data-palette`) and leave the app's body, global styles
   and fonts alone.
