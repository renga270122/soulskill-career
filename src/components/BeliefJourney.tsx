import { Eye, Heart, Footprints } from "lucide-react";

const pillars = [
  { step: "Manifest", title: "Visualization", text: "Picture the career you want with a private vision board and a clear intention.", icon: Eye },
  { step: "Believe", title: "Affirmations", text: "Steady your confidence with daily affirmations while you write and prepare.", icon: Heart },
  { step: "Achieve", title: "Desired actions", text: "Turn belief into a resume, a cover letter, applications and a plan you follow.", icon: Footprints },
];

export function BeliefJourney() {
  return <section className="py-8">
    <p className="text-xs font-semibold uppercase text-primary">What makes SoulSkill different</p>
    <h2 className="mt-2 max-w-3xl font-display text-4xl leading-tight text-foreground">Manifest. Believe. Achieve.</h2>
    <p className="mt-4 max-w-2xl text-muted-foreground">A resume builder inspired by <cite>The Secret</cite> by Rhonda Byrne: visualization and affirmations, joined with the actions that move a career forward.</p>
    <ol className="mt-8 grid gap-4 sm:grid-cols-3">
      {pillars.map(({ step, title, text, icon: Icon }) => <li key={step} className="rounded-2xl border border-border bg-card p-6 shadow-soft">
        <Icon className="size-6 text-primary" aria-hidden="true" />
        <p className="mt-5 font-display text-3xl text-foreground">{step}</p>
        <h3 className="mt-1 text-xs font-semibold uppercase text-primary">through {title}</h3>
        <p className="mt-3 text-sm text-muted-foreground">{text}</p>
      </li>)}
    </ol>
    <p className="mt-5 max-w-3xl text-xs text-muted-foreground">SoulSkill is an independent product. It is not affiliated with or endorsed by Rhonda Byrne or the publishers of The Secret, and uses its own original wording. Mindset practices support your effort; they do not guarantee interviews, offers or salaries.</p>
  </section>;
}
