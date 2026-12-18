import { useState } from "react";
import { ScanText, RefreshCw, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import type { CareerData } from "@/lib/career-schema";
import type { Presentation } from "@/lib/resume-design";
import { useServerFn } from "@tanstack/react-start";
import type { analyzeKeywordMatch } from "@/lib/ats-match";
import { extractAtsKeywords, runAtsMatch } from "@/lib/access.functions";
import { toast } from "sonner";
import { AiProgress, useAiAction } from "./AiProgress";
import { FieldError, invalidProps, useFormErrors } from "./FieldError";
import { reportError } from "@/lib/feedback";

export function ATSChecker({ content, presentation }: { content: CareerData; presentation?: Presentation }) {
  const [jd, setJD] = useState("");
  const [keywords, setKeywords] = useState("");
  const [task, setTask] = useState<"extract" | "check" | null>(null);
  const work = useAiAction("Stopped."), busy = work.busy;
  const extractKeywords = useServerFn(extractAtsKeywords), runMatch = useServerFn(runAtsMatch);
  const [snapshot, setSnapshot] = useState<{ result: ReturnType<typeof analyzeKeywordMatch>; source: string } | null>(null);
  const source = JSON.stringify({ content, presentation, jd, keywords });
  const result = snapshot?.source === source ? snapshot.result : null;
  const jdError = jd.trim().length < 20 ? { "ats-jd": "Paste a job description of at least 20 characters." } : {};
  const form = useFormErrors({ ...jdError, ...(task !== "extract" && !keywords.trim() ? { "ats-keywords": "Extract or enter the job’s keywords before checking." } : {}) });
  async function extract() {
    setSnapshot(null);
    if (jdError["ats-jd"]) { form.check(); return; }
    setTask("extract");
    const outcome = await work.run(signal => extractKeywords({ data: { jd }, signal }));
    setTask(null);
    if (outcome.ok) { setKeywords(outcome.value.keywords.join(", ")); toast.success("Keywords extracted"); }
    else if (!outcome.cancelled) reportError(outcome.error, "Keywords could not be extracted. Please try again.", () => void extract());
  }
  async function check(e?: React.FormEvent) {
    e?.preventDefault();
    if (!form.check()) return;
    setTask("check");
    const outcome = await work.run(signal => runMatch({ data: { jd, keywords, content, presentation }, signal }));
    setTask(null);
    if (outcome.ok) { setSnapshot({ result: outcome.value, source }); toast.success("Match score ready"); }
    else if (!outcome.cancelled) reportError(outcome.error, "The match could not be checked. Please try again.", () => void check());
  }
  return <section className="min-w-0 space-y-6">
    <div><h2 className="font-display text-2xl">Match your resume to the role</h2><p className="mt-2 text-sm text-muted-foreground">Keyword coverage estimate, not an actual ATS screening result or job-outcome prediction. English keyword extraction; no AI is used and your resume is not changed.</p></div>
    <form onSubmit={check} noValidate className="space-y-4">
      <div className="space-y-2"><Label htmlFor="ats-jd">Job description</Label><Textarea id="ats-jd" rows={7} maxLength={20000} value={jd} onChange={e => { setJD(e.target.value); setKeywords(""); setSnapshot(null); }} onBlur={form.onBlur} placeholder="Paste the responsibilities, required skills and qualifications…" {...invalidProps("ats-jd", form.visible)} /><FieldError id="ats-jd" errors={form.visible} /></div>
      <Button type="button" variant="outline" disabled={busy} loading={task === "extract"} loadingText="Extracting…" onClick={() => void extract()}><RefreshCw />Extract JD keywords</Button>
      <div className="space-y-2"><Label htmlFor="ats-keywords">Keywords to check</Label><Textarea id="ats-keywords" rows={4} maxLength={6000} value={keywords} onChange={e => setKeywords(e.target.value)} onBlur={form.onBlur} placeholder="SQL, project management, communication…" {...invalidProps("ats-keywords", form.visible)} /><FieldError id="ats-keywords" errors={form.visible} /><p className="text-xs text-muted-foreground">Review the extracted terms. Remove irrelevant words or add exact phrases from the JD, separated by commas. Up to 100 unique terms.</p></div>
      <Button variant="ink" disabled={busy} loading={task === "check"} loadingText="Checking…"><ScanText />Check match score</Button>
      <AiProgress active={task === "check"} steps={["Reading your resume", "Comparing with the job", "Working out your match"]} onCancel={work.cancel} />
    </form>
    {snapshot && !result && <p role="status" className="text-sm text-muted-foreground">Inputs changed. Check again for an updated score.</p>}
    {result && <div className="space-y-6" aria-live="polite">
      <section className="border-y border-border py-6"><p className="text-sm text-muted-foreground">JD keyword match score</p><p className="mt-2 font-display text-5xl" data-testid="ats-score">{result.score}%</p><p className="mt-3 text-sm">{result.matched.length} of {result.total} keywords matched</p><p className="mt-2 text-xs text-muted-foreground">Matched unique terms ÷ selected unique terms × 100, rounded. Equal weight, case-insensitive whole-token or exact-phrase matching. Repeating a word does not raise the score. Hidden resume sections and contact details are excluded. No synonym, seniority, formatting or automated screening assessment.</p></section>
      <section><h3 className="font-display text-2xl">Matched keywords</h3>{!result.matched.length ? <p className="mt-3 text-sm text-muted-foreground">No selected keywords found.</p> : <ul className="mt-3 divide-y divide-border">{result.matched.map(r => <li key={r.keyword} className="flex min-w-0 items-start gap-3 py-3"><CheckCircle2 className="mt-1 size-4 shrink-0 text-primary" /><div className="min-w-0"><p className="break-words font-medium">{r.keyword}</p><p className="break-words text-xs text-muted-foreground">{r.count} occurrence{r.count === 1 ? "" : "s"} · {r.sections.join(", ")}</p></div></li>)}</ul>}</section>
      <section><h3 className="font-display text-2xl">Missing keywords</h3><p className="mt-2 text-sm text-muted-foreground">Add a term only if it honestly reflects your experience. A missing keyword may be a wording gap, not a missing skill.</p><div className="mt-3 flex flex-wrap gap-2">{result.missing.map(r => <span key={r.keyword} className="max-w-full break-words rounded-md border border-border bg-secondary px-3 py-2 text-sm">{r.keyword}</span>)}{!result.missing.length && <p className="text-sm">All selected keywords appear in your resume.</p>}</div></section>
    </div>}
  </section>;
}