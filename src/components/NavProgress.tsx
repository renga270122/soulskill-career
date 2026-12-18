import { useEffect, useState } from "react";
import { useRouterState } from "@tanstack/react-router";

/** Thin bar at the top of the screen while the next page loads. */
export function NavProgress() {
  const loading = useRouterState({ select: s => s.status === "pending" });
  const [phase, setPhase] = useState<"idle" | "run" | "done">("idle");
  useEffect(() => {
    if (loading) { setPhase("run"); return; }
    setPhase(p => p === "run" ? "done" : p);
    const timer = window.setTimeout(() => setPhase("idle"), 350);
    return () => window.clearTimeout(timer);
  }, [loading]);
  if (phase === "idle") return null;
  return (
    <div role="progressbar" aria-label="Loading page" aria-busy={phase === "run"} data-testid="nav-progress" className="pointer-events-none fixed inset-x-0 top-0 z-[100] h-0.5">
      <div className={`h-full origin-left bg-primary ${phase === "run" ? "nav-progress-run" : "nav-progress-done"}`} />
    </div>
  );
}
