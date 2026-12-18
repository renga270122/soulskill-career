import { createFileRoute } from "@tanstack/react-router";
import { ListSkeleton } from "@/components/Skeletons";
import { FindJobs } from "@/components/FindJobs";
import { jobSearchQuery } from "@/lib/job-search-queries";
import { resumesQuery } from "@/lib/career-queries";
import { pageMeta } from "@/lib/page-meta";
export const Route = createFileRoute("/_authenticated/find-jobs")({
  staticData: { sitemap: false },
  head: () => pageMeta("Find Jobs", "Open prefilled searches on official job portals from your saved SoulSkill job preferences."),
  loader: async ({ context }) => { const { loadWorkspace } = await import("@/lib/workspace-loader"); await loadWorkspace(context.queryClient, context.user.id, ["jobs", "resumes"]); },
  pendingComponent: ListSkeleton,
  errorComponent: () => <p role="alert">Find Jobs is available for professional accounts. Please refresh or sign in again.</p>,
  component: function FindJobsPage() { const { user } = Route.useRouteContext(); return <FindJobs userId={user.id} />; },
});
