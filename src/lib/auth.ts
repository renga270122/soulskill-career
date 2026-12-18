import { useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import type { Session } from "@supabase/supabase-js";
import { loadSupabase, whenIdle } from "./supabase-lazy";

export type AppRole = "candidate" | "recruiter" | "admin";

/** emailUpdates is the person's own optional agreement to update and offer emails; it never affects roles or access. */
export function careerSignupMetadata(fullName: string, emailUpdates = false) {
  return { full_name: fullName, account_type: "candidate", marketing_opt_in: emailUpdates } as const;
}

export function useSession() {
  const [session, setSession] = useState<Session | null>(null);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    let live = true, stop = () => {};
    const cancel = whenIdle(() => void loadSupabase().then(supabase => {
      if (!live) return;
      const { data } = supabase.auth.onAuthStateChange((_e, s) => setSession(s));
      stop = () => data.subscription.unsubscribe();
      void supabase.auth.getSession().then(({ data }) => {
        if (!live) return;
        setSession(data.session);
        setReady(true);
      });
    }));
    return () => { live = false; cancel(); stop(); };
  }, []);
  return { session, ready };
}

export function useRoles(userId: string | undefined) {
  return useQuery({
    queryKey: ["roles", userId],
    enabled: !!userId,
    queryFn: async () => {
      if (!userId) return [];
      const { data, error } = await (await loadSupabase()).from("user_roles").select("role").eq("user_id", userId);
      if (error) throw error;
      return (data ?? []).map((r) => r.role as AppRole);
    },
  });
}

export function homeForRoles(roles: AppRole[]) {
  // Historical accounts without a career role retain their own profile and resumes.
  if (roles.length && !roles.includes("candidate")) return "/profile" as const;
  return "/candidate" as const;
}
