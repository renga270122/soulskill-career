import { Link } from "@tanstack/react-router";
import { ExternalLink } from "lucide-react";
import { prepFields, resourcesFor, isApprovedPrepUrl, type PrepFieldId } from "@/lib/prep-resources";

export function PrepResources({ field, suggestedFrom = "" }: { field: PrepFieldId; suggestedFrom?: string | undefined }) {
  const list = resourcesFor(field).filter(r => isApprovedPrepUrl(r.url));
  const label = prepFields.find(f => f.id === field)?.label ?? "Any profession";
  return (
    <section aria-labelledby="prep-resources-title" className="mx-auto max-w-7xl space-y-5 rounded-2xl border border-border bg-card p-6 shadow-soft md:p-8">
      <div>
        <p className="text-xs font-semibold uppercase text-primary">Practice and learn</p>
        <h2 id="prep-resources-title" className="mt-2 font-display text-3xl text-foreground">Where to prepare</h2>
        <p className="mt-2 max-w-2xl text-sm text-muted-foreground">Choose your field to see well-known sites for practice and learning. {suggestedFrom ? `Suggested from "${suggestedFrom}" on your resume. ` : ""}These are independent websites, not SoulSkill partners; some charge for parts of their content.</p>
      </div>
      <nav aria-label="Choose your field"><ul className="flex flex-wrap gap-2">
        {prepFields.map(f => (
          <li key={f.id}><Link to="/interview-prep" search={{ field: f.id }} resetScroll={false} aria-current={f.id === field ? "true" : undefined}
            className={`inline-flex min-h-10 items-center rounded-full border px-4 text-sm transition-colors ${f.id === field ? "border-primary bg-primary text-primary-foreground" : "border-border bg-background text-foreground hover:border-primary"}`}>{f.label}</Link></li>
        ))}
      </ul></nav>
      <ul aria-label={`Sites for ${label}`} className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {list.map(r => (
          <li key={r.id}><a href={r.url} target="_blank" rel="noopener noreferrer" className="career-tile grid h-full grid-cols-[minmax(0,1fr)_auto] gap-3 rounded-xl border border-border bg-background p-4 transition">
            <span className="min-w-0"><span className="block text-[11px] font-semibold uppercase text-primary">{r.kind}</span><span className="mt-1 block font-semibold text-foreground">{r.name}</span><span className="mt-1 block text-sm text-muted-foreground">{r.use}</span></span>
            <ExternalLink className="mt-1 size-4 shrink-0 text-muted-foreground" aria-hidden="true" /><span className="sr-only">(opens in a new tab)</span>
          </a></li>
        ))}
      </ul>
    </section>
  );
}
