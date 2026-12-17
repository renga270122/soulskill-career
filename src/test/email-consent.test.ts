import { describe, expect, it } from "vitest";
import { consentRecord } from "@/lib/email-consent";
describe("Email consent", () => {
  const now = new Date("2026-12-17T18:00:00Z");
  it("records the date a member agreed to update emails", () => expect(consentRecord("u1", true, now)).toEqual({ user_id: "u1", agreed: true, agreed_at: "2026-12-17T18:00:00.000Z", updated_at: "2026-12-17T18:00:00.000Z" }));
  it("clears the agreement date when a member turns update emails off", () => expect(consentRecord("u1", false, now)).toEqual({ user_id: "u1", agreed: false, agreed_at: null, updated_at: "2026-12-17T18:00:00.000Z" }));
});
