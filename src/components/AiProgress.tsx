import { useCallback, useEffect, useRef, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useRouteContext } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { Check, Circle, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { getAccess } from "@/lib/billing.functions";
import { aiLeftText } from "@/lib/feedback";
import { Button } from "./ui/button";

type Outcome<T> = { ok: true; value: T } | { ok: false; cancelled: boolean; error: unknown };

/**
 * One cancellable long-running action at a time. Cancel stops waiting at once;
 * work already started on the server may still finish there.
 */
export function useAiAction(cancelNote = "Stopped. This may still count as one AI action.") {
  const [busy, setBusy] = useState(false);
  const controller = useRef<AbortController | null>(null);
  const run = useCallback(async <T,>(fn: (signal: AbortSignal) => Promise<T>): Promise<Outcome<T>> => {
    if (controller.current) return { ok: false, cancelled: true, error: null };
    const own = new AbortController();
    controller.current = own;
    setBusy(true);
    try {
      const stopped = new Promise<never>((_, reject) => own.signal.addEventListener("abort", () => reject(new DOMException("Cancelled", "AbortError"))));
      return { ok: true, value: await Promise.race([fn(own.signal), stopped]) };
    } catch (error) {
      if (own.signal.aborted) toast(cancelNote);
      return { ok: false, cancelled: own.signal.aborted, error };
    } finally {
      if (controller.current === own) controller.current = null;
      setBusy(false);
    }
  }, [cancelNote]);
  const cancel = useCallback(() => controller.current?.abort(), []);
  useEffect(() => () => controller.current?.abort(), []);
  return { busy, run, cancel };
}

/** Step-by-step progress for a long action, with a time hint after 5 seconds and Cancel. */
export function AiProgress({ active, steps, onCancel }: { active: boolean; steps: readonly string[]; onCancel: () => void }) {
  const [seconds, setSeconds] = useState(0);
  useEffect(() => {
    if (!active) { setSeconds(0); return; }
    const timer = window.setInterval(() => setSeconds(s => s + 1), 1000);
    return () => window.clearInterval(timer);
  }, [active]);
  if (!active) return null;
  const current = Math.min(steps.length - 1, Math.floor(seconds / 4));
  return (
    <div role="status" aria-live="polite" aria-busy="true" data-testid="ai-progress" className="space-y-3 rounded-xl border border-border bg-card p-4">
      <ol className="space-y-2">
        {steps.map((step, i) => (
          <li key={step} aria-current={i === current ? "step" : undefined} className={`flex items-center gap-2 text-sm ${i > current ? "text-muted-foreground" : "text-foreground"}`}>
            {i < current ? <Check aria-hidden="true" className="size-4 shrink-0 text-primary" /> : i === current ? <Loader2 aria-hidden="true" className="size-4 shrink-0 animate-spin text-primary motion-reduce:animate-none" /> : <Circle aria-hidden="true" className="size-4 shrink-0" />}
            {step}
          </li>
        ))}
      </ol>
      {seconds >= 5 && <p className="text-xs text-muted-foreground">This usually takes 10 to 20 seconds</p>}
      <Button type="button" variant="outline" size="sm" onClick={onCancel}>Cancel</Button>
    </div>
  );
}

/** Reads the member's AI allowance afresh; call refresh after each AI action. */
export function useAiLeft() {
  const { user } = useRouteContext({ from: "/_authenticated" });
  const qc = useQueryClient();
  const load = useServerFn(getAccess);
  const [left, setLeft] = useState("");
  const refresh = useCallback(async () => {
    try {
      const access = await qc.fetchQuery({ queryKey: ["access", user.id], queryFn: () => load(), staleTime: 0 });
      const text = aiLeftText(access.aiUsed, access.aiLimit);
      setLeft(text);
      return text;
    } catch (error) { console.error(error); return ""; }
  }, [qc, load, user.id]);
  return { left, refresh };
}

export function AiLeft({ text }: { text: string }) {
  return text ? <p role="status" data-testid="ai-left" className="text-xs text-muted-foreground">{text}</p> : null;
}
