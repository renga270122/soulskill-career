import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Sparkles, Check, X } from "lucide-react";
import { suggestResume } from "@/lib/resume-assistant.functions";
import type { Suggestion } from "@/lib/resume-suggestions";
import type { CareerData } from "@/lib/career-schema";
import { toast } from "sonner";
import { Button } from "./ui/button";
import { AiLeft, AiProgress, useAiAction, useAiLeft } from "./AiProgress";
import { FieldError, invalidProps, useFormErrors } from "./FieldError";
import { reportError } from "@/lib/feedback";
import { Textarea } from "./ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
export function ResumeAssistant({ content, onChange, targetRole = "", targetCountry = "", industry = "", onTailoredCopy }: { content: CareerData; onChange: (v: CareerData) => void; targetRole?: string; targetCountry?: string; industry?: string; onTailoredCopy?: (v: CareerData) => void }) {
  const [action, setAction] = useState<"summary" | "bullets" | "missing" | "skills" | "tailor">("summary"), [job, setJob] = useState(""), [error, setError] = useState(""), [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const run = useServerFn(suggestResume);
  const ai = useAiAction(), quota = useAiLeft(), busy = ai.busy;
  const form = useFormErrors(action === "tailor" && job.trim().length < 20 ? { "assistant-job": "Paste a job description of at least 20 characters" } : {});
  async function suggest() {
    if (!form.check()) return;
    setError("");
    const outcome = await ai.run(signal => run({ data: { content, action, job, targetRole, targetCountry, industry }, signal }));
    if (outcome.ok) {
      setSuggestions(outcome.value.suggestions);
      if (!outcome.value.suggestions.length) setError("No supported changes were found. Add more detail about your work, then try again. Your resume is unchanged.");
    }
    const left = await quota.refresh();
    if (outcome.ok) {
      toast.success(outcome.value.suggestions.length ? "Suggestions ready" : "No changes suggested", left ? { description: left } : undefined);
    } else if (!outcome.cancelled) reportError(outcome.error, "Suggestions could not load. Please try again.", () => void suggest());
  }
  return <section className="space-y-5"><h2 className="flex items-center gap-3 font-display text-3xl"><Sparkles className="size-6 text-primary" />Resume assistant</h2><Select value={action} onValueChange={v => { if (["summary", "bullets", "missing", "skills", "tailor"].includes(v)) setAction(v as typeof action); }}><SelectTrigger aria-label="AI task"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="summary">Write or improve summary</SelectItem><SelectItem value="bullets">Write stronger experience bullets</SelectItem><SelectItem value="missing">Identify missing sections</SelectItem><SelectItem value="skills">Suggest skills from experience</SelectItem><SelectItem value="tailor">Tailor to a job description</SelectItem></SelectContent></Select>{action === "tailor" && <div className="space-y-2"><Textarea id="assistant-job" aria-label="Job description" placeholder="Paste the job description" maxLength={15000} rows={6} value={job} onChange={e => setJob(e.target.value)} onBlur={form.onBlur} {...invalidProps("assistant-job", form.visible)} /><FieldError id="assistant-job" errors={form.visible} /></div>}<Button loading={busy} loadingText="Generating…" onClick={() => void suggest()}><Sparkles className="size-4" />Get suggestions</Button><AiProgress active={busy} steps={action === "tailor" ? ["Reading your resume", "Comparing with the job", "Writing suggestions"] : ["Reading your resume", "Checking your experience", "Writing suggestions"]} onCancel={ai.cancel} /><AiLeft text={quota.left} />{targetRole && <p className="text-xs text-muted-foreground">Target role: {targetRole}</p>}<p className="text-xs text-muted-foreground">AI suggestions are optional. Your resume changes only when you accept a suggestion.</p>{error && <p role="alert" className="text-sm text-destructive">{error}</p>}{suggestions.map((s, i) => <article key={i} className="space-y-3 rounded-md border border-border bg-card p-4"><p className="text-sm font-semibold">{s.field === "experience" ? `Experience ${s.index+1}` : s.field === "review" ? "Review note" : s.field === "skills" ? "Suggested skill" : "Summary"}</p><Textarea aria-label={`Suggestion ${i+1}`} rows={5} value={s.text} onChange={e => setSuggestions(v => v.map((x,j) => j === i ? { ...x, text: e.target.value } : x))} /><p className="text-sm text-muted-foreground">{s.reason}</p>{s.evidence && <p className="text-xs text-muted-foreground">Based on your resume: {s.evidence}</p>}<div className="flex gap-2">{s.field !== "review" && <>{onTailoredCopy && s.field !== "skills" && <Button size="sm" variant="outline" onClick={() => { const next = s.field === "summary" ? { ...content, summary: s.text } : { ...content, experience: content.experience.map((e,j) => j === s.index ? { ...e, description: s.text } : e) }; onTailoredCopy(next); setSuggestions(v => v.filter((_,j) => j !== i)); }}>Create tailored copy</Button>}<Button size="sm" onClick={() => { if (s.field === "summary") onChange({ ...content, summary: s.text }); if (s.field === "experience") onChange({ ...content, experience: content.experience.map((e,j) => j === s.index ? { ...e, description: s.text } : e) }); if (s.field === "skills" && !content.skills.some(k => k.name.toLowerCase() === s.text.toLowerCase())) onChange({ ...content, skills: [...content.skills, { name: s.text.slice(0,200), level: "Beginner" }] }); setSuggestions(v => v.filter((_,j) => j !== i)); }}><Check className="size-4" />Accept suggestion</Button></>}<Button size="sm" variant="ghost" onClick={() => setSuggestions(v => v.filter((_,j) => j !== i))}><X className="size-4" />Dismiss</Button></div></article>)}</section>;
}