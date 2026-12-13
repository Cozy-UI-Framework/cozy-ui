// Docs only. `?xr=emulate` installs an emulated Meta Quest 3 (@0xtrou/goozz-ui-xr-emulator) so the docs stage's
// "Enter WebXR VR/AR" buttons work in a desktop browser. Without the flag nothing is loaded or changed. `pnpm xr`
// (scripts/xr-check.mjs) opens the docs with this flag.

/** True when the page was opened with ?xr=emulate. */
export const xrEmulateRequested = (search: string): boolean => new URLSearchParams(search).get("xr") === "emulate";

/** Loads the emulator package (its own chunk, with iwer) and installs it; the stage switch then starts on. Call before the app mounts. */
export async function installDocsEmulator(): Promise<void> {
  const { installDocsEmulatorFromFlag } = await import("./xr-emulation");
  await installDocsEmulatorFromFlag();
}
