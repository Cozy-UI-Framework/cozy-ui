import { XRDevice, metaQuest2, metaQuest3, metaQuestPro } from "iwer";

export type XREmulatorDevice = "metaQuest3" | "metaQuestPro" | "metaQuest2";

export type InstallXREmulatorOptions = {
  /** Headset to emulate. Default "metaQuest3". */
  device?: XREmulatorDevice;
  /** Where the headset starts, in metres in the reference space: [x, y, z]. Default: the headset's own start pose. */
  pose?: [number, number, number];
  /** Distance between the eyes in metres. Default 0 (both eyes see the same view, cheaper to render), as in the XR library's own emulator. */
  ipd?: number;
};

export type XREmulatorHandle = {
  /** The IWER device: move the headset or controllers (device.position, device.controllers). */
  device: XRDevice;
  /** Restores navigator.xr and the other globals IWER replaced; the next install starts afresh. */
  uninstall: () => void;
};

const HEADSETS = { metaQuest3, metaQuestPro, metaQuest2 } as const;

let installed: XREmulatorHandle | undefined;

/**
 * Installs an emulated headset as navigator.xr. Call it BEFORE the app's XR store is created or used.
 * Idempotent: a second call returns the first handle and ignores its options. Throws if there is no navigator.
 */
export function installXREmulator(options: InstallXREmulatorOptions = {}): XREmulatorHandle {
  if (typeof navigator === "undefined") throw new Error("installXREmulator needs a browser: navigator is undefined");
  if (installed) return installed;
  const device = new XRDevice(HEADSETS[options.device ?? "metaQuest3"]);
  device.ipd = options.ipd ?? 0;
  if (options.pose) device.position.set(options.pose[0], options.pose[1], options.pose[2]);
  // A desktop Chromium already has a native navigator.xr; IWER skips installing over it unless forced.
  device.installRuntime({ forceInstall: true });
  installed = {
    device,
    uninstall: () => {
      device.uninstallRuntime();
      installed = undefined;
    },
  };
  return installed;
}
