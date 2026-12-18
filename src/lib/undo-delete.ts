import { useSyncExternalStore } from "react";
import { toast } from "sonner";
import { reportError } from "./feedback";

export const UNDO_MS = 5000;
type Pending = { timer: ReturnType<typeof setTimeout>; commit: () => Promise<void> };
const pending = new Map<string, Pending>();
const EMPTY: ReadonlySet<string> = new Set();
let hidden: ReadonlySet<string> = EMPTY;
const listeners = new Set<() => void>();

function setHidden(id: string, on: boolean) {
  const next = new Set(hidden);
  if (on) next.add(id); else next.delete(id);
  hidden = next;
  listeners.forEach(l => l());
}
function subscribe(listener: () => void) { listeners.add(listener); return () => { listeners.delete(listener); }; }

/** Ids of items waiting out their undo window; lists leave these out. */
export function useHiddenIds(): ReadonlySet<string> {
  return useSyncExternalStore(subscribe, () => hidden, () => EMPTY);
}

/**
 * Hides the item at once and deletes it only after the undo window closes.
 * Undo within that window keeps it; nothing is removed until then.
 */
export function deleteWithUndo(options: { id: string; label: string; run: () => Promise<unknown>; after?: () => Promise<unknown> | void }) {
  const { id, label, run, after } = options;
  if (pending.has(id)) return;
  setHidden(id, true);
  const commit = async () => {
    const entry = pending.get(id);
    if (!entry) return;
    clearTimeout(entry.timer);
    pending.delete(id);
    try { await run(); await after?.(); }
    catch (error) { reportError(error, `${label} could not be deleted.`, () => deleteWithUndo(options)); }
    finally { setHidden(id, false); }
  };
  pending.set(id, { timer: setTimeout(() => void commit(), UNDO_MS), commit });
  toast(`${label} deleted`, {
    duration: UNDO_MS,
    action: {
      label: "Undo",
      onClick: () => {
        const entry = pending.get(id);
        if (!entry) return;
        clearTimeout(entry.timer);
        pending.delete(id);
        setHidden(id, false);
        toast.success(`${label} restored`);
      },
    },
  });
}

/** Finish waiting deletions now, e.g. when the tab is being closed. */
export function flushDeletes() {
  return Promise.all([...pending.values()].map(entry => entry.commit()));
}
if (typeof window !== "undefined") {
  window.addEventListener("pagehide", () => void flushDeletes());
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "hidden") void flushDeletes(); });
}
