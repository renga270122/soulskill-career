import { QueryClient } from "@tanstack/react-query";
import { createRouter } from "@tanstack/react-router";
import { routeTree } from "./routeTree.gen";
import { PageSkeleton } from "./components/Skeletons";

export const getRouter = () => {
  // One client per request: a module-level QueryClient leaks cached data between SSR requests.
  // Saved data shows at once when a screen is reopened and refreshes in the background after a minute.
  const queryClient = new QueryClient({ defaultOptions: { queries: { staleTime: 60_000 } } });

  const router = createRouter({
    routeTree,
    context: { queryClient },
    scrollRestoration: true,
    // Lets Query own freshness; set caching defaults on the QueryClient, not the router.
    defaultPreloadStaleTime: 0,
    // Hovering or touching a link starts loading that screen and its saved data.
    defaultPreload: "intent",
    defaultPreloadDelay: 50,
    // Content-shaped placeholders instead of a blank screen while a page loads.
    defaultPendingComponent: PageSkeleton,
    defaultPendingMs: 200,
  });

  return router;
};
