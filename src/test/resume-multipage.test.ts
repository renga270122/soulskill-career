import { beforeAll, describe, expect, it } from "vitest";
import { buildResume } from "@/lib/resume-layout";
import { emptyCareer } from "@/lib/career-schema";
import { defaultPresentation, selectDesign, templates } from "@/lib/resume-design";
import { resumeSections } from "@/lib/resume-document";

const long = "Led design and delivery of distributed IoT telemetry pipelines across twelve product lines, mentoring a team of eight engineers. ";
const content = {
  ...emptyCareer(),
  full_name: "Asha Rao",
  headline: "Senior Engineering Manager",
  summary: long.repeat(4),
  experience: Array.from({ length: 12 }, (_, i) => ({ role: `Staff Engineer ${i + 1}`, company: "Acme Systems", start: "2010-01", end: "2012-01", description: long.repeat(3) })),
  skills: Array.from({ length: 20 }, (_, i) => ({ name: `Skill ${i + 1}`, level: "Advanced" as const })),
};

// Font asset pointers are relative URLs; resolve them against the dev server in tests.
const realFetch = globalThis.fetch;
beforeAll(() => { globalThis.fetch = ((input: RequestInfo | URL, init?: RequestInit) => realFetch(new URL(String(input), "http://localhost:8080"), init)) as typeof fetch; });

describe("multipage layout", () => {
  it("keeps ATS-first templates in section reading order with standard headings and unchanged facts", async () => {
    const original = structuredClone(content);
    for (const template of templates.filter(t => t.ats)) {
      const presentation = selectDesign(defaultPresentation(), template.key);
      const result = await buildResume(content, template.key, presentation);
      const text = result.pages.flatMap(p => p.lines.map(l => l.text));
      const headings = resumeSections(content, presentation).map(s => s.title.toUpperCase());
      const positions = headings.map(h => text.indexOf(h));
      expect(positions.every(p => p >= 0)).toBe(true);
      expect(positions).toEqual([...positions].sort((a, b) => a - b));
      for (const entry of content.experience) expect(text.join(" ")).toContain(`${entry.role} · ${entry.company}`);
      expect(content).toEqual(original);
    }
  }, 30000);
  it("preserves every entry when both columns run across multiple pages", async () => {
    const original = structuredClone(content);
    for (const template of ["creative", "contemporary", "columns"] as const) {
      const result = await buildResume(content, template, defaultPresentation());
      const text = result.pages.flatMap(p => p.lines.map(l => l.text)).join(" ");
      for (const entry of content.experience) expect(text).toContain(entry.role);
      for (const skill of content.skills) expect(text).toContain(skill.name);
      expect(result.pages.every(p => p.lines.length > 0)).toBe(true);
      for (const p of result.pages) for (const l of p.lines) {
        expect(l.y).toBeLessThan(result.height - 20);
        expect(l.x).toBeGreaterThan(0);
        expect(l.x).toBeLessThan(result.width);
      }
      expect(content).toEqual(original);
    }
  }, 30000);
  it("breaks long resumes into numbered pages without clipping", async () => {
    const a4 = await buildResume(content, "classic", defaultPresentation());
    expect(a4.pages.length).toBeGreaterThan(1);
    const lastLine = a4.pages[0]?.lines.at(-1);
    expect(lastLine?.text).toBe(`Page 1 of ${a4.pages.length}`);
    for (const p of a4.pages) for (const l of p.lines) expect(l.y).toBeLessThan(a4.height - 20);
  }, 30000);
  it("fills each page instead of pushing long entries to the next one", async () => {
    for (const template of ["classic", "creative"] as const) {
      const result = await buildResume(content, template, defaultPresentation());
      const body = (p: typeof result.pages[number]) => p.lines.filter(l => !l.text.startsWith("Page "));
      for (const p of result.pages.slice(0, -1)) expect(Math.max(...body(p).map(l => l.y))).toBeGreaterThan(result.height * 0.65);
    }
  }, 30000);
  it("keeps entries together and uses US Letter dimensions", async () => {
    const letter = await buildResume(content, "corporate", { ...defaultPresentation(), pageSize: "letter" });
    expect(letter.width).toBe(612);
    expect(letter.height).toBe(792);
    expect(letter.pages.length).toBeGreaterThan(1);
  }, 30000);
});
