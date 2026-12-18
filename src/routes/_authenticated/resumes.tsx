import { createFileRoute, Link, useRouter, type ErrorComponentProps } from "@tanstack/react-router";
import { ListSkeleton, ResumeStudioSkeleton } from "@/components/Skeletons";
import { useSuspenseQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { lazy, Suspense, useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import { Copy, Download, FilePlus2, Save, Star, Trash2 } from "lucide-react";
import { careerQuery, resumesQuery } from "@/lib/career-queries";
import { careerSchema, completeness, resumeInputSchema, templateSchema, type CareerData, type ResumeTemplate } from "@/lib/career-schema";
import { defaultResume, deleteResume, saveResume } from "@/lib/career.functions";
import { authorizeResumeExport } from "@/lib/access.functions";
import { useDebouncedValue } from "@/lib/use-debounced";
import { pageMeta } from "@/lib/page-meta";
import { CareerEditor } from "@/components/CareerEditor";
import { ResumePreview } from "@/components/ResumePreview";
import { PageHeader } from "@/components/Dash";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ResumeImport } from "@/components/ResumeImport";
import { AffirmationCard } from "@/components/Affirmation";
import { AccessGate } from "@/components/AccessGate";
import { templates, defaultPresentation, presentationSchema, selectDesign, type Presentation } from "@/lib/resume-design";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ActionButton } from "@/components/ActionButton";
import { SaveStatus, type SaveState } from "@/components/SaveStatus";
import { FieldError, invalidProps, useFormErrors } from "@/components/FieldError";
import { careerFieldId, errorsById } from "@/lib/form-errors";
import { isOffline, reportError } from "@/lib/feedback";
import { confirmDelete } from "@/lib/confirm";
import { deleteWithUndo, useHiddenIds } from "@/lib/undo-delete";
import { emptyStateDocumentsImage } from "@/lib/images";

// Each tab's tools download when the tab is first opened, not with the editor.
const TemplateGallery = lazy(() => import("@/components/TemplateGallery").then(m => ({ default: m.TemplateGallery })));
const ResumeCustomization = lazy(() => import("@/components/ResumeCustomization").then(m => ({ default: m.ResumeCustomization })));
const CoverLetterGenerator = lazy(() => import("@/components/CoverLetterGenerator").then(m => ({ default: m.CoverLetterGenerator })));
const ResumeAssistant = lazy(() => import("@/components/ResumeAssistant").then(m => ({ default: m.ResumeAssistant })));
const ATSChecker = lazy(() => import("@/components/ATSChecker").then(m => ({ default: m.ATSChecker })));

type Draft = { id?: string; title: string; target_role: string; template: ResumeTemplate; content: CareerData; presentation: Presentation; original_id: string | null };
export const Route = createFileRoute("/_authenticated/resumes")({
  staticData: { sitemap: false },
  head: () => pageMeta("Resume Studio", "Create resumes and cover letters across professions, with ATS and visual templates and international application guidance."),
  loader: async ({ context }) => { const { loadWorkspace } = await import("@/lib/workspace-loader"); await loadWorkspace(context.queryClient, context.user.id, ["resumes", "career"]); },
  pendingComponent: ResumeStudioSkeleton,
  errorComponent: ResumesError,
  component: ResumeStudio,
});
function ResumesError({ reset }: ErrorComponentProps) { const router = useRouter(); return <div role="alert">Your resumes could not load. <Button variant="outline" onClick={() => { void router.invalidate(); reset(); }}>Try again</Button></div>; }
function toDraft(r: { id: string; title: string; target_role: string; template: string; design_key: string; presentation: unknown; original_id: string | null; content: unknown }, fallback: CareerData): Draft {
  const content = careerSchema.safeParse(r.content), template = templateSchema.safeParse(r.design_key);
  return { id: r.id, title: r.title, target_role: r.target_role, template: template.success ? template.data : "classic", content: content.success ? content.data : fallback, presentation: presentationSchema.parse(r.presentation ?? {}), original_id: r.original_id };
}
function ResumeStudio() {
  const { user } = Route.useRouteContext(); const qc = useQueryClient();
  const { data: allResumes } = useSuspenseQuery(resumesQuery(user.id)); const hiddenIds = useHiddenIds(); const resumes = useMemo(() => allResumes.filter(r => !hiddenIds.has(r.id)), [allResumes, hiddenIds]); const { data: career } = useSuspenseQuery(careerQuery(user.id));
  const save = useServerFn(saveResume), remove = useServerFn(deleteResume), setDefault = useServerFn(defaultResume);
  const [draft, setDraft] = useState<Draft | null>(resumes[0] ? toDraft(resumes[0], career.content) : null);
  const [dirty, setDirty] = useState(false), [busy, setBusy] = useState(false), [saveFailed, setSaveFailed] = useState(false);
  const [exporting, setExporting] = useState<"PDF" | "DOCX" | null>(null);
  const [view, setView] = useState("content");
  const [review, setReview] = useState<{ warnings: string[]; text: string } | null>(null);
  const current = resumes.find(r => r.id === draft?.id);
  const fieldErrors = useMemo(() => { const r = draft ? resumeInputSchema.safeParse(draft) : null; return r && !r.success ? errorsById(r.error.issues, careerFieldId) : {}; }, [draft]);
  const invalid = Object.keys(fieldErrors).length > 0;
  const form = useFormErrors(fieldErrors);
  const formRef = useRef<HTMLElement>(null);
  async function refresh() { await qc.invalidateQueries({ queryKey: ["resumes", user.id] }); }
  async function persist(value = draft) {
    if (!value || busy) return;
    const result = resumeInputSchema.safeParse(value);
    if (!result.success) { setView("content"); form.check(formRef.current); toast.error("Fix the highlighted fields, then save again."); return; }
    setBusy(true);
    try { const saved = await save({ data: result.data }); setDirty(false); setSaveFailed(false); setDraft({ ...result.data, id: saved.id }); await refresh(); setReview(null); toast.success("Resume saved"); }
    catch (e) { setSaveFailed(true); failedRef.current = { value, retry: isOffline(e) }; reportError(e, "Your resume could not be saved. Please try again.", () => void persist()); }
    finally { setBusy(false); }
  }
  const draftRef = useRef(draft); draftRef.current = draft;
  const dirtyRef = useRef(dirty); dirtyRef.current = dirty;
  const failedRef = useRef<{ value: Draft; retry: boolean } | null>(null);
  // Autosave one second after typing stops. If the member keeps editing while a
  // save is in flight, the newer draft wins and stays marked unsaved. A lost
  // connection is retried; a refusal waits for the next edit or a manual save.
  useEffect(() => {
    if (!dirty || !draft || busy) return;
    const failed = failedRef.current?.value === draft ? failedRef.current : null;
    if (failed && !failed.retry) return;
    const timer = setTimeout(async () => {
      const value = draftRef.current;
      if (!value || !dirtyRef.current) return;
      const result = resumeInputSchema.safeParse(value);
      if (!result.success) { form.showAll(); return; } // the status and fields say what to fix
      setBusy(true);
      try {
        const saved = await save({ data: result.data });
        setSaveFailed(false); failedRef.current = null;
        // Keep the text exactly as typed; only a new resume gains its id.
        if (draftRef.current === value) { setDirty(false); if (!value.id) setDraft({ ...value, id: saved.id }); }
        else if (!value.id) setDraft(d => d && !d.id ? { ...d, id: saved.id } : d);
        await refresh(); setReview(null);
      } catch (e) {
        const first = !failedRef.current;
        failedRef.current = { value, retry: isOffline(e) }; setSaveFailed(true);
        if (first) reportError(e, "Your resume could not be saved. Please try again.", () => void persist());
        else console.error(e);
      }
      finally { setBusy(false); }
    }, failed ? 5000 : 1000);
    return () => clearTimeout(timer);
  }, [dirty, draft, busy]);
  const saveState: SaveState = dirty && invalid ? "invalid" : saveFailed && dirty ? "offline" : dirty || busy ? "saving" : "saved";
  const authorizeExport = useServerFn(authorizeResumeExport);
  async function exportAs(kind: "PDF" | "DOCX") {
    if (!draft || exporting) return;
    setExporting(kind);
    try {
      await authorizeExport({ data: { template: draft.template } });
      // The export libraries are large, so they download only when an export is requested.
      if (kind === "PDF") await (await import("@/lib/resume-pdf")).exportResumePdf(draft.content, draft.template, draft.title, draft.presentation);
      else await (await import("@/lib/resume-docx")).exportResumeDocx(draft.content, draft.template, draft.title, draft.presentation);
      toast.success(`${kind} downloaded`);
    } catch (e) { reportError(e, `The ${kind} could not be exported. Please try again.`, () => void exportAs(kind)); }
    finally { setExporting(null); }
  }
  async function deleteCurrent() {
    const id = draft?.id; if (!draft || !id) return;
    if (!await confirmDelete(draft.title || "Untitled resume")) return;
    const next = resumes.find(r => r.id !== id);
    setDraft(next ? toDraft(next, career.content) : null); setDirty(false); setSaveFailed(false); form.reset();
    deleteWithUndo({ id, label: "Resume", run: () => remove({ data: { id } }), after: refresh });
  }
  function leave() { return !dirty || window.confirm("Discard unsaved changes?"); }
  function create(source?: Draft) {
    if (!leave()) return;
    setDraft(source ? { title: `${source.title} copy`.slice(0, 200), target_role: source.target_role, template: source.template, content: structuredClone(source.content), presentation: structuredClone(source.presentation), original_id: source.original_id } : { title: "New resume", target_role: "", template: "classic", content: structuredClone(career.content), presentation: defaultPresentation(), original_id: null }); setDirty(true); setSaveFailed(false); form.reset(); setView("content"); setReview(null);
  }
  function update(next: Draft) { setDirty(true); setDraft(next); }
  // Typing redraws the preview 300 ms after the last keystroke; switching resume, template or settings is immediate.
  const previewKey = draft ? `${draft.id ?? "new"}|${draft.template}|${JSON.stringify(draft.presentation)}` : "";
  const previewContent = useDebouncedValue(draft?.content ?? null, 300, previewKey);
  return <div className="mx-auto max-w-7xl space-y-8"><PageHeader eyebrow="Career" title="Resume Studio"><div className="flex flex-wrap gap-2"><Button asChild variant="outline"><Link to="/applications">Apply to jobs</Link></Button><ResumeImport userId={user.id} onReview={r => { if (!leave()) return; setDraft({ title: r.title.slice(0,200), target_role: "", template: "classic", content: r.content, presentation: defaultPresentation(), original_id: r.originalId }); setReview({ warnings: r.warnings, text: r.text }); setDirty(true); setView("content"); }} /><Button onClick={() => create()} disabled={busy}><FilePlus2 className="size-4" />New resume</Button></div></PageHeader>
    {!draft ? <div className="rounded-2xl border border-dashed border-border bg-card p-10 text-center"><img {...emptyStateDocumentsImage} sizes="224px" alt="Illustration of a folder holding a resume document with a pencil" loading="lazy" decoding="async" className="mx-auto w-56 rounded-xl" /><h2 className="mt-6 font-display text-3xl">Create your first resume</h2><p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">Start from your career profile, pick a template, and export a polished PDF in minutes.</p><Button className="mt-6" onClick={() => create()}><FilePlus2 className="size-4" />Create resume</Button></div> :
    <div className="grid gap-6 2xl:grid-cols-[180px_minmax(0,1fr)_minmax(340px,0.85fr)] lg:grid-cols-[minmax(0,1fr)_minmax(300px,0.8fr)]">
      <aside className="space-y-2 lg:col-span-2 2xl:col-span-1"><p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Your resumes</p>{resumes.map(r => <Button variant={r.id === draft.id ? "secondary" : "outline"} key={r.id} onClick={() => { if (!leave()) return; setDraft(toDraft(r, career.content)); setDirty(false); setSaveFailed(false); form.reset(); }} className="h-auto w-full justify-start whitespace-normal p-3 text-left"><span className="min-w-0 flex-1 break-words"><span className="block font-medium">{r.title}</span><span className="mt-1 block text-xs text-muted-foreground">{r.target_role || "No target role"}</span></span>{r.is_default && <Star className="size-4 shrink-0 fill-primary text-primary" aria-label="Default resume" />}</Button>)}</aside>
      <section ref={formRef} onBlur={form.onBlur} className="min-w-0 space-y-6"><div className="grid gap-4 sm:grid-cols-2"><div className="space-y-2"><div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1"><Label htmlFor="resume-title">Resume title</Label><SaveStatus state={saveState} /></div><Input id="resume-title" maxLength={200} value={draft.title} onChange={e => update({ ...draft, title: e.target.value })} {...invalidProps("resume-title", form.visible)} /><FieldError id="resume-title" errors={form.visible} /></div><div className="space-y-2"><Label htmlFor="resume-role">Target role</Label><Input id="resume-role" maxLength={200} value={draft.target_role} onChange={e => update({ ...draft, target_role: e.target.value })} {...invalidProps("resume-role", form.visible)} /><FieldError id="resume-role" errors={form.visible} /></div></div>
        <div className="flex items-center justify-between border-y border-border py-3"><p className="text-sm">{templates.find(t => t.key === draft.template)?.name} <span className="text-muted-foreground">· {draft.presentation.font} · {draft.presentation.accent}</span></p><Button size="sm" variant="outline" onClick={() => setView("templates")}>Change template</Button></div>
        <div className="flex flex-wrap gap-2"><Button onClick={() => void persist()} loading={busy} loadingText="Saving…"><Save className="size-4" />Save resume</Button><Button variant="outline" onClick={() => create(draft)} disabled={busy}><Copy className="size-4" />Duplicate</Button><ActionButton variant="outline" disabled={!draft.id || current?.is_default || busy} loadingText="Updating…" success="Default resume updated" error="The default resume could not be changed. Please try again." onAction={async () => { if (!draft.id) return; await setDefault({ data: { id: draft.id } }); await refresh(); }}><Star className="size-4" />{current?.is_default ? "Default" : "Make default"}</ActionButton><Button variant="outline" disabled={!!exporting} loading={exporting === "PDF"} loadingText="Exporting PDF…" onClick={() => void exportAs("PDF")}><Download className="size-4" />Export PDF</Button><Button variant="outline" disabled={!!exporting} loading={exporting === "DOCX"} loadingText="Exporting DOCX…" onClick={() => void exportAs("DOCX")}><Download className="size-4" />Export DOCX</Button>{draft.id && <Button variant="ghost" disabled={busy} onClick={() => void deleteCurrent()}><Trash2 className="size-4" />Delete</Button>}{!draft.id && <Button variant="ghost" onClick={() => { setDraft(resumes[0] ? toDraft(resumes[0], career.content) : null); setDirty(false); }}>Cancel</Button>}</div>
        <p className="text-xs text-muted-foreground">{completeness(draft.content)}% content completeness</p><p className="text-xs text-muted-foreground">{templates.find(t => t.key === draft.template)?.ats ? "ATS Professional · Selectable text with a single-column reading order." : "Visual Professional · Automated reading order may vary; consider an ATS Professional design for online applications."} Completeness is not a selection prediction.</p>
        <Tabs value={view} onValueChange={setView}><TabsList className="flex h-auto w-full flex-wrap justify-start"><TabsTrigger value="content">Content</TabsTrigger><TabsTrigger value="templates">Templates</TabsTrigger><TabsTrigger value="customize">Customize</TabsTrigger><TabsTrigger value="assistant">AI assistant</TabsTrigger><TabsTrigger value="ats">ATS match</TabsTrigger><TabsTrigger value="letter">Cover letter</TabsTrigger></TabsList></Tabs>
        {review && <section className="space-y-3 border-l-2 border-primary bg-accent p-4"><h2 className="font-semibold">Review imported information</h2><ul className="list-disc space-y-1 pl-5 text-sm">{review.warnings.map((w,i) => <li key={i}>{w}</li>)}</ul><details><summary className="cursor-pointer text-sm font-medium">Extracted original text</summary><pre className="mt-3 max-h-60 overflow-y-auto whitespace-pre-wrap break-words text-xs">{review.text || "No readable text extracted."}</pre></details><p className="text-xs">Correct missing or uncertain information, then save as a new resume.</p></section>}
        {view === "content" && <CareerEditor value={draft.content} errors={form.visible} onChange={content => update({ ...draft, content })} />}
        <Suspense fallback={<ListSkeleton />}>
        {view === "customize" && <ResumeCustomization value={draft.presentation} onChange={presentation => update({ ...draft, presentation })} />}
        {view === "ats" && <AccessGate feature="ATS analysis"><ATSChecker key={draft.id ?? "draft"} content={draft.content} presentation={draft.presentation} /></AccessGate>}
        {view === "assistant" && <ResumeAssistant content={draft.content} targetRole={draft.target_role} targetCountry={draft.presentation.targetCountry} industry={draft.presentation.industry} onChange={content => { update({ ...draft, content }); toast.success("Suggestion added to your resume"); }} onTailoredCopy={content => { const { id: _id, ...copy } = draft; setDraft({ ...copy, title: `${draft.title} tailored`.slice(0,200), content }); setDirty(true); toast.success("Tailored copy created"); }} />}
        {view === "letter" && <AccessGate feature="Cover letters"><CoverLetterGenerator key={draft.id ?? "draft"} {...(draft.id ? { resumeId: draft.id } : {})} userId={user.id} targetRole={draft.target_role} presentation={draft.presentation} /></AccessGate>}
        {view === "templates" && <TemplateGallery selected={draft.template} content={draft.content} presentation={draft.presentation} onSelect={template => update({ ...draft, template, presentation: selectDesign(draft.presentation, template) })} />}
        </Suspense>

      </section>
      <section className="min-w-0 lg:sticky lg:top-28 lg:self-start"><div className="mb-5"><AffirmationCard /></div><p className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Live preview</p><ResumePreview content={previewContent ?? draft.content} template={draft.template} presentation={draft.presentation} /></section>
    </div>}
    {!draft && <Suspense fallback={<ListSkeleton />}><TemplateGallery content={career.content} onSelect={template => { setDraft({ title: "New resume", target_role: "", template, content: structuredClone(career.content), presentation: selectDesign(defaultPresentation(), template), original_id: null }); setDirty(true); }} /></Suspense>}
  </div>;
}