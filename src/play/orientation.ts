type Rotation = { lock?: (mode: "landscape") => Promise<void>; unlock?: () => void };

// A pending lock can resolve after leaving Play. Release it unless a newer game owns it.
let owner: symbol | undefined;
export function requestLandscape(screen: Rotation) {
  const token = Symbol();
  owner = token;
  const release = () => {
    try { screen.unlock?.(); } catch { /* already left fullscreen */ }
  };
  try {
    screen.lock?.("landscape").then(() => {
      if (!owner) release();
    }).catch(() => { /* The rotate prompt stays available. */ });
  } catch { /* Unsupported on this device. */ }
  return () => {
    if (owner !== token) return;
    owner = undefined;
    release();
  };
}
