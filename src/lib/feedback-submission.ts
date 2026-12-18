import { z } from "zod";

export const feedbackSchema = z.object({
  kind: z.enum(["feedback", "bug"]),
  message: z.string().trim().min(5, "Please write at least 5 characters").max(2000, "Keep it under 2000 characters"),
  email: z.union([z.literal(""), z.string().trim().email("Enter a valid email").max(255)]),
  page: z.string().trim().max(200),
  trap: z.string().trim().max(200),
});

type FeedbackNotificationInput = {
  id: string;
  kind: "feedback" | "bug";
  message: string;
  email: string | null;
  page: string | null;
  createdAt: string;
};

export function ownerNotificationForFeedback(feedback: FeedbackNotificationInput) {
  const notification = {
    subject: feedback.kind === "bug" ? "New SoulSkill bug report" : "New SoulSkill feedback",
    text: [
      `Type: ${feedback.kind === "bug" ? "Bug report" : "Feedback or idea"}`,
      `Submission ID: ${feedback.id}`,
      `Submitted: ${feedback.createdAt}`,
      `Reply email: ${feedback.email || "Not provided"}`,
      `Page: ${feedback.page || "Not provided"}`,
      "",
      "Message:",
      feedback.message,
    ].join("\n"),
  };

  return feedback.email ? { ...notification, replyTo: feedback.email } : notification;
}
