import { createServerFn } from "@tanstack/react-start";
import { getRequestHeader } from "@tanstack/react-start/server";
import { feedbackSchema, ownerNotificationForFeedback } from "./feedback-submission";

export const submitFeedback = createServerFn({ method: "POST" })
  .inputValidator(feedbackSchema)
  .handler(async ({ data }) => {
    const id = crypto.randomUUID();
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

    let userId: string | null = null;
    const authorization = getRequestHeader("authorization");
    const token = authorization?.startsWith("Bearer ") ? authorization.slice(7) : "";
    if (token) {
      const { data: authData } = await supabaseAdmin.auth.getUser(token);
      userId = authData.user?.id ?? null;
    }

    const { data: saved, error } = await supabaseAdmin.from("feedback").insert({
      id,
      kind: data.kind,
      message: data.message,
      email: data.email || null,
      page: data.page || null,
      user_id: userId,
    }).select("id, created_at").single();

    if (error || !saved) throw new Error("Your message couldn't be saved right now. Please try again.");

    // A bot's submission is stored but never triggers an owner email.
    if (data.trap) return { ok: true };

    const { notifyOwner } = await import("@lovable.dev/email-js");
    await notifyOwner(ownerNotificationForFeedback({
      id: saved.id,
      kind: data.kind,
      message: data.message,
      email: data.email || null,
      page: data.page || null,
      createdAt: saved.created_at,
    }), {
      apiKey: process.env["LOVABLE_API_KEY"],
      idempotencyKey: `feedback-${saved.id}`,
    });

    // Saving the message decides the visitor's result; an email outage loses no feedback.
    return { ok: true };
  });
