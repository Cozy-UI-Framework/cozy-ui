# @0xtrou/goozz-ui-xr-emulator

Installs an emulated Meta Quest headset as `navigator.xr`, so an immersive VR or AR session can be entered and tested in a desktop browser without a headset. It is built on [IWER](https://github.com/meta-quest/immersive-web-emulation-runtime) (Meta's Immersive Web Emulation Runtime, MIT) and is its only dependency. It is not a renderer and not a GPU: it lets a session start, nothing more.

Built for Goozz Spatial, it works with any WebXR app. It is separate from `@0xtrou/goozz-ui` on purpose: the kit never imports it.

## Install

Once published: `pnpm add -D @0xtrou/goozz-ui-xr-emulator`. Until then it is built in the Goozz UI repo with `pnpm build:xr-emulator`.

## Use, in development only

```ts
// main.tsx, before the app renders
if (import.meta.env.DEV && new URLSearchParams(location.search).has("xr-emulate")) {
  const { installXREmulator } = await import("@0xtrou/goozz-ui-xr-emulator");
  installXREmulator(); // before createRoot, before any XR store is used
}
```

`import.meta.env.DEV` is false in a production build, so the bundler drops the branch and `iwer` stays out of the bundle. Never import the package statically from app code.

## API

- `installXREmulator(options?)`: installs the headset and returns a handle; idempotent, call it before any XR store is used.
- `InstallXREmulatorOptions`: `device` (`"metaQuest3"` default, `"metaQuestPro"`, `"metaQuest2"`), `pose` (`[x, y, z]` start of the headset), `ipd` (metres, default 0).
- `XREmulatorHandle`: `device` (the IWER `XRDevice`, to move the headset or controllers) and `uninstall()`.
- `XREmulatorDevice`: the device names.

## In tests

```js
await page.goto("http://localhost:5173/?xr-emulate");
await page.getByRole("button", { name: "Enter VR" }).click();
```

## Limits

On SwiftShader or in CI this proves that sessions start, that the scene renders and that nothing throws. It does not prove frame rate, real optics, multiview, or real controller and hand input. It depends on `iwer` alone and must never depend on a copy of the 3D library.

Goozz UI's own `pnpm xr` check (`scripts/xr-check.mjs` in the repo) uses it through the docs flag `?xr=emulate`.
