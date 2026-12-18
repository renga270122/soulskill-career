import { useCallback, useRef, useState } from "react";
import { toast } from "sonner";

const OFFLINE = "You seem to be offline. Check your connection and try again.";

/** A sentence a member can act on. Codes, JSON and stack text never reach the screen. */
export function plainError(error: unknown, fallback: string): string {
  if (typeof navigator !== "undefined" && navigator.onLine === false) return OFFLINE;
  if (!(error instanceof Error)) return fallback;
  const message = error.message.trim();
  if (/failed to fetch|networkerror|load failed|network request/i.test(message)) return OFFLINE;
  if (!message || message.length > 240 || /[{}<>]|^\s*\[|^\w*Error\b|\bat\s.+:\d+|status code|undefined|\bnull\b|unexpected|JSON/i.test(message)) return fallback;
  return message;
}

/** True when the failure looks like a lost connection rather than a refusal. */
export function isOffline(error: unknown) {
  return plainError(error, "") === OFFLINE;
}

export function isCancelled(error: unknown) {
  return error instanceof Error && error.name === "AbortError";
}

/** Error toast in plain language with a Try again button; the raw error stays in the console. */
export function reportError(error: unknown, fallback: string, retry?: () => void): string {
  console.error(error);
  const message = plainError(error, fallback);
  if (retry) toast.error(message, { action: { label: "Try again", onClick: retry } });
  else toast.error(message);
  return message;
}

export function aiLeftText(used: number, limit: number) {
  return `${Math.max(0, limit - used)} of ${limit} AI actions left this month`;
}

/**
 * Runs one action at a time: a second click while it runs is ignored. Shows the
 * success toast, or an error toast whose Try again repeats the same call.
 */
export function useAction<A extends unknown[]>(
  fn: (...args: A) => Promise<unknown>,
  messages: { success?: string; error: string },
) {
  const [pending, setPending] = useState(false);
  const lock = useRef(false);
  const latest = useRef({ fn, messages });
  latest.current = { fn, messages };
  const run = useCallback(async (...args: A): Promise<boolean> => {
    if (lock.current) return false;
    lock.current = true;
    setPending(true);
    try {
      await latest.current.fn(...args);
      const { success } = latest.current.messages;
      if (success) toast.success(success);
      return true;
    } catch (error) {
      reportError(error, latest.current.messages.error, () => void run(...args));
      return false;
    } finally {
      lock.current = false;
      setPending(false);
    }
  }, []);
  return { run, pending };
}
