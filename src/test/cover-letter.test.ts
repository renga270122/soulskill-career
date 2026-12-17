import { describe, expect, it } from "vitest";
import { composeLetter, letterEvidence, letterInput, letterSave } from "@/lib/cover-letter-schema";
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
    const fallback = applicationGuidance(p.targetCountry, p.industry);
    expect(fallback.label).toBe("General international guidance");
    expect(fallback.sources).toEqual([]);
    expect(fallback.advice).toContain("not verified here");
    expect(applicationGuidance("United Kingdom", "Education").sources[0]?.url).toContain("nationalcareers.service.gov.uk");
  });
  it("gives India sourced guidance and never presents it as an official standard", () => {
    const india = applicationGuidance(" india ", "Healthcare");
    expect(india.label).toBe("India career guidance");
    expect(india.sources.map(s => s.url)).toEqual(["https://www.naukri.com/career-advice/how-to-write-a-resume", "https://ncs.gov.in/cvbuilder"]);
    expect(india.advice).toContain("reverse-chronological");
    expect(india.advice).toContain("under five years");
    expect(india.advice).toContain("not an official standard");
    expect(india.industryAdvice).toContain("Healthcare");
  });
  it("never produces or accepts a letter longer than the 8,000 characters that can be stored", () => {
    const content = { ...emptyCareer(), full_name: "Asha", experience: Array.from({ length: 6 }, (_, i) => ({ role: `Nurse ${i}`, company: "Clinic", start: "", end: "", description: "x".repeat(i === 0 ? 3000 : 1100) })) };
    const evidence = letterEvidence(content);
    expect(evidence.every(e => e.text.length <= 1200)).toBe(true);
    const body = composeLetter({ evidenceIds: evidence.slice(0, 5).map(e => e.id) }, evidence, "Asha", "R".repeat(200), "C".repeat(200));
    expect(body.length).toBeLessThanOrEqual(8000);
    const base = { resumeId: "3f2b8a1e-0c4d-4e5f-8a9b-1c2d3e4f5a6b", title: "Letter", company: "", role: "", job: "" };
    expect(letterSave.safeParse({ ...base, body: "y".repeat(8000) }).success).toBe(true);
    expect(letterSave.safeParse({ ...base, body: "y".repeat(8001) }).success).toBe(false);
  });
  it("requires a saved resume and meaningful job description", () => {
    expect(letterInput.safeParse({ resumeId: "bad", role: "Nurse", company: "Clinic", job: "short", country: "", industry: "" }).success).toBe(false);
  });
});
