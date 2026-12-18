import { createFileRoute } from "@tanstack/react-router";
import { ListSkeleton } from "@/components/Skeletons";
import { GroundedCareerCoach } from "@/components/GroundedCareerCoach";
import { journeyQuery } from "@/lib/journey-queries";
import { resumesQuery, careerQuery } from "@/lib/career-queries";
import { pageMeta } from "@/lib/page-meta";
export const Route = createFileRoute("/_authenticated/coach")({
  staticData: { sitemap: false },
  head: () => pageMeta("AI Career Coach", "Private career guidance grounded in your saved profile and resume, with clearly labeled AI suggestions."),
  loader: async ({ context }) => { const { loadWorkspace } = await import("@/lib/workspace-loader"); await loadWorkspace(context.queryClient, context.user.id, ["journey", "resumes", "career"]); },
  pendingComponent: ListSkeleton,
  errorComponent: () => <p role="alert">This workspace is available for professional accounts. Please refresh or sign in again.</p>,
  component: () => <GroundedCareerCoach />,
});
