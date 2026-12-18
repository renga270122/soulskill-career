import { createFileRoute, useRouter, type ErrorComponentProps } from "@tanstack/react-router";
import { EditorSkeleton } from "@/components/Skeletons";
import { useSuspenseQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import { Save, Camera, UserRound, Trash2, Loader2 } from "lucide-react";
import { careerQuery } from "@/lib/career-queries";
import { careerSchema, completeness } from "@/lib/career-schema";
import { saveCareer, savePhoto } from "@/lib/career.functions";
import { pageMeta } from "@/lib/page-meta";
import { supabase } from "@/integrations/supabase/client";
import { CareerEditor } from "@/components/CareerEditor";
import { PageHeader } from "@/components/Dash";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { useFormErrors } from "@/components/FieldError";
import { careerFieldId, errorsById } from "@/lib/form-errors";
import { reportError } from "@/lib/feedback";
import { askConfirm } from "@/lib/confirm";

export const Route = createFileRoute("/_authenticated/profile")({
  staticData: { sitemap: false },
  head: () => pageMeta("Candidate profile", "Manage your private career details, skills, experience and professional profile."),
  loader: async ({ context }) => { const { loadWorkspace } = await import("@/lib/workspace-loader"); await loadWorkspace(context.queryClient, context.user.id, ["career"]); },
  pendingComponent: EditorSkeleton,
  errorComponent: ProfileError,
  component: ProfilePage,
});
function ProfileError({ reset }: ErrorComponentProps) { const router = useRouter(); return <div role="alert">Your profile could not load. <Button onClick={() => { void router.invalidate(); reset(); }} variant="outline">Try again</Button></div>; }
function ProfilePage() {
  const { user } = Route.useRouteContext();
  const { data } = useSuspenseQuery(careerQuery(user.id));
  const qc = useQueryClient();
  const save = useServerFn(saveCareer);
  const photo = useServerFn(savePhoto);
  const [draft, setDraft] = useState(data.content);
  const [dirty, setDirty] = useState(false);
  const [busy, setBusy] = useState(false);
  const [photoBusy, setPhotoBusy] = useState(false);
  const fieldErrors = useMemo(() => { const r = careerSchema.safeParse(draft); return r.success ? {} : errorsById(r.error.issues, careerFieldId); }, [draft]);
  const form = useFormErrors(fieldErrors);
  const formRef = useRef<HTMLDivElement>(null);
  async function submit() {
    if (busy) return;
    const result = careerSchema.safeParse(draft);
    if (!result.success) { form.check(formRef.current); toast.error("Fix the highlighted fields, then save again."); return; }
    setBusy(true);
    try { await save({ data: result.data }); setDirty(false); await qc.invalidateQueries({ queryKey: ["career", user.id] }); await qc.invalidateQueries({ queryKey: ["profile", user.id] }); toast.success("Profile saved"); }
    catch (e) { reportError(e, "Your profile could not be saved. Please try again.", () => void submit()); }
    finally { setBusy(false); }
  }
  async function removePhoto() {
    if (photoBusy || !await askConfirm({ title: "Remove your profile photo?", description: "Your photo will be removed from your profile. You can upload a new one at any time.", confirmLabel: "Remove photo" })) return;
    setPhotoBusy(true);
    try { await photo({ data: { path: null } }); await qc.invalidateQueries({ queryKey: ["career", user.id] }); toast.success("Photo removed"); }
    catch (e) { reportError(e, "Your photo could not be removed. Please try again.", () => void removePhoto()); }
    finally { setPhotoBusy(false); }
  }
  async function upload(file: File | undefined) {
    if (!file) return;
    if (!/image\/(jpeg|png|webp)/.test(file.type) || file.size > 5 * 1024 * 1024) { toast.error("Choose a JPG, PNG or WebP photo under 5 MB"); return; }
    setPhotoBusy(true);
    const ext = file.type === "image/jpeg" ? "jpg" : file.type.split("/")[1];
    const path = `${user.id}/${crypto.randomUUID()}.${ext}`;
    try {
      const result = await supabase.storage.from("candidate-assets").upload(path, file, { contentType: file.type });
      if (result.error) throw result.error;
      await photo({ data: { path } }); await qc.invalidateQueries({ queryKey: ["career", user.id] }); toast.success("Photo saved");
    } catch (e) { await supabase.storage.from("candidate-assets").remove([path]); reportError(e, "Your photo could not be saved. Please try again.", () => void upload(file)); }
    finally { setPhotoBusy(false); }
  }
  return <div className="mx-auto max-w-5xl space-y-8"><PageHeader eyebrow="Career" title="Your profile"><Button onClick={() => void submit()} loading={busy} loadingText="Saving…"><Save className="size-4" />Save profile</Button></PageHeader>
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_220px]">
      <div className="min-w-0"><div className="mb-8 flex flex-wrap items-center gap-4 border-b border-border pb-6">{data.photoUrl ? <img width={80} height={80} decoding="async" className="size-20 rounded-md object-cover" src={`${import.meta.env["VITE_SUPABASE_URL"]}${data.photoUrl}`} alt="Profile photo" /> : <div className="flex size-20 items-center justify-center rounded-md bg-accent text-primary"><UserRound className="size-9" /></div>}<div className="space-y-2"><div className="flex gap-2"><Button variant="outline" size="sm" disabled={photoBusy} aria-busy={photoBusy} asChild><label htmlFor="profile-photo">{photoBusy ? <Loader2 className="size-4 animate-spin motion-reduce:animate-none" /> : <Camera className="size-4" />}{photoBusy ? "Uploading…" : "Upload photo"}</label></Button><input id="profile-photo" type="file" className="sr-only" accept="image/png,image/jpeg,image/webp" disabled={photoBusy} onChange={e => { void upload(e.target.files?.[0]); e.target.value = ""; }} />{data.photoPath && <Button size="icon" variant="ghost" aria-label="Remove photo" title="Remove photo" loading={photoBusy} loadingText="Removing photo…" onClick={() => void removePhoto()}><Trash2 className="size-4" /></Button>}</div><p className="text-xs text-muted-foreground">JPG, PNG or WebP · Up to 5 MB</p></div></div>
      <div ref={formRef} onBlur={form.onBlur}><CareerEditor value={draft} errors={form.visible} onChange={v => { setDraft(v); setDirty(true); }} /></div><div className="mt-8 flex items-center gap-4 border-t border-border pt-6"><Button onClick={() => void submit()} loading={busy} loadingText="Saving…"><Save className="size-4" />Save profile</Button><p role="status" aria-live="polite" className="text-xs text-muted-foreground">{dirty ? "Unsaved changes" : "All changes saved"}</p></div></div>
      <aside className="space-y-3 lg:sticky lg:top-8 lg:self-start"><p className="text-sm font-semibold">Profile completeness</p><p className="font-display text-4xl text-primary">{completeness(draft)}%</p><Progress value={completeness(draft)} /><p className="text-xs text-muted-foreground">{dirty ? "Unsaved changes" : "Saved profile"}</p></aside>
    </div></div>;
}