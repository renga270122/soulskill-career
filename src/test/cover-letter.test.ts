import { describe, expect, it } from "vitest";
import { composeLetter, letterEvidence, letterInput } from "@/lib/cover-letter-schema";
import { emptyCareer } from "@/lib/career-schema";
import { applicationGuidance } from "@/lib/resume-context";
import { presentationSchema } from "@/lib/resume-design";
describe("Cover letter and international context", () => {
  it("keeps exact selected evidence and refuses invented sources", () => {
    const content = { ...emptyCareer(), full_name: "Asha", email: "private@example.com", summary: "Provided patient care in a community clinic." };
    const evidence = letterEvidence(content);
    const body = composeLetter({ evidenceIds: [evidence[0]!.id] }, evidence, "Asha", "Nurse", "Clinic");
    expect(body).toContain(content.summary);
    expect(body).not.toContain(content.email);
    expect(() => composeLetter({ evidenceIds: ["invented"] }, evidence, "Asha", "Nurse", "Clinic")).toThrow("unsupported source");
    expect(content.summary).toBe("Provided patient care in a community clinic.");
  });
  it("accepts arbitrary professions and countries without claiming unverified local standards", () => {
    const p = presentationSchema.parse({ industry: "Marine conservation", targetCountry: "Mauritius" });
    expect(p.industry).toBe("Marine conservation");
    expect(applicationGuidance(p.targetCountry, p.industry).source).toBeNull();
    expect(applicationGuidance("United Kingdom", "Education").source).toContain("nationalcareers.service.gov.uk");
  });
  it("requires a saved resume and meaningful job description", () => {
    expect(letterInput.safeParse({ resumeId: "bad", role: "Nurse", company: "Clinic", job: "short", country: "", industry: "" }).success).toBe(false);
  });
});
