import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { generateCoverLetter, listCoverLetters, saveCoverLetter, deleteCoverLetter } from "@/lib/cover-letter.functions";
import { letterInput, letterSave } from "@/lib/cover-letter-schema";
import type { Presentation } from "@/lib/resume-design";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Textarea } from "./ui/textarea";
export function CoverLetterGenerator({ resumeId, userId, targetRole, presentation }: { resumeId?: string; userId: string; targetRole: string; presentation: Presentation }) {
  const [role, setRole] = useState(targetRole), [company, setCompany] = useState(""), [job, setJob] = useState(""), [body, setBody] = useState(""), [id, setId] = useState<string | undefined>(), [title, setTitle] = useState("Cover letter"), [error, setError] = useState("");
  const [match, setMatch] = useState<Awaited<ReturnType<typeof generateCoverLetter>>["match"] | null>(null);
  const generate = useServerFn(generateCoverLetter), save = useServerFn(saveCoverLetter), list = useServerFn(listCoverLetters), remove = useServerFn(deleteCoverLetter), qc = useQueryClient();
  const key = ["cover-letters", userId, resumeId];
  const letters = useQuery({ queryKey: key, enabled: !!resumeId, queryFn: () => list({ data: { resumeId: resumeId! } }) });
  const generation = useMutation({ mutationFn: generate, onSuccess: result => { setBody(result.body); setMatch(result.match); setId(undefined); setError(""); }, onError: e => setError(e.message) });
  const saving = useMutation({ mutationFn: save, onSuccess: result => { setId(result.id); void qc.invalidateQueries({ queryKey: key }); toast.success("Cover letter saved"); }, onError: e => setError(e.message) });
  const deletion = useMutation({ mutationFn: remove, onSuccess: (_result, vars) => { void qc.invalidateQueries({ queryKey: key }); if (vars.data.id === id) { setId(undefined); setBody(""); } }, onError: e => setError(e.message) });
  const busy = generation.isPending || saving.isPending || deletion.isPending;
  async function downloadWord() {
    try {
      const { Document, Packer, Paragraph, TextRun } = await import("docx");
      const doc = new Document({ sections: [{ children: body.split("\n\n").map(text => new Paragraph({ spacing: { after: 200 }, children: [new TextRun({ text, font: "Arial", size: 22 })] })) }] });
      const blob = await Packer.toBlob(doc), url = URL.createObjectURL(blob), a = document.createElement("a");
      a.href = url; a.download = `${title.replace(/[^\w-]+/g, "-") || "cover-letter"}.docx`; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 30000);
    } catch { setError("Word download could not complete."); }
  }
  if (!resumeId) return <p className="rounded-xl border border-border bg-card p-5 text-sm">Save this resume first to generate and keep its cover letters.</p>;
  return <section className="space-y-5"><h2 className="font-display text-3xl">Cover letter studio</h2><p className="text-sm text-muted-foreground">For any profession. AI selects relevant evidence from your saved resume and assembles an editable letter. Review every claim before saving; the original resume is never changed.</p><p className="text-xs text-muted-foreground">Application context: {presentation.industry || "Any industry"} · {presentation.targetCountry || "International"}. Change this under Customize. Specialist and local requirements still need your review.</p>
    <div className="grid gap-4 sm:grid-cols-2"><label className="space-y-2 text-sm">Target role<Input value={role} maxLength={200} onChange={e => { setRole(e.target.value); setMatch(null); }} /></label><label className="space-y-2 text-sm">Company<Input value={company} maxLength={200} onChange={e => setCompany(e.target.value)} /></label></div><label className="block space-y-2 text-sm">Cover letter job description<Textarea rows={6} maxLength={15000} value={job} onChange={e => { setJob(e.target.value); setMatch(null); }} /></label>
    <Button disabled={busy} onClick={() => { const parsed = letterInput.safeParse({ resumeId, role, company, job, country: presentation.targetCountry, industry: presentation.industry }); if (!parsed.success) { setError(parsed.error.issues.map(i => i.message).join(" ")); return; } setError(""); generation.mutate({ data: parsed.data }); }}>{generation.isPending ? "Selecting relevant evidence…" : "Generate cover letter"}</Button>
    {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
    {match && <div className="rounded-xl border border-border bg-secondary p-4"><h3 className="text-sm font-semibold">Saved resume / job keyword coverage: {match.score ?? 0}%</h3><p className="mt-2 text-xs text-muted-foreground">An estimate, not an employer ATS score or a cover-letter score. Missing keywords are not added as qualifications.</p><p className="mt-2 text-xs">Matched: {match.matched.map(t => t.keyword).join(", ") || "None"}</p><p className="mt-2 text-xs">Missing: {match.missing.map(t => t.keyword).join(", ") || "None"}</p></div>}
    {body && <div className="space-y-4"><label className="block space-y-2 text-sm">Letter title<Input value={title} maxLength={200} onChange={e => setTitle(e.target.value)} /></label><label className="block space-y-2 text-sm">Review and edit cover letter<Textarea rows={18} maxLength={8000} value={body} onChange={e => setBody(e.target.value)} /></label><div className="flex flex-wrap gap-2"><Button disabled={busy} onClick={() => { const parsed = letterSave.safeParse({ ...(id ? { id } : {}), resumeId, title, company, role, job, body }); if (!parsed.success) { setError(parsed.error.issues.map(i => i.message).join(" ")); return; } saving.mutate({ data: parsed.data }); }}>{saving.isPending ? "Saving letter…" : "Save cover letter"}</Button><Button variant="outline" onClick={() => void navigator.clipboard.writeText(body).then(() => toast.success("Letter copied")).catch(() => setError("Copy failed. Select the letter text and copy it manually."))}>Copy letter</Button><Button variant="outline" onClick={() => void downloadWord()}>Download letter as Word</Button></div></div>}
    <div className="space-y-3"><h3 className="font-semibold">Saved cover letters</h3>{letters.isPending ? <p role="status">Loading saved letters…</p> : letters.isError ? <p role="alert">Saved letters could not load.</p> : !letters.data?.length ? <p className="text-sm text-muted-foreground">No saved letters for this resume yet.</p> : letters.data.map(letter => <div key={letter.id} className="flex flex-wrap items-center gap-2 rounded-xl border border-border p-3"><Button variant="ghost" className="min-w-0 flex-1 justify-start whitespace-normal text-left" onClick={() => { setId(letter.id); setTitle(letter.title); setCompany(letter.company); setRole(letter.role); setJob(letter.job_description); setBody(letter.body); setMatch(null); }}>{letter.title}</Button><Button variant="outline" disabled={busy} aria-label={`Delete ${letter.title}`} onClick={() => { if (window.confirm("Delete this cover letter?")) deletion.mutate({ data: { id: letter.id } }); }}>Delete</Button></div>)}</div>
  </section>;
}
