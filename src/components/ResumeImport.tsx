import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Upload, FileText, Download, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { importResume, listOriginals, downloadOriginal, deleteOriginal } from "@/lib/resume-import.functions";
import { validateResumeFile } from "@/lib/resume-import-schema";
import type { CareerData } from "@/lib/career-schema";
import { Button } from "./ui/button";
import { ActionButton } from "./ActionButton";
import { AiLeft, AiProgress, useAiAction, useAiLeft } from "./AiProgress";
import { LinesSkeleton } from "./Skeletons";
import { reportError } from "@/lib/feedback";
import { confirmDelete } from "@/lib/confirm";
import { deleteWithUndo, useHiddenIds } from "@/lib/undo-delete";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "./ui/dialog";

export function ResumeImport({ userId, onReview }: { userId: string; onReview: (data: { content: CareerData; originalId: string; title: string; warnings: string[]; text: string }) => void }) {
  const [open, setOpen] = useState(false), [error, setError] = useState(""), [dragging, setDragging] = useState(false);
  const run = useServerFn(importResume), download = useServerFn(downloadOriginal), remove = useServerFn(deleteOriginal); const qc = useQueryClient();
  const ai = useAiAction(), quota = useAiLeft(), busy = ai.busy, hiddenIds = useHiddenIds();
  const originals = useQuery({ queryKey: ["originals", userId], queryFn: () => listOriginals(), enabled: open });
  async function upload(file?: File) {
    if (!file || busy) return; const issue = validateResumeFile(file.name, file.size); if (issue) { setError(issue); return; }
    setError("");
    const outcome = await ai.run(async signal => {
      const bytes = new Uint8Array(await file.arrayBuffer()); let raw = ""; for (let i = 0; i < bytes.length; i += 0x8000) raw += String.fromCharCode(...bytes.subarray(i, i+0x8000));
      return run({ data: { filename: file.name, base64: btoa(raw) }, signal });
    });
    await qc.invalidateQueries({ queryKey: ["originals", userId] });
    const left = await quota.refresh();
    if (outcome.ok) {
      const result = outcome.value;
      onReview({ ...result, title: file.name.replace(/\.[^.]+$/, ""), warnings: result.error ? [result.error, ...result.warnings] : result.warnings }); setOpen(false);
      toast.success("Resume imported. Review it before saving.", left ? { description: left } : undefined);
    } else if (!outcome.cancelled) setError(reportError(outcome.error, "Upload failed. Try again or enter your resume manually.", () => void upload(file)));
  }
  return <><Button variant="outline" onClick={() => setOpen(true)}><Upload className="size-4" />Upload Existing Resume</Button><Dialog open={open} onOpenChange={v => { if (!busy) setOpen(v); }}><DialogContent className="max-h-[90vh] max-w-2xl overflow-y-auto"><DialogHeader><DialogTitle>Upload an existing resume</DialogTitle></DialogHeader><div onDragOver={e => { e.preventDefault(); setDragging(true); }} onDragLeave={() => setDragging(false)} onDrop={e => { e.preventDefault(); setDragging(false); void upload(e.dataTransfer.files[0]); }} className={`space-y-4 rounded-md border-2 border-dashed p-8 text-center ${dragging ? "border-primary bg-accent" : "border-border"}`}><Upload className="mx-auto size-8 text-primary" /><p className="font-medium">{busy ? "Importing…" : "Drop your resume here"}</p><p className="text-xs text-muted-foreground">PDF or DOCX · Up to 10 MB · Text-based PDFs up to 30 pages</p><Button variant="outline" asChild disabled={busy}><label htmlFor="resume-upload">Choose file</label></Button><input id="resume-upload" aria-label="Upload resume file" type="file" className="sr-only" accept=".pdf,.docx" disabled={busy} onChange={e => { void upload(e.target.files?.[0]); e.target.value = ""; }} /><p className="text-xs text-muted-foreground">Private original · AI-assisted extraction · Review before saving</p></div><AiProgress active={busy} steps={["Uploading your document", "Reading your resume", "Filling in the editor"]} onCancel={ai.cancel} /><AiLeft text={quota.left} />{error && <p role="alert" className="text-sm text-destructive">{error}</p>}<div className="border-t border-border pt-4"><h3 className="font-medium">Original documents</h3>{originals.isPending ? <div className="mt-3"><LinesSkeleton label="Loading your original documents…" /></div> : originals.isError ? <p role="alert">Original files could not load.</p> : !originals.data?.filter(o => !hiddenIds.has(o.id)).length ? <p className="mt-3 text-sm text-muted-foreground">No original documents uploaded.</p> : <ul className="mt-3 divide-y divide-border">{originals.data.filter(o => !hiddenIds.has(o.id)).map(o => <li key={o.id} className="flex items-center gap-3 py-3"><FileText className="size-4 shrink-0 text-primary" /><span className="min-w-0 flex-1 break-words text-sm">{o.filename}<span className="block text-xs text-muted-foreground">{(o.size_bytes/1024).toFixed(0)} KB</span></span><ActionButton variant="ghost" size="icon" aria-label={`Download ${o.filename}`} title="Download original" loadingText="Downloading…" success="Original downloaded" error="The original could not be downloaded. Please try again." onAction={async () => { const result = await download({ data: { id: o.id } }); window.open(`${import.meta.env["VITE_SUPABASE_URL"]}${result.path}`, "_blank", "noopener,noreferrer"); }}><Download className="size-4" /></ActionButton><Button variant="ghost" size="icon" aria-label={`Delete original ${o.filename}`} title="Delete original" onClick={async () => { if (!await confirmDelete(o.filename, "The uploaded file will be deleted. Editable resumes remain available. You can undo this for 5 seconds.")) return; deleteWithUndo({ id: o.id, label: "Original document", run: () => remove({ data: { id: o.id } }), after: async () => { await qc.invalidateQueries({ queryKey: ["originals", userId] }); await qc.invalidateQueries({ queryKey: ["resumes", userId] }); } }); }}><Trash2 className="size-4" /></Button></li>)}</ul>}</div></DialogContent></Dialog></>;
}