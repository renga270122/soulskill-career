import { Check, CloudOff, Loader2, TriangleAlert } from "lucide-react";

export type SaveState = "saving" | "saved" | "offline" | "invalid";
const text: Record<SaveState, string> = {
  saving: "Saving…",
  saved: "All changes saved",
  offline: "Not saved, check your connection",
  invalid: "Not saved, fix the highlighted fields",
};

/** Autosave status shown beside a title; announced politely to screen readers. */
export function SaveStatus({ state }: { state: SaveState }) {
  const Icon = state === "saving" ? Loader2 : state === "saved" ? Check : state === "offline" ? CloudOff : TriangleAlert;
  return (
    <p role="status" aria-live="polite" data-testid="save-status" className={`flex items-center gap-1.5 text-xs ${state === "offline" || state === "invalid" ? "text-destructive" : "text-muted-foreground"}`}>
      <Icon aria-hidden="true" className={`size-3.5 shrink-0 ${state === "saving" ? "animate-spin motion-reduce:animate-none" : ""}`} />
      {text[state]}
    </p>
  );
}
