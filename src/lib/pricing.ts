// Shared, browser-safe pricing and access rules. The database remains the source of prices and entitlements.
export type Plan = { id: string; name: string; price_paise: number; duration_days: number; badge: string | null; sort_order: number };
export type AccessCategory = "ELIGIBLE_FREE" | "PREMIUM_PAID" | "TRIAL_FREE" | "EARLY_ACCESS" | "BASIC_FREE";
export const AI_MONTHLY_LIMIT = 50;
export const ELIGIBILITY_DAYS = 90;
export const TRIAL_DAYS = 14;
export const BASIC_TEMPLATES = ["classic", "modern"] as const;
export const BASIC_RESUME_LIMIT = 1;
/** Designs outside the basic set need Career Support or Premium access to save or export. */
export function designNeedsFullAccess(design: string) { return !(BASIC_TEMPLATES as readonly string[]).includes(design); }
export const ELIGIBILITY_CATEGORIES = [
  { id: "fresh_graduate", label: "Fresh graduate" },
  { id: "first_time_job_seeker", label: "First-time job seeker" },
] as const;
export type EligibilityCategory = (typeof ELIGIBILITY_CATEGORIES)[number]["id"];

export const rupees = (paise: number) => `₹${(paise / 100).toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;
export function effectiveMonthlyPaise(p: Pick<Plan, "price_paise" | "duration_days">) {
  return Math.round((p.price_paise / p.duration_days) * 30);
}
export function savingsVsMonthly(p: Pick<Plan, "price_paise" | "duration_days">, monthly: Pick<Plan, "price_paise" | "duration_days">) {
  const equivalent = Math.round(monthly.price_paise * (p.duration_days / monthly.duration_days));
  const paise = Math.max(0, equivalent - p.price_paise);
  return { paise, percent: equivalent ? Math.round((paise / equivalent) * 100) : 0 };
}
export function expiryFrom(start: Date, durationDays: number) {
  return new Date(start.getTime() + durationDays * 86_400_000);
}
export function resolveAccess(input: { eligibility?: { declared: boolean; category: string; status: string; expires_at: string } | null; trial?: { starts_at: string; expires_at: string } | null; entitlements: { starts_at: string; expires_at: string }[]; earlyAccess?: boolean }, now = new Date()): AccessCategory {
  if (input.entitlements.some(e => new Date(e.starts_at) <= now && new Date(e.expires_at) > now)) return "PREMIUM_PAID";
  if (input.eligibility?.declared && input.eligibility.status === "approved" && ELIGIBILITY_CATEGORIES.some(c => c.id === input.eligibility?.category) && new Date(input.eligibility.expires_at) > now) return "ELIGIBLE_FREE";
  if (input.trial && new Date(input.trial.starts_at) <= now && new Date(input.trial.expires_at) > now) return "TRIAL_FREE";
  // Early access opens every feature to all members; it never replaces a paid, approved or trial period.
  return input.earlyAccess ? "EARLY_ACCESS" : "BASIC_FREE";
}
export const fullAccess = (c: AccessCategory) => c !== "BASIC_FREE";
export function canDeclareEligibility(eligibility: { declared: boolean; status: string; free_used: boolean; expires_at: string } | null, now = new Date()) {
  if (eligibility?.declared && eligibility.status === "pending") return false;
  return !eligibility?.free_used || (eligibility.status === "approved" && new Date(eligibility.expires_at) > now);
}
export const RENEWAL_WINDOW_DAYS = 7;
export function renewalDue(expiresAt: string | null, now = new Date()) {
  return !!expiresAt && new Date(expiresAt).getTime() - now.getTime() < RENEWAL_WINDOW_DAYS * 86_400_000;
}
