import { useState } from "react";
import { Sparkles } from "lucide-react";
import { dawnHorizonImage } from "@/lib/images";
import { affirmationAt, affirmationIndex } from "@/lib/affirmations";
import { Button } from "./ui/button";

/** Dawn banner with the day's affirmation, shown at the top of every workspace screen. */
export function WorkspaceBanner() {
  return (
    <aside aria-label="Today's affirmation" className="relative isolate mx-auto mb-8 max-w-7xl overflow-hidden rounded-2xl border border-border shadow-soft">
      <img {...dawnHorizonImage} sizes="100vw" alt="" fetchPriority="high" decoding="async" className="absolute inset-0 -z-20 size-full object-cover object-right" />
      <div className="absolute inset-0 -z-10 bg-linear-to-r from-background via-background/75 to-background/10" />
      <div className="px-6 py-7 md:px-10 md:py-9">
        <p className="flex items-center gap-2 text-xs font-semibold uppercase text-primary"><Sparkles className="size-4" aria-hidden="true" />Today's affirmation</p>
        <p className="mt-3 max-w-2xl font-display text-2xl leading-snug text-foreground md:text-3xl">“{affirmationAt(affirmationIndex())}”</p>
      </div>
    </aside>
  );
}

/** A quiet companion while writing: the member chooses when to see another one. */
export function AffirmationCard({ title = "While you write" }: { title?: string }) {
  const [index, setIndex] = useState(() => affirmationIndex() + 5);
  return (
    <aside aria-label={title} className="rounded-2xl border border-primary/40 bg-card p-5 shadow-soft">
      <p className="flex items-center gap-2 text-xs font-semibold uppercase text-primary"><Sparkles className="size-4" aria-hidden="true" />{title}</p>
      <p aria-live="polite" className="mt-3 font-display text-xl leading-snug text-foreground">“{affirmationAt(index)}”</p>
      <Button variant="ghost" size="sm" className="mt-3 -ml-2" onClick={() => setIndex(i => i + 1)}>Another affirmation</Button>
    </aside>
  );
}
