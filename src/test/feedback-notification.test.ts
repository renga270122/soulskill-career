import { describe, expect, it } from "vitest";
import { ownerNotificationForFeedback } from "@/lib/feedback-submission";

describe("feedback owner notification", () => {
  it("includes the saved submission and makes the visitor's address the reply destination", () => {
    const notification = ownerNotificationForFeedback({
      id: "feedback-123",
      kind: "bug",
      message: "The save button stayed disabled.",
      email: "member@example.com",
      page: "Resume Studio",
      createdAt: "2026-12-18T01:00:00.000Z",
    });

    expect(notification.subject).toBe("New SoulSkill bug report");
    expect(notification).toMatchObject({ replyTo: "member@example.com" });
    expect(notification.text).toContain("Submission ID: feedback-123");
    expect(notification.text).toContain("Page: Resume Studio");
    expect(notification.text).toContain("The save button stayed disabled.");
  });

  it("omits the reply destination and names missing optional details", () => {
    const notification = ownerNotificationForFeedback({
      id: "feedback-456",
      kind: "feedback",
      message: "Please add more teaching examples.",
      email: null,
      page: null,
      createdAt: "2026-12-18T01:00:00.000Z",
    });

    expect(notification).not.toHaveProperty("replyTo");
    expect(notification.text).toContain("Reply email: Not provided");
    expect(notification.text).toContain("Page: Not provided");
  });
});
