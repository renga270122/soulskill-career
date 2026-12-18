import { describe, expect, it } from "vitest";
import { emptyCareer } from "../lib/career-schema";
import { supportedSuggestions } from "../lib/resume-suggestions";

const content = { ...emptyCareer(), full_name: "Candidate", headline: "Staff Nurse", experience: [{ role: "Staff Nurse", company: "City Care Hospital", start: "2021-06", end: "", description: "Cared for patients in a 30-bed medical ward.\nTrained 6 new nurses on medication rounds." }] };
const one = (s: object) => ({ suggestions: [{ index: 0, reason: "Clearer.", ...s }] });

describe("written resume sections", () => {
  it("offers a written summary when every quote is wording from the resume", () => {
    const [s] = supportedSuggestions(content, one({ field: "summary", text: " Staff Nurse who trained 6 new nurses. ", quotes: ["Staff Nurse", "trained 6 new nurses on  medication rounds"] }));
    expect(s).toMatchObject({ field: "summary", text: "Staff Nurse who trained 6 new nurses.", evidence: "“Staff Nurse” · “trained 6 new nurses on  medication rounds”" });
  });
  it("drops sections with no quote or with wording the resume does not contain", () => {
    expect(supportedSuggestions(content, one({ field: "summary", text: "Award-winning nurse.", quotes: [] }))).toEqual([]);
    expect(supportedSuggestions(content, one({ field: "summary", text: "Led 40 nurses.", quotes: ["Staff Nurse", "Led a team of 40 nurses"] }))).toEqual([]);
  });
  it("drops skills not named in the resume and experiences that do not exist", () => {
    expect(supportedSuggestions(content, one({ field: "skills", text: "Python", quotes: ["Staff Nurse"] }))).toEqual([]);
    expect(supportedSuggestions(content, one({ field: "skills", text: "Medication rounds", quotes: ["medication rounds"] }))).toHaveLength(1);
    expect(supportedSuggestions(content, one({ field: "experience", index: 3, text: "Trained 6 new nurses.", quotes: ["Trained 6 new nurses"] }))).toEqual([]);
  });
  it("keeps review advice, which is never applied to the resume", () => {
    expect(supportedSuggestions(content, one({ field: "review", text: "Add your education.", quotes: [] }))).toHaveLength(1);
  });
});
