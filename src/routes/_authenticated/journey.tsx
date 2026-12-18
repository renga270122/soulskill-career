import { createFileRoute } from "@tanstack/react-router";
import { CardGridSkeleton } from "@/components/Skeletons";
import { CareerJourney } from "@/components/CareerJourney";
import { journeyQuery } from "@/lib/journey-queries";
import { resumesQuery, careerQuery } from "@/lib/career-queries";
import { pageMeta } from "@/lib/page-meta";
export const Route = createFileRoute("/_authenticated/journey")({
  staticData: { sitemap: false },
  head: () => pageMeta("My Career Journey", "Private SoulSkill career development workspace."),
  loader: async ({ context }) => { const { loadWorkspace } = await import("@/lib/workspace-loader"); await loadWorkspace(context.queryClient, context.user.id, ["journey", "resumes", "career"]); },
  pendingComponent: CardGridSkeleton,
  errorComponent: () => <p role="alert">This workspace is available for professional accounts. Please refresh or sign in again.</p>,
  component: () => <CareerJourney />,
});
