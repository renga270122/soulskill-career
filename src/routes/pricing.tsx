import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { Brand } from "@/components/Brand";
import { Button } from "@/components/ui/button";
import { PublicFooter } from "@/components/PublicPages";
import { BASIC_FEATURES, FeatureList, FULL_FEATURES, PlanCards } from "@/components/PlanCards";
import { earlyAccessQuery, plansQuery } from "@/lib/plans-queries";
import { AI_MONTHLY_LIMIT } from "@/lib/pricing";
import { pageMeta } from "@/lib/page-meta";
import { dawnHorizonImage } from "@/lib/images";

export const Route = createFileRoute("/pricing")({
  staticData: { sitemap: true },
  loader: async ({ context }) => {
    const { plansQuery, earlyAccessQuery } = await import("@/lib/plans-queries");
    const [, launch] = await Promise.all([context.queryClient.ensureQueryData(plansQuery), context.queryClient.ensureQueryData(earlyAccessQuery)]);
    return { earlyAccess: launch.earlyAccess };
  },
  head: ({ loaderData }) => pageMeta("Pricing", loaderData?.earlyAccess ? "Every SoulSkill feature is free for all members during early access. Planned Premium later: ₹99, ₹199, ₹299 or ₹499, one-time, no auto-renewal." : "Approved freshers receive three months free; other users can start a 14-day trial. Premium ₹99, ₹199, ₹299 or ₹499, no auto-renewal."),
  errorComponent: () => <p role="alert" className="p-6">Pricing could not load. Please refresh.</p>,
  notFoundComponent: () => <p className="p-6">Page not found.</p>,
  component: PricingPage,
});

function PricingPage() {
  const { data: plans } = useSuspenseQuery(plansQuery);
  const early = useSuspenseQuery(earlyAccessQuery).data.earlyAccess;
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <header className="border-b border-border"><div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-6 py-6"><Brand /><Button asChild variant="ink"><Link to="/auth">Sign in</Link></Button></div></header>
      <main className="mx-auto w-full max-w-6xl flex-1 space-y-16 px-6 py-16 md:py-24">
        <section className="relative isolate overflow-hidden rounded-2xl border border-border p-8 md:p-12">
          <img {...dawnHorizonImage} sizes="100vw" alt="" fetchPriority="high" decoding="async" className="absolute inset-0 -z-20 size-full object-cover object-right" />
          <div className="absolute inset-0 -z-10 bg-linear-to-r from-background via-background/80 to-background/10" />
          <div className="max-w-3xl">
          <p className="text-xs font-semibold uppercase text-primary">Our social-impact commitment</p>
          <h1 className="mt-4 font-display text-4xl text-foreground md:text-6xl">Your Career Shouldn't Be Limited by Your Wallet.</h1>
          <p className="mt-6 text-lg leading-relaxed text-muted-foreground">Whether you're starting your first job or rebuilding after a layoff, SoulSkill is here to support your journey.</p>
          </div>
        </section>

        {early && <section className="rounded-2xl border border-primary bg-card p-8 shadow-sm">
          <p className="text-xs font-semibold uppercase text-primary">Early access</p>
          <h2 className="mt-2 font-display text-3xl text-foreground">Everything is free for every member right now.</h2>
          <p className="mt-3 max-w-3xl text-muted-foreground">All resume templates, AI resume help, ATS keyword match, cover letters and career coaching are open to everyone while we improve SoulSkill with your feedback. No card, no payment and no automatic charges. AI tools include {AI_MONTHLY_LIMIT} actions per month to keep costs fair.</p>
          <div className="mt-6 flex flex-wrap gap-3"><Button asChild><Link to="/auth">Start free</Link></Button><Button asChild variant="outline"><Link to="/feedback">Share feedback</Link></Button></div>
        </section>}

        {early && <div><h2 className="font-display text-3xl text-foreground">Planned for after early access</h2><p className="mt-2 text-muted-foreground">Paid plans are not active yet. This is what we intend to offer later; nothing below is charged today.</p></div>}

        <section className="grid gap-6 md:grid-cols-2">
          <div className="rounded-2xl border border-primary bg-card p-6 shadow-sm">
            <p className="text-xs font-semibold uppercase text-primary">Career Support · ₹0</p>
            <h2 className="mt-2 font-display text-2xl text-foreground">Free for eligible job seekers</h2>
            <p className="mt-2 text-muted-foreground">Start your career journey with us. Eligible job seekers receive complete access at no cost.</p>
            <p className="mt-3 text-sm text-muted-foreground">For fresh graduates and first-time job seekers only. Submit a truthful declaration — no documents required. After owner approval, access lasts 3 months (90 days), once per account. You are never charged automatically.</p>
            <p className="mt-3 text-sm font-medium text-foreground">Experienced professionals must not claim fresher access. Work experience stated in your resume can identify an inaccurate declaration during review; requests require approval.</p>
            <div className="mt-5"><FeatureList items={FULL_FEATURES} /></div>
          </div>
          <div className="rounded-2xl border border-border bg-card p-6 shadow-sm">
            <p className="text-xs font-semibold uppercase text-primary">Premium · from ₹99</p>
            <h2 className="mt-2 font-display text-2xl text-foreground">Affordable career support for every professional.</h2>
            <p className="mt-2 text-muted-foreground">The same complete toolkit as Career Support, for a fixed period you choose.</p>
            <p className="mt-3 text-sm text-muted-foreground">Other users can start one 14-day free trial from Plans &amp; billing. After it ends, choose a Premium plan to continue full access. No automatic payment.</p>
            <div className="mt-5"><FeatureList items={FULL_FEATURES} /></div>
          </div>
        </section>

        <section>
          <h2 className="font-display text-3xl text-foreground">{early ? "Planned Premium durations" : "Premium durations"}</h2>
          <p className="mt-2 text-muted-foreground">₹99 for 30 days, ₹199 for 90 days, ₹299 for 180 days or ₹499 for 365 days — the same prices for everyone. No recurring charges or automatic deductions. {early ? "Nothing is charged during early access." : "Payments are not set up yet."}</p>
          <div className="mt-8"><PlanCards plans={plans} {...(early ? {} : { action: () => <Button asChild className="w-full"><Link to="/auth">Get started</Link></Button> })} /></div>
        </section>

        <section className="grid gap-6 md:grid-cols-3">
          <div className="rounded-2xl border border-border bg-card p-6"><h3 className="font-display text-xl text-foreground">Basic (free for everyone)</h3><div className="mt-4"><FeatureList items={BASIC_FEATURES} /></div></div>
          <div className="rounded-2xl border border-border bg-card p-6 md:col-span-2 text-muted-foreground">
            <h3 className="font-display text-xl text-foreground">Fair use and your data</h3>
            <p className="mt-3">To keep costs low for everyone, Career Support and Premium include {AI_MONTHLY_LIMIT} AI actions per month (resume suggestions, document import and coaching). The limit resets on the 1st. Everything else is unlimited.</p>
            <p className="mt-3">When access ends, your resumes, applications and journals stay saved — you return to the Basic plan until you choose Premium. Free periods cannot be renewed.</p>
          </div>
        </section>
      </main>
      <PublicFooter />
    </div>
  );
}
