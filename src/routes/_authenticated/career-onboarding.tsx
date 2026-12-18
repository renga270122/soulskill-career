import { createFileRoute } from "@tanstack/react-router";
import { ListSkeleton } from "@/components/Skeletons";
import { CareerOnboarding } from "@/components/CareerOnboarding";
import { journeyQuery } from "@/lib/journey-queries";
import { resumesQuery, careerQuery } from "@/lib/career-queries";
import { pageMeta } from "@/lib/page-meta";
export const Route = createFileRoute("/_authenticated/career-onboarding")({
  staticData: { sitemap: false },
  head: () => pageMeta("Career intention onboarding", "Private SoulSkill career development workspace."),
  loader: ({ context }) => Promise.all([context.queryClient.ensureQueryData(journeyQuery(context.user.id)), context.queryClient.ensureQueryData(resumesQuery(context.user.id)), context.queryClient.ensureQueryData(careerQuery(context.user.id))]),
  pendingComponent: ListSkeleton,
  errorComponent: () => <p role="alert">This workspace is available for professional accounts. Please refresh or sign in again.</p>,
  component: () => <CareerOnboarding />,
});
