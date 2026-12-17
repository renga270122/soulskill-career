import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { careerSchema } from "./career-schema";
import { composeLetter, letterEvidence, letterInput, letterSave } from "./cover-letter-schema";
import { extractJDKeywords, analyzeKeywordMatch } from "./ats-match";
export const generateCoverLetter = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator(letterInput).handler(async ({ data, context }) => {
  const { data: resume, error } = await context.supabase.from("resumes").select("content").eq("id", data.resumeId).eq("user_id", context.userId).single();
  if (error || !resume) throw new Error("Save and select one of your own resumes first.");
  const content = careerSchema.parse(resume.content), evidence = letterEvidence(content);
  if (!evidence.length) throw new Error("Add career experience, skills or education before generating a letter.");
  const { consumeAiAction } = await import("./ai-quota.server");
  await consumeAiAction(context.supabase);
  const { selectLetterEvidence } = await import("./cover-letter-ai.server");
  const raw = await selectLetterEvidence(JSON.stringify({ evidence, job: data.job, targetRole: data.role, company: data.company, country: data.country, industry: data.industry }));
  return { body: composeLetter(raw, evidence, content.full_name, data.role, data.company), match: analyzeKeywordMatch(content, extractJDKeywords(data.job)) };
});
export const listCoverLetters = createServerFn({ method: "GET" }).middleware([requireSupabaseAuth]).inputValidator(z.object({ resumeId: z.string().uuid() })).handler(async ({ data, context }) => {
  const result = await context.supabase.from("cover_letters").select("id,title,company,role,job_description,body").eq("user_id", context.userId).eq("resume_id", data.resumeId).order("updated_at", { ascending: false }).order("id", { ascending: false }).limit(30);
  if (result.error) throw new Error("Saved letters could not load.");
  return result.data;
});
export const saveCoverLetter = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator(letterSave).handler(async ({ data, context }) => {
  const { data: access, error: accessError } = await context.supabase.rpc("has_full_access", { _user_id: context.userId });
  if (accessError || !access) throw new Error("Cover letters require Career Support or Premium access.");
  const { data: resume, error } = await context.supabase.from("resumes").select("id").eq("id", data.resumeId).eq("user_id", context.userId).single();
  if (error || !resume) throw new Error("Select your own saved resume.");
  const values = { resume_id: data.resumeId, title: data.title, company: data.company, role: data.role, job_description: data.job, body: data.body, updated_at: new Date().toISOString() };
  const result = data.id ? await context.supabase.from("cover_letters").update(values).eq("id", data.id).eq("user_id", context.userId).select("id").single() : await context.supabase.from("cover_letters").insert({ ...values, user_id: context.userId }).select("id").single();
  if (result.error) throw new Error("Your letter could not be saved.");
  return result.data;
});
export const deleteCoverLetter = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator(z.object({ id: z.string().uuid() })).handler(async ({ data, context }) => {
  const result = await context.supabase.from("cover_letters").delete().eq("id", data.id).eq("user_id", context.userId);
  if (result.error) throw new Error("Your letter could not be deleted.");
  return { ok: true };
});
