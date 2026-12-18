import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { generateCoverLetter, listCoverLetters, saveCoverLetter, deleteCoverLetter } from "@/lib/cover-letter.functions";
import { letterInput, letterSave } from "@/lib/cover-letter-schema";
import type { Presentation } from "@/lib/resume-design";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Textarea } from "./ui/textarea";
import { ActionButton } from "./ActionButton";
import { AiLeft, AiProgress, useAiAction, useAiLeft } from "./AiProgress";
import { FieldError, invalidProps, useFormErrors } from "./FieldError";
import { LinesSkeleton } from "./Skeletons";
import { errorsById } from "@/lib/form-errors";
import { reportError } from "@/lib/feedback";
import { confirmDelete } from "@/lib/confirm";
import { deleteWithUndo, useHiddenIds } from "@/lib/undo-delete";

const required: Record<string, string> = { role: "Enter the role you are applying for", company: "Enter the company name", job: "Paste a job description of at least 20 characters", title: "Give this letter a title" };
const letterField = (path: readonly (string | number)[]) => typeof path[0] === "string" && path[0] !== "resumeId" ? `letter-${path[0]}` : null;
export function CoverLetterGenerator({ resumeId, userId, targetRole, presentation }: { resumeId?: string; userId: string; targetRole: string; presentation: Presentation }) {
  const [role, setRole] = useState(targetRole), [company, setCompany] = useState(""), [job, setJob] = useState(""), [body, setBody] = useState(""), [id, setId] = useState<string | undefined>(), [title, setTitle] = useState("Cover letter");
  const [match, setMatch] = useState<Awaited<ReturnType<typeof generateCoverLetter>>["match"] | null>(null);
  const generateLetter = useServerFn(generateCoverLetter), save = useServerFn(saveCoverLetter), list = useServerFn(listCoverLetters), remove = useServerFn(deleteCoverLetter), qc = useQueryClient();
  const key = ["cover-letters", userId, resumeId];
  const letters = useQuery({ queryKey: key, enabled: !!resumeId, queryFn: () => list({ data: { resumeId: resumeId! } }) });
  const ai = useAiAction(), quota = useAiLeft(), hiddenIds = useHiddenIds();
  const [saving, setSaving] = useState(false), [exporting, setExporting] = useState(false);
  const busy = ai.busy || saving;
  const input = letterInput.safeParse({ resumeId, role, company, job, country: presentation.targetCountry, industry: presentation.industry });
  const draft = letterSave.safeParse({ ...(id ? { id } : {}), resumeId, title, company, role, job, body });
  const named = (issues: { path: (string | number)[]; message: string }[]) => errorsById(issues.map(i => ({ path: i.path, message: (i.path[0] === "body" ? "" : required[String(i.path[0])]) || i.message })), letterField);
  const inputForm = useFormErrors(input.success ? {} : named(input.error.issues));
  const saveForm = useFormErrors(draft.success ? {} : Object.fromEntries(Object.entries(named(draft.error.issues)).filter(([field]) => field === "letter-title" || field === "letter-body")));
  const errors = { ...inputForm.visible, ...saveForm.visible };
  async function generate() {
    if (!input.success) { inputForm.check(); return; }
    const outcome = await ai.run(signal => generateLetter({ data: input.data, signal }));
    const left = await quota.refresh();
    if (outcome.ok) { setBody(outcome.value.body); setMatch(outcome.value.match); setId(undefined); saveForm.reset(); toast.success("Cover letter ready to review", left ? { description: left } : undefined); }
    else if (!outcome.cancelled) reportError(outcome.error, "The cover letter could not be written. Please try again.", () => void generate());
  }
  async function saveLetter() {
    if (saving) return;
    if (!draft.success) { saveForm.check(); return; }
    setSaving(true);
    try { const result = await save({ data: draft.data }); setId(result.id); await qc.invalidateQueries({ queryKey: key }); toast.success("Cover letter saved"); }
    catch (e) { reportError(e, "Your cover letter could not be saved. Please try again.", () => void saveLetter()); }
    finally { setSaving(false); }
  }
  async function deleteLetter(letter: { id: string; title: string }) {
    if (!await confirmDelete(letter.title || "Cover letter")) return;
    if (letter.id === id) { setId(undefined); setBody(""); }
    deleteWithUndo({ id: letter.id, label: "Cover letter", run: () => remove({ data: { id: letter.id } }), after: () => qc.invalidateQueries({ queryKey: key }) });
  }
  async function downloadWord() {
    if (exporting) return;
    setExporting(true);
    try {
      const { Document, Packer, Paragraph, TextRun } = await import("docx");
      const doc = new Document({ sections: [{ children: body.split("\n\n").map(text => new Paragraph({ spacing: { after: 200 }, children: [new TextRun({ text, font: "Arial", size: 22 })] })) }] });
      const blob = await Packer.toBlob(doc), url = URL.createObjectURL(blob), a = document.createElement("a");
      a.href = url; a.download = `${title.replace(/[^\w-]+/g, "-") || "cover-letter"}.docx`; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 30000);
      toast.success("Word document downloaded");
    } catch (e) { reportError(e, "The Word document could not be downloaded. Please try again.", () => void downloadWord()); }
    finally { setExporting(false); }
  }
  if (!resumeId) return <p className="rounded-xl border border-border bg-card p-5 text-sm">Save this resume first to generate and keep its cover letters.</p>;
  return <section className="space-y-5"><h2 className="font-display text-3xl">Cover letter studio</h2><p className="text-sm text-muted-foreground">For any profession. AI selects relevant evidence from your saved resume and assembles an editable letter. Review every claim before saving; the original resume is never changed.</p><p className="text-xs text-muted-foreground">Application context: {presentation.industry || "Any industry"} · {presentation.targetCountry || "International"}. Change this under Customize. Specialist and local requirements still need your review.</p>
    <div className="grid gap-4 sm:grid-cols-2" onBlur={inputForm.onBlur}><div className="space-y-2 text-sm"><label htmlFor="letter-role">Target role</label><Input id="letter-role" value={role} maxLength={200} onChange={e => { setRole(e.target.value); setMatch(null); }} {...invalidProps("letter-role", errors)} /><FieldError id="letter-role" errors={errors} /></div><div className="space-y-2 text-sm"><label htmlFor="letter-company">Company</label><Input id="letter-company" value={company} maxLength={200} onChange={e => setCompany(e.target.value)} {...invalidProps("letter-company", errors)} /><FieldError id="letter-company" errors={errors} /></div></div><div className="space-y-2 text-sm" onBlur={inputForm.onBlur}><label htmlFor="letter-job">Cover letter job description</label><Textarea id="letter-job" rows={6} maxLength={15000} value={job} onChange={e => { setJob(e.target.value); setMatch(null); }} {...invalidProps("letter-job", errors)} /><FieldError id="letter-job" errors={errors} /></div>
    <Button disabled={busy} loading={ai.busy} loadingText="Generating…" onClick={() => void generate()}>Generate cover letter</Button>
    <AiProgress active={ai.busy} steps={["Reading your resume", "Comparing with the job", "Writing your letter"]} onCancel={ai.cancel} /><AiLeft text={quota.left} />
    {match && <div className="rounded-xl border border-border bg-secondary p-4"><h3 className="text-sm font-semibold">Saved resume / job keyword coverage: {match.score ?? 0}%</h3><p className="mt-2 text-xs text-muted-foreground">An estimate, not an employer ATS score or a cover-letter score. Missing keywords are not added as qualifications.</p><p className="mt-2 text-xs">Matched: {match.matched.map(t => t.keyword).join(", ") || "None"}</p><p className="mt-2 text-xs">Missing: {match.missing.map(t => t.keyword).join(", ") || "None"}</p></div>}
    {body && <div className="space-y-4" onBlur={saveForm.onBlur}><div className="space-y-2 text-sm"><label htmlFor="letter-title">Letter title</label><Input id="letter-title" value={title} maxLength={200} onChange={e => setTitle(e.target.value)} {...invalidProps("letter-title", errors)} /><FieldError id="letter-title" errors={errors} /></div><div className="space-y-2 text-sm"><label htmlFor="letter-body">Review and edit cover letter</label><Textarea id="letter-body" rows={18} maxLength={8000} value={body} onChange={e => setBody(e.target.value)} {...invalidProps("letter-body", errors)} /><FieldError id="letter-body" errors={errors} /></div><div className="flex flex-wrap gap-2"><Button disabled={busy} loading={saving} loadingText="Saving…" onClick={() => void saveLetter()}>Save cover letter</Button><ActionButton variant="outline" loadingText="Copying…" success="Letter copied" error="Copy failed. Select the letter text and copy it manually." onAction={() => navigator.clipboard.writeText(body)}>Copy letter</ActionButton><Button variant="outline" loading={exporting} loadingText="Exporting Word…" onClick={() => void downloadWord()}>Download letter as Word</Button></div></div>}
    <div className="space-y-3"><h3 className="font-semibold">Saved cover letters</h3>{letters.isPending ? <LinesSkeleton label="Loading saved letters…" /> : letters.isError ? <p role="alert">Saved letters could not load.</p> : !letters.data?.filter(l => !hiddenIds.has(l.id)).length ? <p className="text-sm text-muted-foreground">No saved letters for this resume yet.</p> : letters.data.filter(l => !hiddenIds.has(l.id)).map(letter => <div key={letter.id} className="flex flex-wrap items-center gap-2 rounded-xl border border-border p-3"><Button variant="ghost" className="min-w-0 flex-1 justify-start whitespace-normal text-left" onClick={() => { setId(letter.id); setTitle(letter.title); setCompany(letter.company); setRole(letter.role); setJob(letter.job_description); setBody(letter.body); setMatch(null); }}>{letter.title}</Button><Button variant="outline" disabled={busy} aria-label={`Delete ${letter.title}`} onClick={() => void deleteLetter(letter)}>Delete</Button></div>)}</div>
  </section>;
}
