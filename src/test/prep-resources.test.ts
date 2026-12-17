import { describe, expect, it } from "vitest";
import { prepFields, prepResources, resourcesFor, fieldFor, isApprovedPrepUrl } from "@/lib/prep-resources";

describe("preparation site suggestions", () => {
  it("suggests coding practice sites for software roles", () => {
    const ids = resourcesFor("software").map(r => r.id);
    for (const id of ["leetcode", "hackerrank", "geeksforgeeks", "onlinegdb"]) expect(ids).toContain(id);
  });
  it("does not suggest coding sites to healthcare, and every field gets suggestions", () => {
    const ids = resourcesFor("healthcare").map(r => r.id);
    expect(ids).toContain("openwho"); expect(ids).not.toContain("leetcode"); expect(ids).not.toContain("onlinegdb");
    for (const f of prepFields) { const list = resourcesFor(f.id); expect(list.length).toBeGreaterThanOrEqual(4); expect(new Set(list.map(r => r.id)).size).toBe(list.length); }
  });
  it("matches a resume industry to a field and falls back to any profession", () => {
    expect(fieldFor("Healthcare")).toBe("healthcare");
    expect(fieldFor("Software Engineer")).toBe("software");
    expect(fieldFor("Banking and finance")).toBe("finance");
    expect(fieldFor("Hospitality")).toBe("general");
    expect(fieldFor("")).toBe("general");
  });
  it("opens only the listed official https sites", () => {
    for (const r of prepResources) expect(isApprovedPrepUrl(r.url)).toBe(true);
    expect(isApprovedPrepUrl("http://leetcode.com/")).toBe(false);
    expect(isApprovedPrepUrl("https://leetcode.com.example.org/")).toBe(false);
  });
});
