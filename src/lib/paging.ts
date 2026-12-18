import { useState } from "react";

/** Long lists show this many items at a time. */
export const PAGE_SIZE = 20;
/** How many more of `total` items remain after `shown`, never negative. */
export function remaining(total: number, shown: number) { return Math.max(0, total - shown); }
/** Shows a list 20 at a time; `more` reveals the next 20. */
export function usePaged<T>(items: readonly T[]) {
  const [shown, setShown] = useState(PAGE_SIZE);
  return { visible: items.slice(0, shown), left: remaining(items.length, shown), more: () => setShown(n => n + PAGE_SIZE) };
}
