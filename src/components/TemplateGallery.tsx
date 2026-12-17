import { useState } from "react";
import { Eye, Check, Search, LayoutTemplate, FileCheck2 } from "lucide-react";
import { templates, filterTemplates, selectDesign, type TemplateCollection, type Presentation, defaultPresentation } from "@/lib/resume-design";
import type { CareerData, ResumeTemplate } from "@/lib/career-schema";
import { ResumePreview } from "./ResumePreview";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "./ui/dialog";

export function TemplateGallery({ selected, content, presentation = defaultPresentation(), onSelect }: { selected?: ResumeTemplate; content: CareerData; presentation?: Presentation; onSelect: (key: ResumeTemplate) => void }) {
  const [query, setQuery] = useState(""), [preview, setPreview] = useState<ResumeTemplate | null>(null);
  const [collection, setCollection] = useState<TemplateCollection>("all");
  const filtered = filterTemplates(query, collection);
  return <section className="space-y-6">
    <div className="rounded-2xl border border-border bg-card p-6">
      <p className="text-xs font-semibold uppercase tracking-wider text-primary">The SoulSkill collection</p>
      <h2 className="mt-2 font-display text-3xl">A resume that feels like you.</h2>
      <p className="mt-3 max-w-xl text-sm text-muted-foreground">Editorial layouts, thoughtful typography, and your real career story. Choose ATS Professional for online applications or Visual Professional for a more expressive presentation.</p>
      <div className="mt-5 flex flex-wrap gap-2" aria-label="Template collections">
        <Button size="sm" variant={collection === "all" ? "default" : "outline"} aria-pressed={collection === "all"} onClick={() => setCollection("all")}>All templates</Button>
        <Button size="sm" variant={collection === "ats" ? "default" : "outline"} aria-pressed={collection === "ats"} onClick={() => setCollection("ats")}><FileCheck2 className="size-4" />ATS Professional</Button>
        <Button size="sm" variant={collection === "visual" ? "default" : "outline"} aria-pressed={collection === "visual"} onClick={() => setCollection("visual")}><LayoutTemplate className="size-4" />Visual Professional</Button>
      </div>
    </div>
    <div className="flex flex-wrap items-center justify-between gap-3">
      <p className="text-sm text-muted-foreground">{filtered.length} designs · Previews use your information</p>
      <div className="relative w-full sm:w-64"><Search className="absolute left-3 top-3 size-4 text-muted-foreground" /><Input aria-label="Search templates" placeholder="Search names or categories" className="pl-9" value={query} onChange={e => setQuery(e.target.value)} /></div>
    </div>
    <div className="template-gallery-grid">{filtered.map(t => <article key={t.key} aria-label={`${t.name} template`} className={`overflow-hidden rounded-2xl border bg-card shadow-soft ${selected === t.key ? "border-primary" : "border-border"}`}>
      <div className="relative bg-secondary px-5 py-6"><div className="mx-auto max-w-56" aria-label={`${t.name} thumbnail`}><ResumePreview compact content={content} template={t.key} presentation={selectDesign(presentation, t.key)} /></div>{selected === t.key && <span aria-label="Selected template" className="absolute right-3 top-3 flex size-7 items-center justify-center rounded-full bg-primary text-primary-foreground"><Check className="size-4" /></span>}</div>
      <div className="space-y-3 p-4"><div className="flex items-center justify-between gap-2"><h3 className="font-display text-2xl">{t.name}</h3><span className="rounded-full bg-secondary px-2 py-1 text-[10px] font-semibold uppercase tracking-wide text-foreground">{t.ats ? "ATS" : "Visual"}</span></div><p className="text-xs text-muted-foreground">{t.category}</p><p className="min-h-10 text-sm text-muted-foreground">{t.note}</p><div className="flex gap-2"><Button size="sm" variant="outline" className="flex-1" onClick={() => setPreview(t.key)} aria-label={`Preview ${t.name}`}><Eye className="size-4" />Preview</Button><Button size="sm" className="flex-1" variant={selected === t.key ? "secondary" : "default"} onClick={() => onSelect(t.key)} aria-label={`Select ${t.name}`}>{selected === t.key ? "Selected" : "Select"}</Button></div></div>
    </article>)}</div>
    {!filtered.length && <p className="text-sm text-muted-foreground">No templates match your search.</p>}
    <p className="rounded-xl border border-border bg-card p-4 text-xs leading-relaxed text-muted-foreground">ATS Professional uses a single-column reading order and standard headings. Visual Professional includes statement headers and sidebar layouts; automated reading order may vary. No design guarantees an ATS score or interview. PDF preserves the design; Word is an editable, single-column version.</p>
    <Dialog open={!!preview} onOpenChange={v => { if (!v) setPreview(null); }}><DialogContent className="max-h-[90vh] max-w-3xl overflow-y-auto"><DialogHeader><DialogTitle>{templates.find(t => t.key === preview)?.name} · Full-size preview</DialogTitle></DialogHeader>{preview && <><ResumePreview content={content} template={preview} presentation={selectDesign(presentation, preview)} /><Button onClick={() => { onSelect(preview); setPreview(null); }}>Select template</Button></>}</DialogContent></Dialog>
  </section>;
}
