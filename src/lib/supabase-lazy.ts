/** Loads the sign-in client on demand so public pages do not download it up front. */
export const loadSupabase = () => import("@/integrations/supabase/client").then(m => m.supabase);
/** Runs after the page has painted and the browser is idle. */
export function whenIdle(run: () => void): () => void {
  if (typeof window.requestIdleCallback === "function") { const id = window.requestIdleCallback(run, { timeout: 3000 }); return () => window.cancelIdleCallback(id); }
  const id = window.setTimeout(run, 1200);
  return () => window.clearTimeout(id);
}
