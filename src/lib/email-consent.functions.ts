import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { consentRecord } from "./email-consent";

export const getEmailConsent = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).handler(async ({ context }) => {
  const { data, error } = await context.supabase.from("email_consents").select("agreed,agreed_at").eq("user_id", context.userId).maybeSingle();
  if (error) throw new Error("Your email preference could not load.");
  return { agreed: data?.agreed === true, agreedAt: data?.agreed_at ?? null };
});

export const setEmailConsent = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth])
  .inputValidator(z.object({ agreed: z.boolean() }))
  .handler(async ({ context, data }) => {
    const { error } = await context.supabase.from("email_consents").upsert(consentRecord(context.userId, data.agreed), { onConflict: "user_id" });
    if (error) throw new Error("Your email preference could not be saved.");
    return { agreed: data.agreed };
  });
