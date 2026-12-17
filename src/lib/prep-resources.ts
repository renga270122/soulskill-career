/**
 * Interview and skills practice directory. Configuration only — none of these
 * sites is a SoulSkill partner or integration. Links open the site's official
 * HTTPS address; SoulSkill never fetches or copies their content.
 */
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
export type PrepResource = { id: string; name: string; url: string; kind: "Practice" | "Courses" | "Tool" | "Reference"; use: string; fields: PrepFieldId[] };

export const prepResources: PrepResource[] = [
  { id: "leetcode", name: "LeetCode", url: "https://leetcode.com/", kind: "Practice", use: "Coding interview problems to solve in the browser.", fields: ["software", "data"] },
  { id: "hackerrank", name: "HackerRank", url: "https://www.hackerrank.com/", kind: "Practice", use: "Coding challenges by language and topic, in a format many hiring tests use.", fields: ["software", "data"] },
  { id: "geeksforgeeks", name: "GeeksforGeeks", url: "https://www.geeksforgeeks.org/", kind: "Reference", use: "Explanations and practice questions for computer science topics.", fields: ["software", "data"] },
  { id: "onlinegdb", name: "OnlineGDB", url: "https://www.onlinegdb.com/", kind: "Tool", use: "Write, run and debug code online without installing anything.", fields: ["software"] },
  { id: "codechef", name: "CodeChef", url: "https://www.codechef.com/", kind: "Practice", use: "Programming practice problems and contests.", fields: ["software"] },
  { id: "freecodecamp", name: "freeCodeCamp", url: "https://www.freecodecamp.org/", kind: "Courses", use: "Free hands-on lessons in web development and programming.", fields: ["software", "data"] },
  { id: "sqlbolt", name: "SQLBolt", url: "https://sqlbolt.com/", kind: "Practice", use: "Short interactive lessons for learning SQL.", fields: ["data", "software"] },
  { id: "kaggle", name: "Kaggle Learn", url: "https://www.kaggle.com/learn", kind: "Courses", use: "Short data science lessons with practice notebooks.", fields: ["data"] },
  { id: "mslearn", name: "Microsoft Learn", url: "https://learn.microsoft.com/training/", kind: "Courses", use: "Learning paths for Microsoft tools and cloud roles.", fields: ["software", "data", "management"] },
  { id: "ixdf", name: "Interaction Design Foundation", url: "https://www.interaction-design.org/", kind: "Reference", use: "Articles and courses on UX and interaction design.", fields: ["design"] },
  { id: "figma", name: "Figma Resource Library", url: "https://www.figma.com/resource-library/", kind: "Reference", use: "Design guides from the makers of Figma.", fields: ["design"] },
  { id: "skillshop", name: "Google Skillshop", url: "https://skillshop.withgoogle.com/", kind: "Courses", use: "Training on Google's advertising and analytics products.", fields: ["marketing"] },
  { id: "hubspot", name: "HubSpot Academy", url: "https://academy.hubspot.com/", kind: "Courses", use: "Marketing and sales courses.", fields: ["marketing"] },
  { id: "cfi", name: "Corporate Finance Institute", url: "https://corporatefinanceinstitute.com/", kind: "Courses", use: "Finance and accounting learning resources.", fields: ["finance"] },
  { id: "icai", name: "ICAI", url: "https://www.icai.org/", kind: "Reference", use: "The Institute of Chartered Accountants of India: official updates and study material.", fields: ["finance"] },
  { id: "openwho", name: "OpenWHO", url: "https://openwho.org/", kind: "Courses", use: "World Health Organization online courses for health workers.", fields: ["healthcare"] },
  { id: "diksha", name: "DIKSHA", url: "https://diksha.gov.in/", kind: "Courses", use: "India's national platform for school education, with teacher resources.", fields: ["education"] },
  { id: "nptel", name: "NPTEL", url: "https://nptel.ac.in/", kind: "Courses", use: "Engineering and science courses from the IITs and IISc.", fields: ["engineering", "software", "data"] },
  { id: "atlassian-agile", name: "Atlassian Agile Coach", url: "https://www.atlassian.com/agile", kind: "Reference", use: "Guides to agile and project management practices.", fields: ["management", "software"] },
  { id: "swayam", name: "SWAYAM", url: "https://swayam.gov.in/", kind: "Courses", use: "Government of India online courses across many subjects.", fields: ["general", "education", "engineering", "management", "finance", "healthcare"] },
  { id: "skillindia", name: "Skill India Digital Hub", url: "https://www.skillindiadigital.gov.in/", kind: "Courses", use: "Government of India skilling courses across trades and sectors.", fields: ["general", "engineering", "healthcare"] },
  { id: "indiabix", name: "IndiaBIX", url: "https://www.indiabix.com/", kind: "Practice", use: "Aptitude, reasoning and verbal questions used in many hiring tests.", fields: ["general", "engineering", "finance", "management"] },
  { id: "khan", name: "Khan Academy", url: "https://www.khanacademy.org/", kind: "Courses", use: "Free lessons to refresh maths, science and economics basics.", fields: ["general", "education", "finance"] },
  { id: "coursera", name: "Coursera", url: "https://www.coursera.org/", kind: "Courses", use: "University and industry courses across professions.", fields: ["general", "management", "marketing", "design", "healthcare"] },
  { id: "edx", name: "edX", url: "https://www.edx.org/", kind: "Courses", use: "University courses across professions.", fields: ["general", "management", "healthcare", "education"] },
  { id: "ncs", name: "National Career Service", url: "https://www.ncs.gov.in/", kind: "Reference", use: "Government of India career portal with career information and counselling.", fields: ["general"] },
];

const hosts = new Set(prepResources.map(r => new URL(r.url).hostname));
export function isApprovedPrepUrl(v: string) { try { const u = new URL(v); return u.protocol === "https:" && hosts.has(u.hostname); } catch { return false; } }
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
/** Field-specific sites first, then the ones useful for any profession; never a duplicate. */
export function resourcesFor(field: PrepFieldId): PrepResource[] {
  const specific = prepResources.filter(r => r.fields.includes(field) && field !== "general");
  const general = prepResources.filter(r => r.fields.includes("general") && !specific.includes(r));
  return [...specific, ...general];
}
