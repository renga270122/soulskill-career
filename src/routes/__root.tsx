import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  HeadContent,
  Scripts,
  type ErrorComponentProps,
} from "@tanstack/react-router";
import { lazy, Suspense, useEffect, useState, type ReactNode } from "react";

import appCss from "../styles.css?url";
import bodyFont from "@/assets/fonts/manrope-latin.woff2.asset.json";
import { reportLovableError } from "../lib/lovable-error-reporting";
import { loadSupabase, whenIdle } from "@/lib/supabase-lazy";
import { useConfirmRequest } from "@/lib/confirm";
import { identityTransition } from "@/lib/auth-events";
import { NavProgress } from "@/components/NavProgress";

// Loaded after the first paint: neither is needed to show a page.
const Toaster = lazy(() => import("@/components/ui/sonner").then(m => ({ default: m.Toaster })));
const ConfirmHost = lazy(() => import("@/components/ConfirmHost").then(m => ({ default: m.ConfirmHost })));
function LazyConfirmHost() {
  const request = useConfirmRequest();
  const [used, setUsed] = useState(false);
  useEffect(() => { if (request) setUsed(true); }, [request]);
  return used || request ? <Suspense fallback={null}><ConfirmHost /></Suspense> : null;
}

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="font-display text-7xl text-foreground">404</h1>
        <h2 className="mt-4 text-xl font-semibold text-foreground">Page not found</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          The page you're looking for doesn't exist or has been moved.
        </p>
        <div className="mt-6">
          <Link
            to="/"
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Go home
          </Link>
        </div>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: ErrorComponentProps) {
  console.error(error);
  const router = useRouter();
  useEffect(() => {
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-xl font-semibold tracking-tight text-foreground">
          This page didn't load
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Something went wrong on our end. You can try refreshing or head back home.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Try again
          </button>
          <a
            href="/"
            className="inline-flex items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent"
          >
            Go home
          </a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  staticData: { sitemap: false },
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { name: "theme-color", content: "#F8F5EF" },
      { title: "SoulSkill — Career intelligence by Soulvest.ai" },
      { name: "description", content: "Career profiles, resumes and consent-based recruiting." },
      { name: "author", content: "Soulvest.ai" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [
      { rel: "stylesheet", href: appCss },
      { rel: "icon", href: "/favicon.png", type: "image/png", sizes: "64x64" },
      // Fonts are self-hosted (@font-face in styles.css); the body font is fetched early.
      { rel: "preload", as: "font", type: "font/woff2", href: bodyFont.url, crossOrigin: "anonymous" },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body className="font-sans antialiased">
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  const router = useRouter();

  useEffect(() => {
    let identity: string | null | undefined;
    let live = true, stop = () => {};
    const listen = (supabase: Awaited<ReturnType<typeof loadSupabase>>) => {
     if (!live) return;
     const { data } = supabase.auth.onAuthStateChange((event, session) => {
      const next = session?.user.id ?? null;
      const changed = identityTransition(identity, next);
      identity = next;
      if (!changed && event !== "USER_UPDATED") return;
      // Keep auth calls outside the auth callback's lock, and do not re-run
      // the route gate when tab focus re-emits SIGNED_IN for the same user.
      queueMicrotask(() => {
        void router.invalidate();
        if (next) void queryClient.invalidateQueries();
        else { void queryClient.cancelQueries(); queryClient.clear(); }
      });
     });
     stop = () => data.subscription.unsubscribe();
    };
    // Signed-in screens have the client already; public pages fetch it once idle.
    const cancel = whenIdle(() => void loadSupabase().then(listen));
    return () => { live = false; cancel(); stop(); };
  }, [router, queryClient]);
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  return (
    <QueryClientProvider client={queryClient}>
      <NavProgress />
      <Outlet />
      <LazyConfirmHost />
      {mounted && <Suspense fallback={null}><Toaster /></Suspense>}
    </QueryClientProvider>
  );
}
