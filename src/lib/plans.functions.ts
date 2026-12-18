import { createServerFn } from "@tanstack/react-start";
import type { Plan } from "./pricing";

// Public reads only: kept apart from signed-in billing so Pricing loads no account code.
async function publicClient() {
  const { createClient } = await import("@supabase/supabase-js");
  const key = process.env["SUPABASE_PUBLISHABLE_KEY"]!;
  const sb = createClient(process.env["SUPABASE_URL"]!, key, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: { fetch: (input, init) => { const h = new Headers(init?.headers); if (key.startsWith("sb_") && h.get("Authorization") === `Bearer ${key}`) h.delete("Authorization"); h.set("apikey", key); return fetch(input, { ...init, headers: h }); } },
  });
  return sb;
}
export const getPlans = createServerFn({ method: "GET" }).handler(async () => {
  const sb = await publicClient();
  const { data, error } = await sb.from("premium_plans").select("id,name,price_paise,duration_days,badge,sort_order").eq("active", true).order("sort_order");
  if (error) throw new Error("Plans could not load");
  return data as Plan[];
});
/** Whether every member currently has all features free; public so Pricing can say so. */
export const getEarlyAccess = createServerFn({ method: "GET" }).handler(async () => {
  const { data, error } = await (await publicClient()).from("access_settings").select("free_for_all").maybeSingle();
  if (error) throw new Error("Access details could not load");
  return { earlyAccess: data?.free_for_all === true };
});
