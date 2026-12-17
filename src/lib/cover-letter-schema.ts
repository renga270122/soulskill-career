import { z } from "zod";
import { careerEvidence, type Evidence } from "./coach-schema";
import type { CareerData } from "./career-schema";
export const letterInput = z.object({ resumeId: z.string().uuid(), role: z.string().trim().min(1).max(200), company: z.string().trim().min(1).max(200), job: z.string().trim().min(20).max(15000), country: z.string().trim().max(100), industry: z.string().trim().max(100) });
export const letterSave = z.object({ id: z.string().uuid().optional(), resumeId: z.string().uuid(), title: z.string().trim().min(1).max(200), company: z.string().trim().max(200), role: z.string().trim().max(200), job: z.string().trim().max(15000), body: z.string().trim().min(20, "Write at least a short letter before saving.").max(8000, "Shorten the letter to 8,000 characters or fewer before saving.") });
export const evidenceSelection = z.object({ evidenceIds: z.array(z.string().max(100)).min(1).max(5) });
export function letterEvidence(content: CareerData) { return careerEvidence(content, "Selected resume", "letter").filter(e => e.text.length <= 1200); }
export function composeLetter(raw: unknown, evidence: Evidence[], name: string, role: string, company: string) {
  const selection = evidenceSelection.parse(raw);
  const ids = [...new Set(selection.evidenceIds)];
  const byId = new Map(evidence.map(e => [e.id, e.text]));
  if (ids.some(id => !byId.has(id))) throw new Error("AI returned an unsupported source. No letter was saved.");
  return [`Dear Recruitment Team,`, `I am applying for the ${role} position at ${company}. I would welcome the opportunity to discuss how my background could contribute to your team.`, `My relevant background includes:`, ...ids.map(id => byId.get(id) ?? ""), `Thank you for considering my application. I would be pleased to discuss the experience outlined above and learn more about your requirements.`, `Kind regards,\n${name}`].join("\n\n");
}
