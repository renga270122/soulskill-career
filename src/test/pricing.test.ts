import { describe, expect, it } from "vitest";
import { createHmac } from "node:crypto";
import { fullAccess, canDeclareEligibility, designNeedsFullAccess, effectiveMonthlyPaise, expiryFrom, resolveAccess, savingsVsMonthly, renewalDue } from "@/lib/pricing";
import { verifyHmac } from "@/lib/razorpay.server";

const monthly = { price_paise: 9900, duration_days: 30 };
const plans = { quarterly: { price_paise: 19900, duration_days: 90 }, half: { price_paise: 29900, duration_days: 180 }, annual: { price_paise: 49900, duration_days: 365 } };

describe("premium durations", () => {
  it("monthly ₹99 lasts 30 days", () => expect(expiryFrom(new Date("2026-01-01T00:00:00Z"), 30).toISOString()).toBe("2026-01-31T00:00:00.000Z"));
  it("quarterly ₹199 saves ₹98 vs 3×₹99", () => expect(savingsVsMonthly(plans.quarterly, monthly).paise).toBe(9800));
  it("half-yearly ₹299 saves ₹295 vs 6×₹99", () => expect(savingsVsMonthly(plans.half, monthly).paise).toBe(29500));
  it("annual ₹499 is about ₹41/month", () => expect(effectiveMonthlyPaise(plans.annual)).toBe(4101));
  it("all four durations remain 30, 90, 180 and 365 days", () => {
    const start = new Date("2026-01-01T00:00:00Z");
    expect(expiryFrom(start, plans.quarterly.duration_days).toISOString()).toBe("2026-04-01T00:00:00.000Z");
    expect(expiryFrom(start, plans.half.duration_days).toISOString()).toBe("2026-06-30T00:00:00.000Z");
    expect(expiryFrom(start, plans.annual.duration_days).toISOString()).toBe("2027-01-01T00:00:00.000Z");
  });
});

describe("access categories", () => {
  const now = new Date("2026-06-01T00:00:00Z");
  it("early access gives every member full access without replacing paid, approved or trial periods", () => {
    expect(resolveAccess({ entitlements: [], earlyAccess: true })).toBe("EARLY_ACCESS");
    expect(fullAccess("EARLY_ACCESS")).toBe(true);
    expect(resolveAccess({ entitlements: [] })).toBe("BASIC_FREE");
    expect(fullAccess("BASIC_FREE")).toBe(false);
    const now = new Date("2026-12-17T00:00:00Z");
    expect(resolveAccess({ entitlements: [{ starts_at: "2026-12-01T00:00:00Z", expires_at: "2026-12-31T00:00:00Z" }], earlyAccess: true }, now)).toBe("PREMIUM_PAID");
    expect(resolveAccess({ trial: { starts_at: "2026-12-10T00:00:00Z", expires_at: "2026-12-24T00:00:00Z" }, entitlements: [], earlyAccess: true }, now)).toBe("TRIAL_FREE");
  });
  it("active paid entitlement is PREMIUM_PAID", () => expect(resolveAccess({ entitlements: [{ starts_at: "2026-05-01T00:00:00Z", expires_at: "2026-06-30T00:00:00Z" }] }, now)).toBe("PREMIUM_PAID"));
  it("expired paid entitlement reverts to basic", () => expect(resolveAccess({ entitlements: [{ starts_at: "2026-04-01T00:00:00Z", expires_at: "2026-05-01T00:00:00Z" }] }, now)).toBe("BASIC_FREE"));
  it("approved fresher declaration is ELIGIBLE_FREE", () => expect(resolveAccess({ eligibility: { declared: true, category: "fresh_graduate", status: "approved", expires_at: "2026-11-01T00:00:00Z" }, entitlements: [] }, now)).toBe("ELIGIBLE_FREE"));
  it("withdrawn declaration is basic", () => expect(resolveAccess({ eligibility: { declared: false, category: "fresh_graduate", status: "approved", expires_at: "2026-11-01T00:00:00Z" }, entitlements: [] }, now)).toBe("BASIC_FREE"));
  it("pending and declined requests do not activate access", () => {
    for (const status of ["pending", "declined"]) expect(resolveAccess({ eligibility: { declared: true, category: "fresh_graduate", status, expires_at: "2026-11-01T00:00:00Z" }, entitlements: [] }, now)).toBe("BASIC_FREE");
  });
  it("layoff declarations no longer qualify for fresher access", () => expect(resolveAccess({ eligibility: { declared: true, category: "layoff_affected", status: "approved", expires_at: "2026-11-01T00:00:00Z" }, entitlements: [] }, now)).toBe("BASIC_FREE"));
  it("14-day trial ends at its expiry", () => {
    const trial = { starts_at: "2026-06-01T00:00:00Z", expires_at: "2026-06-15T00:00:00Z" };
    expect(resolveAccess({ trial, entitlements: [] }, now)).toBe("TRIAL_FREE");
    expect(resolveAccess({ trial, entitlements: [] }, new Date(trial.expires_at))).toBe("BASIC_FREE");
  });
  it("withdrawn approved access can be restored only before its original expiry", () => {
    const eligibility = { declared: false, status: "approved", free_used: true, expires_at: "2026-06-15T00:00:00Z" };
    expect(canDeclareEligibility(eligibility, now)).toBe(true);
    expect(canDeclareEligibility(eligibility, new Date(eligibility.expires_at))).toBe(false);
  });
  it("renewal prompt shows within 7 days of expiry", () => { expect(renewalDue("2026-06-05T00:00:00Z", now)).toBe(true); expect(renewalDue("2026-07-05T00:00:00Z", now)).toBe(false); });
});

describe("razorpay signatures", () => {
  it("accepts the correct signature and rejects a tampered one", async () => {
    const sig = createHmac("sha256", "secret").update("order_1|pay_1").digest("hex");
    expect(await verifyHmac("secret", "order_1|pay_1", sig)).toBe(true);
    expect(await verifyHmac("secret", "order_1|pay_2", sig)).toBe(false);
  });
});

describe("basic plan designs", () => {
  it("only Classic and Modern are free of the full-access requirement", () => {
    expect(designNeedsFullAccess("classic")).toBe(false);
    expect(designNeedsFullAccess("modern")).toBe(false);
    expect(designNeedsFullAccess("executive")).toBe(true);
    expect(designNeedsFullAccess("corporate")).toBe(true);
  });
});
