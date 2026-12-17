import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { careerSchema, templateSchema } from "./career-schema";
import { presentationSchema } from "./resume-design";
import { analyzeKeywordMatch, extractJDKeywords, parseKeywords } from "./ats-match";
import { designNeedsFullAccess } from "./pricing";

const UPGRADE = "is part of Career Support and Premium access. See Plans & billing.";
type Rpc = { rpc: (fn: "has_full_access", args: { _user_id: string }) => PromiseLike<{ data: boolean | null; error: unknown }> };
async function requireFullAccess(supabase: Rpc, userId: string, feature: string) {
  const { data, error } = await supabase.rpc("has_full_access", { _user_id: userId });
  if (error) throw new Error("Your access could not be checked. Please try again.");
  if (!data) throw new Error(`${feature} ${UPGRADE}`);
}

export const extractAtsKeywords = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth])
  .inputValidator(z.object({ jd: z.string().min(20).max(20000) }))
  .handler(async ({ context, data }) => {
    await requireFullAccess(context.supabase, context.userId, "ATS analysis");
    return { keywords: extractJDKeywords(data.jd) };
  });

export const runAtsMatch = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth])
  .inputValidator(z.object({ jd: z.string().min(20).max(20000), keywords: z.string().max(6000), content: careerSchema, presentation: presentationSchema.optional() }))
  .handler(async ({ context, data }) => {
    await requireFullAccess(context.supabase, context.userId, "ATS analysis");
    const terms = parseKeywords(data.keywords);
    if (!terms.length) throw new Error("Extract or enter the job’s keywords before checking.");
    if (!extractJDKeywords(data.jd).length) throw new Error("Use a job description containing meaningful career terms.");
    return analyzeKeywordMatch(data.content, terms, data.presentation);
  });

export const authorizeResumeExport = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth])
  .inputValidator(z.object({ template: templateSchema }))
  .handler(async ({ context, data }) => {
    if (designNeedsFullAccess(data.template)) await requireFullAccess(context.supabase, context.userId, "This template");
    return { ok: true };
  });
