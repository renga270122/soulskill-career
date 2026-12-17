import { z } from "zod";

export const designKeys = ["classic", "modern", "executive", "technical", "innovator", "corporate", "creative", "graduate", "minimal", "contemporary", "projects", "columns"] as const;
export const sectionKeys = ["summary", "experience", "education", "skills", "projects", "certifications"] as const;
export type SectionKey = typeof sectionKeys[number];
export const pageSizes = ["a4", "letter"] as const;
export type PageSize = typeof pageSizes[number];
export const accentKeys = ["navy", "teal", "ruby", "graphite", "slate", "purple"] as const;
export const presentationSchema = z.object({
  font: z.enum(["sans", "serif", "mono"]).default("sans"),
  accent: z.enum(accentKeys).default("navy"),
  order: z.array(z.enum(sectionKeys)).length(6).refine(v => new Set(v).size === 6, "Each section must appear once").default([...sectionKeys]),
  hidden: z.array(z.enum(sectionKeys)).max(6).default([]),
  pageSize: z.enum(pageSizes).default("a4"),
  targetCountry: z.string().trim().max(100).default(""),
  industry: z.string().trim().max(100).default(""),
});
export type Presentation = z.infer<typeof presentationSchema>;
export function defaultPresentation(): Presentation { return presentationSchema.parse({}); }
export const sectionLabels: Record<SectionKey, string> = { summary: "Professional summary", experience: "Work experience", education: "Education", skills: "Skills", projects: "Projects", certifications: "Certifications" };
export const templates = [
  { key: "classic", name: "Classic", category: "ATS-first Professional", ats: true, motif: "rule", note: "Timeless editorial layout with crisp section rules." },
  { key: "modern", name: "Modern", category: "Modern Professional", ats: true, motif: "band", note: "A confident accent and generous rhythm." },
  { key: "executive", name: "Executive", category: "Leadership & Management", ats: true, motif: "center", note: "A composed, centered introduction." },
  { key: "technical", name: "Tech Professional", category: "Software & Engineering", ats: true, motif: "code", note: "Standard headings and a skills-first reading order." },
  { key: "innovator", name: "Innovator", category: "AI, Data & Emerging Tech", ats: true, motif: "ruled", note: "Forward-looking structure for emerging fields." },
  { key: "corporate", name: "Corporate", category: "Finance, HR & Operations", ats: true, motif: "underline", note: "Conservative, boardroom-ready presentation." },
  { key: "creative", name: "Creative", category: "Marketing & Design", ats: false, motif: "block", note: "A statement header and left-hand skills sidebar." },
  { key: "graduate", name: "Graduate", category: "Entry Level & Internships", ats: true, motif: "education", note: "An understated header with education in focus." },
  { key: "minimal", name: "Essential", category: "Minimalist", ats: true, motif: "quiet", note: "Only the details that matter." },
  { key: "contemporary", name: "Contour", category: "Contemporary", ats: false, motif: "rail", note: "Soft editorial header with a spacious right sidebar." },
  { key: "projects", name: "Portfolio", category: "Project-focused", ats: false, motif: "projects", note: "A striking full-width header with projects in focus." },
  { key: "columns", name: "Parallel", category: "Two-column Professional", ats: false, motif: "columns", note: "A compact sidebar for supporting details." },
] as const;
export function templateFor(key: typeof designKeys[number]) { return templates.find(t => t.key === key) ?? templates[0]; }
export function selectDesign(p: Presentation, key: typeof designKeys[number]): Presentation {
  const order: SectionKey[] =
    key === "technical" ? ["summary", "skills", "experience", "projects", "education", "certifications"] :
    key === "innovator" ? ["summary", "skills", "projects", "experience", "education", "certifications"] :
    key === "graduate" ? ["summary", "education", "projects", "skills", "experience", "certifications"] :
    key === "projects" ? ["summary", "projects", "experience", "skills", "education", "certifications"] : [...p.order];
  return { ...p, order };
}

export type TemplateCollection = "all" | "ats" | "visual";
export function filterTemplates(query: string, collection: TemplateCollection) {
  return templates.filter(t => (collection === "all" || t.ats === (collection === "ats")) && `${t.name} ${t.category}`.toLowerCase().includes(query.toLowerCase()));
}
