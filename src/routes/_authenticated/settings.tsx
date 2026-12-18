import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { deleteMyAccount } from "@/lib/account.functions";
import { getEmailConsent, setEmailConsent } from "@/lib/email-consent.functions";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { PageHeader, Panel } from "@/components/Dash";
import { Button } from "@/components/ui/button";
import { pageMeta } from "@/lib/page-meta";
import { LinesSkeleton } from "@/components/Skeletons";
import { reportError } from "@/lib/feedback";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription,
  AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

export const Route = createFileRoute("/_authenticated/settings")({
  staticData: { sitemap: false },
  head: () => pageMeta("Privacy & account", "Manage your personal SoulSkill account and privacy."),
  component: SettingsPage,
});

function SettingsPage() {
  const { user } = Route.useRouteContext();
  const qc = useQueryClient();
  const navigate = useNavigate();
  const del = useServerFn(deleteMyAccount);
  const loadConsent = useServerFn(getEmailConsent), saveConsent = useServerFn(setEmailConsent);
  const consentKey = ["email-consent", user.id];
  const consent = useQuery({ queryKey: consentKey, queryFn: () => loadConsent() });
  const changeConsent = useMutation({
    mutationFn: (agreed: boolean) => saveConsent({ data: { agreed } }),
    onSuccess: async (result) => { await qc.invalidateQueries({ queryKey: consentKey }); toast.success(result.agreed ? "You will receive SoulSkill update emails" : "Update emails turned off"); },
    onError: (e, agreed) => { reportError(e, "Your email preference could not be saved. Please try again.", () => changeConsent.mutate(agreed)); },
  });
  const remove = useMutation({
    mutationFn: () => del(),
    onSuccess: async () => {
      qc.clear();
      await supabase.auth.signOut();
      toast.success("Your account and data were deleted");
      navigate({ to: "/", replace: true });
    },
    onError: (e) => { reportError(e, "Your account could not be deleted. Please try again.", () => remove.mutate()); },
  });

  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <PageHeader eyebrow="Account" title="Privacy & account" />
      <Panel title="Personal workspace"><p className="break-words text-sm text-muted-foreground">{user.email}</p><p className="mt-3 text-sm text-muted-foreground">Your career details, resumes and personal reflections stay in your personal workspace. You choose when to export and share your documents.</p></Panel>
      <Panel title="Email preferences">
        {consent.isPending ? <LinesSkeleton label="Loading your email preference…" count={2} /> : consent.isError ? <div role="alert" className="space-y-3 text-sm text-destructive"><p>Your email preference could not load.</p><Button variant="outline" size="sm" onClick={() => void consent.refetch()}>Try again</Button></div> : (
          <div className="flex items-start gap-3">
            <Switch id="email-updates" checked={consent.data.agreed} disabled={changeConsent.isPending} aria-busy={changeConsent.isPending} onCheckedChange={(v) => changeConsent.mutate(v)} />
            <div><Label htmlFor="email-updates">Email me about SoulSkill updates and offers</Label><p className="mt-1 text-sm text-muted-foreground">Optional. Off unless you choose it. Sign-in and account emails are sent either way.</p></div>
          </div>
        )}
      </Panel>
      <Panel title="Delete account">
        <p className="text-sm text-muted-foreground">
          Permanently deletes your account, profile and all associated data. This cannot be undone.
        </p>
        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button variant="destructive" className="mt-4" loading={remove.isPending} loadingText="Deleting account…">Delete my account</Button>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle className="break-words">Delete your SoulSkill account ({user.email})?</AlertDialogTitle>
              <AlertDialogDescription>All of your data will be permanently removed. This cannot be undone.</AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction onClick={() => remove.mutate()} disabled={remove.isPending}>
                Delete permanently
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </Panel>
    </div>
  );
}
