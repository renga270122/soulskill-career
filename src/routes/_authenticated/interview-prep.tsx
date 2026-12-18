import { createFileRoute } from "@tanstack/react-router";
import { ListSkeleton } from "@/components/Skeletons";
import { Applications } from "@/components/CareerPages";
import { journeyQuery } from "@/lib/journey-queries";
import { resumesQuery, careerQuery } from "@/lib/career-queries";
import { pageMeta } from "@/lib/page-meta";
import { useSuspenseQuery } from "@tanstack/react-query";
import { PrepResources } from "@/components/PrepResources";
import { fieldFor, isPrepField, type PrepFieldId } from "@/lib/prep-resources";
export const Route = createFileRoute("/_authenticated/interview-prep")({
  staticData: { sitemap: false },
  validateSearch: (search: Record<string, unknown>): { field?: PrepFieldId } => { const f = search["field"]; return isPrepField(f) ? { field: f } : {}; },
  head: () => pageMeta("Interview Preparation", "Private SoulSkill career development workspace."),
  loader: ({ context }) => Promise.all([context.queryClient.ensureQueryData(journeyQuery(context.user.id)), context.queryClient.ensureQueryData(resumesQuery(context.user.id)), context.queryClient.ensureQueryData(careerQuery(context.user.id))]),
  pendingComponent: ListSkeleton,
  errorComponent: () => <p role="alert">This workspace is available for professional accounts. Please refresh or sign in again.</p>,
  component: InterviewPrep,
});

function InterviewPrep() {
  const { user } = Route.useRouteContext();
  const { field } = Route.useSearch();
  const { data: resumes } = useSuspenseQuery(resumesQuery(user.id));
  const resume = resumes.find(r => r.is_default) ?? resumes[0];
  const saved = resume?.presentation;
  const industry = saved && typeof saved === "object" && !Array.isArray(saved) && typeof saved["industry"] === "string" ? saved["industry"] : "";
  const hint = [industry, resume?.target_role].find(v => v && fieldFor(v) !== "general") ?? "";
  return <div className="space-y-10"><Applications interview /><PrepResources field={field ?? fieldFor(hint)} suggestedFrom={field ? undefined : hint || undefined} /></div>;
}
