var e=`// The arithmetic of the kit's toasts (src/components/ui/sonner.tsx: an unstyled sonner wearing the .gz-toast
// skin): what the toaster's stack holds, which of its toasts show, where each board stands while the stack is
// collapsed and while a pointer over it expands it, and when a timer closes one. The kit's rule styles only
// the board itself; the stacking and the timers are sonner's own, and this module is theirs, written out.
// Pure state, as tooltip-state.ts is: SpatialToaster reads it, and the tests hold it against the 2D component.
// Dependency-free: the PR workflow runs the tests without node_modules.

/**
 * The numbers the 2D toaster keeps: the gap the kit's own Toaster sets (src/components/ui/sonner.tsx,
 * \`gap={10}\`), and the constants sonner keeps for it, whose values the lockfile pins
 * (node_modules/sonner/dist/index.mjs: TOAST_LIFETIME, VISIBLE_TOASTS_AMOUNT, TIME_BEFORE_UNMOUNT).
 */
export const TOAST = {
  /** How long a toast lasts when the app gives no duration, in ms (sonner's TOAST_LIFETIME). */
  lifetime: 4000,
  /** The room between two boards of the stack, in design px (the 2D Toaster's \`gap={10}\`). */
  gap: 10,
  /** How many toasts the stack shows; the rest wait invisible until the stack makes room (sonner's VISIBLE_TOASTS_AMOUNT). */
  visible: 3,
  /** How long a dismissed board stays on stage for its exit, in ms (sonner's TIME_BEFORE_UNMOUNT). */
  unmount: 200,
  /** The beat the toaster ages its timers by, in ms: a toast's remaining run moves in whole beats. */
  beat: 100,
} as const;

/** What a toast is of: the four the kit skins, the plain board, and the loading one that never times out. */
export type SpatialToastVariant = "default" | "success" | "info" | "warning" | "error" | "loading";

/** One toast of the stack, as sonner keeps it. */
export type ToastItem = {
  id: string;
  /** The first line, in --gz-text on the board. */
  title: string;
  /** The second line, in --gz-text-muted, or null when the toast is one line. */
  description: string | null;
  variant: SpatialToastVariant;
  /** How long the toast lasts once its timer runs, in ms. Infinity never times out. */
  duration: number;
  /** What is left of its run, in ms. A pause keeps it; what resumes is what the pause kept. */
  remaining: number;
  /** Dismissed, or past its run: the board plays its exit, and the stack drops it TOAST.unmount later. */
  leaving: boolean;
  /** How long it has been leaving, in ms. */
  left: number;
};

/** What the toaster holds: the toasts, newest first, and the two pauses sonner keeps. */
export type ToastStack = {
  /** Newest first, as sonner stands them: index 0 is the board the stack is closed round. */
  toasts: ToastItem[];
  /**
   * The pointer rests on a board of the stack: sonner expands the stack to every board's own place, and
   * pauses every timer while it lasts.
   */
  expanded: boolean;
  /** The document is hidden: sonner pauses every timer until it is back (its isDocumentHidden). */
  hidden: boolean;
};

/** A toaster with nothing to say. */
export const TOAST_EMPTY_STACK: ToastStack = { toasts: [], expanded: false, hidden: false };

/** What happens to a toaster, as the app, the pointer and the clock do it. */
export type ToastEvent =
  /** A toast was made. */
  | { type: "add"; id: string; title: string; description?: string; variant: SpatialToastVariant; duration?: number }
  /** A toast was dismissed; with no id, every toast was (sonner's toast.dismiss()). */
  | { type: "dismiss"; id?: string }
  /** The pointer came to rest on a board of the stack, or left it. */
  | { type: "hover"; on: boolean }
  /** The document was hidden, or came back. */
  | { type: "hide"; on: boolean }
  /** The clock moved \`ms\`. */
  | { type: "tick"; ms: number };

/**
 * Marks the toasts \`match\` names as leaving, at once, whoever opened them and however much of their run was
 * left. The board plays its exit and is dropped TOAST.unmount after; the stack closes up over it now, as
 * sonner's does (it takes the toast's height from its offsets the moment it is dismissed).
 */
function leave(state: ToastStack, match: (toast: ToastItem) => boolean): ToastStack {
  let changed = false;
  const toasts = state.toasts.map((toast) => {
    if (!match(toast) || toast.leaving) return toast;
    changed = true;
    return { ...toast, leaving: true, left: 0 };
  });
  return changed ? { ...state, toasts } : state;
}

/** Ages every timer one beat. */
function tick(state: ToastStack, ms: number): ToastStack {
  // A clock that does not move changes nothing: what it is given, it returns.
  if (ms <= 0) return state;
  let changed = false;
  // sonner pauses every timer while the stack is expanded or the document is hidden; a swipe has no stand-in
  // here (a press on a board dismisses it at once), so nothing else holds a timer back.
  const awake = !state.expanded && !state.hidden;
  const toasts: (ToastItem | null)[] = state.toasts.map((toast) => {
    if (toast.leaving) {
      // The exit is not a timer: it runs its TOAST.unmount whatever the pauses do.
      changed = true;
      const left = toast.left + ms;
      return left >= TOAST.unmount ? null : { ...toast, left };
    }
    // sonner: a loading toast, and one given duration Infinity, never time out. The rest age only while awake.
    const runs = awake && toast.duration !== Infinity && toast.variant !== "loading";
    if (!runs) return toast;
    changed = true;
    const remaining = toast.remaining - ms;
    // Past its run the toast closes itself, exactly as a dismissed one does.
    return remaining <= 0 ? { ...toast, remaining: 0, leaving: true, left: 0 } : { ...toast, remaining };
  });
  return changed ? { ...state, toasts: toasts.filter((toast) => toast !== null) } : state;
}

/**
 * Where the toaster stands after what happened, as sonner's does:
 * - A toast is made: it joins the front of the stack, with its full run before it.
 * - A toast is dismissed, or its run ends: it leaves, and is dropped TOAST.unmount later. With no id, every
 *   toast leaves at once.
 * - The pointer resting on the stack expands it and pauses every timer; so does a hidden document.
 * - The clock moves: every toast not paused, not loading and not given Infinity ages; one whose run is over
 *   closes. What changes nothing returns the state it was given.
 */
export function reduceToasts(state: ToastStack, event: ToastEvent): ToastStack {
  switch (event.type) {
    case "add":
      return {
        ...state,
        toasts: [
          {
            id: event.id,
            title: event.title,
            description: event.description ?? null,
            variant: event.variant,
            duration: event.duration ?? TOAST.lifetime,
            remaining: event.duration ?? TOAST.lifetime,
            leaving: false,
            left: 0,
          },
          ...state.toasts,
        ],
      };
    case "dismiss":
      return leave(state, event.id === undefined ? () => true : (toast) => toast.id === event.id);
    case "hover":
      return state.expanded === event.on ? state : { ...state, expanded: event.on };
    case "hide":
      return state.hidden === event.on ? state : { ...state, hidden: event.on };
    case "tick":
      return tick(state, event.ms);
  }
}

/** Where one board of the stack stands, and what the stack shows of it. */
export type ToastPlace = {
  id: string;
  /** Where the toast stands in the stack, newest first (sonner's data-index). */
  index: number;
  /** Whether the stack shows it: sonner shows the first TOAST.visible (index + 1 <= visibleToasts); the rest wait. */
  visible: boolean;
  /** Whether it is the board the stack is closed round (sonner's data-front: index 0). */
  front: boolean;
  /**
   * How far the board stands from the edge the stack hangs from, in design px, while the stack is expanded:
   * the heights of the toasts before it, and a gap each (sonner: heightIndex * gap + toastsHeightBefore).
   */
  expandedOffset: number;
  /**
   * How far it stands from that edge while the stack is collapsed: a gap per toast before it, the front's
   * board hiding the rest of it (sonner: translateY(lift * gap * toasts-before)).
   */
  collapsedOffset: number;
};

/**
 * Where every board of the stack stands now. \`heightOf\` says how tall each toast's board is, in design px:
 * a toast that has left is 0, so the stack closes up over it at once while its board plays its exit where it
 * stood. The boards the stack does not show still have a place: it is the one they take when the stack makes
 * room for them.
 */
export function toastPlaces(stack: ToastStack, heightOf: (toast: ToastItem) => number): ToastPlace[] {
  let before = 0;
  return stack.toasts.map((toast, index) => {
    const place: ToastPlace = {
      id: toast.id,
      index,
      visible: index + 1 <= TOAST.visible,
      front: index === 0,
      expandedOffset: before + TOAST.gap * index,
      collapsedOffset: TOAST.gap * index,
    };
    before += heightOf(toast);
    return place;
  });
}
`;export{e as default};