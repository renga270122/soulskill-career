/** Profession groups for practice suggestions; kept small because page navigation reads it. */
export const prepFields = [
  { id: "software", label: "Software & IT", match: ["software", "it", "developer", "programming", "engineer", "technology", "tech", "web", "devops", "cloud", "qa", "testing"] },
  { id: "data", label: "Data & analytics", match: ["data", "analytics", "analyst", "machine learning", "ai", "statistics", "bi"] },
  { id: "design", label: "Design & creative", match: ["design", "ux", "ui", "creative", "graphic", "product design"] },
  { id: "marketing", label: "Marketing & sales", match: ["marketing", "sales", "advertising", "seo", "content", "brand", "digital"] },
  { id: "finance", label: "Finance & accounting", match: ["finance", "accounting", "accountant", "banking", "audit", "tax", "investment"] },
  { id: "healthcare", label: "Healthcare", match: ["health", "healthcare", "nursing", "nurse", "medical", "hospital", "pharma", "clinical"] },
  { id: "education", label: "Teaching & education", match: ["teaching", "teacher", "education", "school", "training", "academic"] },
  { id: "engineering", label: "Core engineering", match: ["mechanical", "civil", "electrical", "electronics", "manufacturing", "construction", "automobile"] },
  { id: "management", label: "Management & operations", match: ["management", "operations", "project", "hr", "human resources", "admin", "supply chain", "logistics", "consulting"] },
  { id: "general", label: "Any profession", match: [] },
] as const;
export type PrepFieldId = (typeof prepFields)[number]["id"];
export function isPrepField(v: unknown): v is PrepFieldId { return prepFields.some(f => f.id === v); }

/** Best field for free text such as an industry or job title; "general" when nothing matches. */
export function fieldFor(text: string): PrepFieldId {
  const words = ` ${text.toLowerCase().replace(/[^a-z0-9]+/g, " ")} `;
  let best: PrepFieldId = "general", bestScore = 0;
  for (const f of prepFields) {
    const score = f.match.filter(m => words.includes(` ${m} `)).length;
    if (score > bestScore) { best = f.id; bestScore = score; }
  }
  return best;
}
