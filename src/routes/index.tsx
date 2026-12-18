import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, FileText, Target, MessagesSquare, Sparkles, Sunrise } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Brand } from "@/components/Brand";
import { PublicFooter } from "@/components/PublicPages";
import { useSession } from "@/lib/auth";
import { dawnHorizonImage, firstStepImage, heroSunriseImage, resumeDeskImage } from "@/lib/images";
import { affirmationAt } from "@/lib/affirmations";
import { BeliefJourney } from "@/components/BeliefJourney";

export const Route = createFileRoute("/")({
  staticData: { sitemap: true },
  head: () => ({
    meta: [
      { title: "SoulSkill — Believe in Your Potential. Build Your Future." },
      {
        name: "description",
        content:
          "A resume builder inspired by The Secret: manifest, believe and achieve through visualization, affirmations and the actions that move your career forward.",
      },
      { property: "og:title", content: "SoulSkill — Believe in Your Potential. Build Your Future." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      {
        property: "og:description",
        content: "AI-powered resume tools, ATS keyword matching, job discovery and career guidance for individuals.",
      },
    ],
    // The opening photo is the largest element on the page: fetch the right size at once.
    links: [{ rel: "preload", as: "image", href: heroSunriseImage.src, imageSrcSet: heroSunriseImage.srcSet, imageSizes: "100vw", fetchPriority: "high" }],
  }),
  component: Landing,
});

const candidate = [
  { icon: FileText, t: "Resumes that read well", d: "Manage multiple resumes, templates and PDF export." },
  { icon: Target, t: "Match to the role", d: "Compare your experience against any job description." },
  { icon: MessagesSquare, t: "Prepare with intent", d: "Track applications and rehearse for interviews." },
];
const steps = [
  { t: "Know your story", d: "Gather your experience, skills and goals in one private profile." },
  { t: "Shape your documents", d: "Build a resume and cover letter from facts you have saved." },
  { t: "Apply with intent", d: "Compare your resume with the role, then track each application." },
  { t: "Prepare and reflect", d: "Practise for interviews and note what each conversation taught you." },
];
function Landing() {
  const { session } = useSession();
  return (
    <div className="min-h-screen bg-background">
      <header className="mx-auto grid max-w-6xl grid-cols-[minmax(0,1fr)_auto] items-center gap-2 px-5 py-5 md:flex md:justify-between md:px-6">
        <div className="min-w-0"><Brand /></div>
        <nav className="flex shrink-0 items-center gap-1">
          <Button asChild variant="ghost" className="hidden md:inline-flex"><Link to="/about">About</Link></Button>
          <Button asChild variant="ghost" className="hidden md:inline-flex"><Link to="/contact">Contact</Link></Button>
          {session ? (
            <Button asChild variant="ink">
              <Link to="/app">Open workspace</Link>
            </Button>
          ) : (
            <>
              <Button asChild variant="ghost" className="hidden sm:inline-flex">
                <Link to="/auth">Sign in</Link>
              </Button>
              <Button asChild variant="ink">
                <Link to="/auth" search={{ mode: "signup" }}>Get started</Link>
              </Button>
            </>
          )}
        </nav>
      </header>

      <section className="relative isolate overflow-hidden">
        <img {...heroSunriseImage} sizes="100vw" alt="A professional with a folder in hand looks out over a city skyline at sunrise" fetchPriority="high" decoding="async" className="absolute inset-0 -z-20 size-full object-cover object-[78%_center]" />
        <div className="absolute inset-0 -z-10 bg-linear-to-b from-background/90 via-background/70 to-background/40 md:bg-linear-to-r md:from-background/95 md:via-background/60 md:to-transparent" />
        <div className="soul-enter mx-auto max-w-6xl px-6 pb-40 pt-14 md:pb-36 md:pt-28">
          <p className="flex items-center gap-2 text-xs font-semibold uppercase text-primary"><Sunrise className="size-4" aria-hidden="true" />Manifest. Believe. Achieve.</p>
          <h1 className="mt-5 max-w-2xl font-display text-5xl leading-[1.05] text-foreground md:text-7xl">
            Believe in Your Potential.<br /><em className="text-primary">Build Your Future.</em>
          </h1>
          <p className="mt-7 max-w-xl text-lg text-foreground/80">
            SoulSkill turns career clarity into confident action. Shape your resume, write your cover letter and take your next meaningful step — on your terms.
          </p>
          <div className="mt-9 flex flex-wrap items-center gap-3">
            <Button asChild size="lg" variant="ink">
              <Link to="/auth" search={{ mode: "signup" }}>
                Build my career <ArrowRight />
              </Link>
            </Button>
            <Button asChild size="lg" variant="outline" className="bg-background/70"><Link to="/pricing">See what's included</Link></Button>
          </div>
        </div>
      </section>

      <section aria-label="Affirmations for your job search" className="relative z-10 mx-auto -mt-24 max-w-6xl px-6">
        <ul className="grid gap-4 md:grid-cols-3">
          {[0, 4, 9].map((i) => (
            <li key={i} className="rounded-2xl border border-border bg-card/95 p-6 shadow-soft backdrop-blur-sm">
              <Sparkles className="size-5 text-primary" aria-hidden="true" />
              <p className="mt-4 font-display text-2xl leading-snug text-foreground">“{affirmationAt(i)}”</p>
            </li>
          ))}
        </ul>
      </section>

      <div className="mx-auto max-w-6xl px-6 pt-16"><BeliefJourney /></div>

      <section className="mx-auto max-w-6xl px-6 py-20">
        <div className="grid items-center gap-10 md:grid-cols-2 md:gap-14">
          <figure className="relative overflow-hidden rounded-2xl border border-border shadow-soft">
            <img {...resumeDeskImage} sizes="(min-width: 1152px) 540px, (min-width: 768px) 50vw, 100vw" alt="Hands typing on a laptop beside printed resume pages, a notebook and a cup of chai in morning light" loading="lazy" decoding="async" className="aspect-[3/2] w-full object-cover" />
            <figcaption className="absolute inset-x-4 bottom-4 rounded-xl bg-background/90 p-4 backdrop-blur-sm">
              <p className="text-xs font-semibold uppercase text-primary">While you write</p>
              <p className="mt-1 font-display text-xl leading-snug text-foreground">“{affirmationAt(2)}”</p>
            </figcaption>
          </figure>
          <div>
            <p className="text-xs font-semibold uppercase text-primary">Resume Studio</p>
            <h2 className="mt-3 font-display text-4xl leading-tight text-foreground">Prepare your resume with a calm, encouraging companion.</h2>
            <p className="mt-4 text-muted-foreground">An affirmation sits beside your resume as you write, so the work feels steadier. The words on the page stay your own.</p>
            <ul className="mt-6 divide-y divide-border border-y border-border">
              {candidate.map(({ icon: Icon, t, d }) => (
                <li key={t} className="flex gap-4 py-5">
                  <Icon className="mt-1 size-5 shrink-0 text-primary" />
                  <div>
                    <p className="font-semibold text-foreground">{t}</p>
                    <p className="mt-1 text-sm text-muted-foreground">{d}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="bg-secondary/60">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-6 py-20 md:grid-cols-2 md:gap-14">
          <div className="md:order-2">
            <figure className="overflow-hidden rounded-2xl border border-border shadow-soft">
              <img {...firstStepImage} sizes="(min-width: 1152px) 540px, (min-width: 768px) 50vw, 100vw" alt="A recent graduate with a backpack looks up hopefully on a sunlit metro platform" loading="lazy" decoding="async" className="aspect-[3/2] w-full object-cover" />
            </figure>
          </div>
          <div>
            <p className="text-xs font-semibold uppercase text-primary">Your job search</p>
            <h2 className="mt-3 font-display text-4xl leading-tight text-foreground">Small steps. Real progress.</h2>
            <p className="mt-4 text-muted-foreground">Whatever your profession, a search moves forward one honest step at a time. SoulSkill keeps those steps in view.</p>
            <ol className="mt-8 space-y-5">
              {steps.map(({ t, d }, i) => (
                <li key={t} className="grid grid-cols-[auto_minmax(0,1fr)] gap-4">
                  <span className="flex size-9 items-center justify-center rounded-full border border-primary font-display text-lg text-primary">{i + 1}</span>
                  <div><p className="font-semibold text-foreground">{t}</p><p className="mt-1 text-sm text-muted-foreground">{d}</p></div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      <section className="bg-ink text-ink-foreground">
        <div className="mx-auto max-w-6xl px-6 py-20">
          <h2 className="max-w-2xl font-display text-4xl">Privacy is the default, not a setting.</h2>
          <p className="mt-6 max-w-2xl text-ink-foreground/70">
            Your resumes, career details and personal reflections belong to your personal workspace.
            You choose when to export documents and share them outside SoulSkill.
          </p>
        </div>
      </section>

      <section className="relative isolate overflow-hidden">
        <img {...dawnHorizonImage} sizes="100vw" alt="" loading="lazy" decoding="async" className="absolute inset-0 -z-20 size-full object-cover" />
        <div className="absolute inset-0 -z-10 bg-background/55" />
        <div className="mx-auto max-w-3xl px-6 py-24 text-center">
          <p className="font-display text-4xl leading-tight text-foreground md:text-5xl">“{affirmationAt(4)}”</p>
          <p className="mt-5 text-foreground/80">Begin with your profile today. Everything else builds from there.</p>
          <Button asChild size="lg" variant="ink" className="mt-8"><Link to="/auth" search={{ mode: "signup" }}>Start my first step <ArrowRight /></Link></Button>
        </div>
      </section>

      <PublicFooter />
    </div>
  );
}
