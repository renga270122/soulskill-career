import { describe, expect, it } from "vitest";
import { PAGE_SIZE, remaining } from "../lib/paging";

describe("long lists", () => {
  it("show 20 items at a time", () => {
    expect(PAGE_SIZE).toBe(20);
    expect(remaining(45, 20)).toBe(25);
    expect(remaining(45, 40)).toBe(5);
    expect(remaining(12, 20)).toBe(0);
  });
});
