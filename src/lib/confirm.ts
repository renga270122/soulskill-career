import { useSyncExternalStore } from "react";

export type ConfirmRequest = { title: string; description: string; confirmLabel: string };
let current: (ConfirmRequest & { resolve: (ok: boolean) => void }) | null = null;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach(l => l());

/** Opens the shared confirmation dialog and resolves with the member's choice. */
export function askConfirm(request: ConfirmRequest): Promise<boolean> {
  current?.resolve(false);
  return new Promise(resolve => { current = { ...request, resolve }; emit(); });
}
/** Confirmation that names the item about to be deleted. */
export function confirmDelete(name: string, detail = "You can undo this for 5 seconds after deleting.") {
  return askConfirm({ title: `Delete “${name}”?`, description: detail, confirmLabel: "Delete" });
}
export function settleConfirm(ok: boolean) {
  const request = current;
  current = null;
  emit();
  request?.resolve(ok);
}
export function useConfirmRequest(): ConfirmRequest | null {
  return useSyncExternalStore(l => { listeners.add(l); return () => { listeners.delete(l); }; }, () => current, () => null);
}
