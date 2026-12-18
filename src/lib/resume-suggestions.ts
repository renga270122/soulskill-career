import { z } from "zod";
import type { CareerData } from "./career-schema";

const fields = z.enum(["summary", "experience", "skills", "review"]);
/** What the member sees: one pending change, with the resume wording it is based on. */
export const suggestionSchema = z.object({ field: fields, index: z.number().int().min(0).max(49).default(0), text: z.string().max(6000), reason: z.string().min(1).max(1500), evidence: z.string().max(4000) });
export type Suggestion = z.infer<typeof suggestionSchema>;
const modelOutput = z.object({ suggestions: z.array(z.object({ field: fields, index: z.number().int().min(0).max(49).default(0), text: z.string().max(6000), reason: z.string().min(1).max(1500), quotes: z.array(z.string().max(600)).max(6).default([]) })).max(8) });

const plain = (text: string) => text.toLowerCase().replace(/[“”]/g, '"').replace(/[‘’]/g, "'").replace(/\s+/g, " ").trim();
function texts(value: unknown): string[] {
  if (typeof value === "string") return value.trim() ? [plain(value)] : [];
  if (Array.isArray(value)) return value.flatMap(texts);
  if (value && typeof value === "object") return Object.values(value).flatMap(texts);
  return [];
}

/**
 * Keeps only written sections the saved resume supports: every quote must be wording
 * found in the resume, a skill must be named in it, and an experience must exist.
 * Review notes are advice and are never applied to the resume.
 */
export function supportedSuggestions(content: CareerData, raw: unknown): Suggestion[] {
  const facts = texts(content);
  const found = (quote: string) => { const q = plain(quote); return q.length >= 3 && facts.some(f => f.includes(q)); };
  return modelOutput.parse(raw).suggestions.flatMap(s => {
    const quotes = s.quotes.filter(q => q.trim());
    const evidence = quotes.map(q => `“${q.trim()}”`).join(" · ").slice(0, 4000);
    const base = { field: s.field, index: s.index, text: s.text.trim(), reason: s.reason, evidence };
    if (!base.text) return [];
    if (s.field === "review") return [base];
    if (!quotes.length || !quotes.every(found)) return [];
    if (s.field === "skills" && !found(s.text)) return [];
    if (s.field === "experience" && s.index >= content.experience.length) return [];
    return [base];
  });
}
