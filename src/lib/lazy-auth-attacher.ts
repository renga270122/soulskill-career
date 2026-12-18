import { createMiddleware } from "@tanstack/react-start";

/**
 * Same behaviour as the generated attachSupabaseAuth (adds the signed-in member's
 * bearer token to server function calls), but the sign-in client is downloaded on
 * the first call instead of with every page, public pages included.
 */
export const attachSupabaseAuthLazily = createMiddleware({ type: "function" }).client(async ({ next }) => {
  const { supabase } = await import("@/integrations/supabase/client");
  const { data } = await supabase.auth.getSession();
  const token = data.session?.access_token;
  return next({ headers: token ? { Authorization: `Bearer ${token}` } : {} });
});
