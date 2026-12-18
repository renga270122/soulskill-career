import type { QueryClient } from "@tanstack/react-query";
import { careerQuery, resumesQuery } from "./career-queries";
import { journeyQuery } from "./journey-queries";
import { jobSearchQuery } from "./job-search-queries";
import { discussionsQuery } from "./community-queries";

export type WorkspacePart = "journey" | "resumes" | "career" | "jobs" | "discussions";
/** Warms the saved data a signed-in screen shows. Routes import this on demand, so public pages never download it. */
export function loadWorkspace(queryClient: QueryClient, userId: string, parts: readonly WorkspacePart[]) {
  const options = { journey: journeyQuery(userId), resumes: resumesQuery(userId), career: careerQuery(userId), jobs: jobSearchQuery(userId), discussions: discussionsQuery() };
  return Promise.all(parts.map(part => queryClient.ensureQueryData<unknown>(options[part] as never)));
}
