import { createFileRoute } from "@tanstack/react-router";
import { ListSkeleton } from "@/components/Skeletons";
import { ActionPlan } from "@/components/CareerPages";
import { journeyQuery } from "@/lib/journey-queries";
import { resumesQuery, careerQuery } from "@/lib/career-queries";
import { pageMeta } from "@/lib/page-meta";
export const Route = createFileRoute("/_authenticated/action-plan")({
  staticData: { sitemap: false },
  head: () => pageMeta("30-Day Career Action Plan", "Private SoulSkill career development workspace."),
  loader: async ({ context }) => { const { loadWorkspace } = await import("@/lib/workspace-loader"); await loadWorkspace(context.queryClient, context.user.id, ["journey"]); },
  pendingComponent: ListSkeleton,
  errorComponent: () => <p role="alert">This workspace is available for professional accounts. Please refresh or sign in again.</p>,
  component: () => <ActionPlan />,
});
