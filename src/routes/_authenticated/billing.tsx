import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { toast } from "sonner";
import { PageHeader, Panel } from "@/components/Dash";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { PlanCards } from "@/components/PlanCards";
import { confirmCheckout, declareEligibility, getEligibilityReviews, reviewEligibility, startCheckout, startTrial, withdrawEligibility } from "@/lib/billing.functions";
import { plansQuery, useAccess } from "@/lib/billing-queries";
import { canDeclareEligibility, ELIGIBILITY_CATEGORIES, renewalDue, rupees, type EligibilityCategory, type Plan } from "@/lib/pricing";
import { pageMeta } from "@/lib/page-meta";
import { reportError, useAction } from "@/lib/feedback";

export const Route = createFileRoute("/_authenticated/billing")({
  staticData: { sitemap: false },
  head: () => pageMeta("Plans & billing", "Your SoulSkill access, eligibility, payments and renewal options."),
  component: BillingPage,
});

const fmt = (d?: string | null) => d ? new Date(d).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : "—";
const label = { ELIGIBLE_FREE: "Career Support (approved, free)", PREMIUM_PAID: "Premium (paid)", TRIAL_FREE: "14-day trial (free)", EARLY_ACCESS: "Early access (free for everyone)", BASIC_FREE: "Basic (free)" } as const;

declare global { interface Window { Razorpay?: new (o: Record<string, unknown>) => { open: () => void; on: (e: string, cb: () => void) => void } } }
function loadRazorpay() {
  return new Promise<void>((resolve, reject) => {
    if (window.Razorpay) return resolve();
    const s = document.createElement("script");
    s.src = "https://checkout.razorpay.com/v1/checkout.js";
    s.onload = () => resolve(); s.onerror = () => reject(new Error("Checkout could not load. Check your connection."));
    document.body.appendChild(s);
  });
}

function BillingPage() {
  const { user } = Route.useRouteContext();
  const qc = useQueryClient();
  const { data: access, isLoading, error } = useAccess(user.id);
  const { data: plans = [] } = useQuery(plansQuery);
  const declare = useServerFn(declareEligibility), withdraw = useServerFn(withdrawEligibility);
  const start = useServerFn(startCheckout), confirm = useServerFn(confirmCheckout);
  const trialFn = useServerFn(startTrial);
  const reviewsFn = useServerFn(getEligibilityReviews), reviewFn = useServerFn(reviewEligibility);
  const reviews = useQuery({ queryKey: ["eligibility-reviews", user.id], queryFn: () => reviewsFn() });
  const trialAction = useAction(async () => { await trialFn(); await qc.invalidateQueries({ queryKey: ["access", user.id] }); }, { success: "Your 14-day trial is active.", error: "Your trial could not be started. Please try again." });
  const reviewAction = useAction(async (data: { userId: string; approve: boolean }) => { await reviewFn({ data }); await Promise.all([qc.invalidateQueries({ queryKey: ["eligibility-reviews"] }), qc.invalidateQueries({ queryKey: ["access"] })]); }, { success: "Request reviewed.", error: "The request could not be reviewed. Please try again." });
  const [category, setCategory] = useState<EligibilityCategory | "">("");
  const [agreed, setAgreed] = useState(false);
  const [busy, setBusy] = useState<string | null>(null);
  const refresh = () => qc.invalidateQueries({ queryKey: ["access", user.id] });

  if (isLoading) return <p role="status">Loading your plan…</p>;
  if (error || !access) return <p role="alert">Your plan details couldn't load. Please refresh.</p>;
  const elig = access.eligibility;
  const eligActive = access.category === "ELIGIBLE_FREE";
  const eligPending = elig?.declared && elig.status === "pending";
  const canDeclare = canDeclareEligibility(elig);
  const canRestore = !elig?.declared && elig?.status === "approved" && canDeclare;
  const latestExpiry = access.latestEntitlement?.expires_at ?? null;
  const renewFrom = latestExpiry && new Date(latestExpiry) > new Date() ? new Date(latestExpiry) : new Date();

  async function submitDeclaration() {
    if (!category || !agreed) return;
    setBusy("declare");
    try { await declare({ data: { category, confirmed: true } }); toast.success(eligActive || canRestore ? "Your declaration was updated. The original expiry is unchanged." : "Request submitted. Free access begins only after approval."); await refresh(); }
    catch (e) { reportError(e, "Your declaration could not be saved. Please try again.", () => void submitDeclaration()); }
    finally { setBusy(null); }
  }
  async function withdrawDeclaration() {
    if (busy) return;
    setBusy("withdraw");
    try { await withdraw(); toast.success("Declaration withdrawn"); await refresh(); }
    catch (e) { reportError(e, "Your declaration could not be withdrawn. Please try again.", () => void withdrawDeclaration()); }
    finally { setBusy(null); }
  }
  async function buy(plan: Plan) {
    setBusy(plan.id);
    try {
      await loadRazorpay();
      const order = await start({ data: { planId: plan.id } });
      const rz = new window.Razorpay!({
        key: order.keyId, order_id: order.orderId, amount: order.amount, currency: "INR",
        name: "SoulSkill", description: `Premium · ${order.planName}`, prefill: { email: order.email }, theme: { color: "#B89558" },
        handler: async (r: { razorpay_order_id: string; razorpay_payment_id: string; razorpay_signature: string }) => {
          try {
            const ent = await confirm({ data: { orderId: r.razorpay_order_id, paymentId: r.razorpay_payment_id, signature: r.razorpay_signature } });
            toast.success(`Payment confirmed. Premium is active until ${fmt(ent?.expires_at)}.`);
          } catch (e) { toast.error(e instanceof Error ? e.message : "Verification pending"); }
          await refresh(); setBusy(null);
        },
        modal: { ondismiss: () => setBusy(null) },
      });
      rz.on("payment.failed", () => { toast.error("Payment failed. You have not been charged."); setBusy(null); });
      rz.open();
    } catch (e) { reportError(e, "Checkout could not start. Please try again.", () => void buy(plan)); setBusy(null); }
  }

  return (
    <div className="mx-auto max-w-6xl space-y-8">
      <PageHeader eyebrow="Account" title="Plans & billing" />
      {access.earlyAccess && <div className="rounded-2xl border border-primary bg-card p-6">
        <h2 className="font-display text-2xl text-foreground">Early access: everything is free</h2>
        <p className="mt-2 max-w-3xl text-sm text-muted-foreground">Every SoulSkill feature is open to all members right now — all resume templates, AI tools, ATS keyword match and cover letters — while we improve SoulSkill with your feedback. No payment or card is needed, and nothing is charged. Paid plans will be introduced later; your saved work always stays.</p>
        <p className="mt-2 text-sm text-muted-foreground">To keep costs fair for everyone, AI tools include {access.aiLimit} actions per month.</p>
        <Button asChild className="mt-4"><Link to="/feedback">Share feedback</Link></Button>
      </div>}
      {access.category === "ELIGIBLE_FREE" && <p className="rounded-2xl border border-primary bg-card p-5 font-display text-lg text-foreground">Your SoulSkill Career Support access is active. Keep building your future.</p>}
      <Panel title="Your access">
        <dl className="grid gap-4 text-sm sm:grid-cols-3">
          <div><dt className="text-muted-foreground">Access category</dt><dd className="font-medium text-foreground">{access.category}</dd></div>
          <div><dt className="text-muted-foreground">Current plan</dt><dd className="font-medium text-foreground">{access.category === "PREMIUM_PAID" ? `Premium · ${access.currentEntitlement?.plan_name}` : label[access.category]}</dd></div>
          <div><dt className="text-muted-foreground">Payment status</dt><dd className="font-medium text-foreground">{access.category === "PREMIUM_PAID" ? "Paid" : access.category !== "BASIC_FREE" ? "No payment needed" : "No active payment"}</dd></div>
          <div><dt className="text-muted-foreground">Start date</dt><dd className="text-foreground">{fmt(access.category === "PREMIUM_PAID" ? access.currentEntitlement?.starts_at : access.category === "ELIGIBLE_FREE" ? elig?.reviewed_at : access.category === "TRIAL_FREE" ? access.trial?.starts_at : null)}</dd></div>
          <div><dt className="text-muted-foreground">Expiry date</dt><dd className="text-foreground">{fmt(access.category === "PREMIUM_PAID" ? latestExpiry : access.category === "ELIGIBLE_FREE" ? elig?.expires_at : access.category === "TRIAL_FREE" ? access.trial?.expires_at : null)}</dd></div>
          <div><dt className="text-muted-foreground">AI actions this month</dt><dd className="text-foreground">{access.category === "BASIC_FREE" ? "Not included" : `${access.aiUsed} of ${access.aiLimit}`}</dd></div>
        </dl>
        {access.category === "PREMIUM_PAID" && renewalDue(latestExpiry) && <p className="mt-4 text-sm text-primary">Your Premium access ends soon. Renew below — new time is added after your current expiry. Nothing renews automatically.</p>}
        {access.category === "BASIC_FREE" && latestExpiry && <p className="mt-4 text-sm text-muted-foreground">Your Premium access ended on {fmt(latestExpiry)}. All your resumes and applications are still saved.</p>}
      </Panel>

      {!access.earlyAccess && <><Panel title="14-day free trial">
        <p className="text-sm text-muted-foreground">Other users can start one 14-day trial. Approved freshers receive their separate 90-day Career Support period. No automatic charges; your saved work stays after expiry.</p>
        {access.category === "TRIAL_FREE" ? <p className="mt-3 text-sm">Your trial is active until {fmt(access.trial?.expires_at)}.</p> : access.trial ? <p className="mt-3 text-sm">Your one-time trial ends on {fmt(access.trial.expires_at)} and cannot be restarted.</p> : access.trialAvailable ? <Button className="mt-4" loading={trialAction.pending} loadingText="Starting trial…" onClick={() => void trialAction.run()}>Start my 14-day trial</Button> : <p className="mt-3 text-sm">A new trial is not available for this account.</p>}
      </Panel>

      <Panel title="Career Support eligibility">
        {eligActive && elig ? (
          <div className="space-y-3 text-sm">
            <p>You declared: <strong>{ELIGIBILITY_CATEGORIES.find(c => c.id === elig.category)?.label}</strong> on {fmt(elig.declared_at)}. Free access runs until {fmt(elig.expires_at)}.</p>
            <p className="text-muted-foreground">Made a mistake? Correct your category below or withdraw your declaration. This does not restart your one-time free period.</p>
          </div>
        ) : eligPending ? <p role="status" className="text-sm">Your Career Support request is awaiting owner approval. Submitting a declaration does not activate free access.</p> : canRestore ? <p className="text-sm">Your declaration was withdrawn. Restore it below to use the remainder of your approved period, ending {fmt(elig?.expires_at)}. The expiry will not change.</p> : elig?.free_used ? <p className="text-sm">Your one-time Career Support period has been used. Choose Premium to continue full access.</p> : <p className="text-sm text-muted-foreground">Fresh graduates and first-time job seekers can request 3 months (90 days) free, once per account. No documents required. Access starts only after owner approval.{elig?.status === "declined" && " Your previous request was declined."}</p>}
        <p className="mt-4 rounded-xl border border-border bg-muted p-4 text-sm font-medium text-foreground">Experienced professionals must not claim fresher access. Work experience stated in your resume can identify an inaccurate declaration during review. Every Career Support request requires approval; this is not an automatic resume check.</p>
        {elig?.declared && <Button className="mt-4" variant="outline" size="sm" loading={busy === "withdraw"} loadingText="Withdrawing…" onClick={() => void withdrawDeclaration()}>Withdraw declaration</Button>}
        {canDeclare && <div className="mt-5 space-y-4">
          <RadioGroup value={category} onValueChange={v => setCategory(v as EligibilityCategory)} className="grid gap-2 sm:grid-cols-2">
            {ELIGIBILITY_CATEGORIES.map(c => <Label key={c.id} htmlFor={c.id} className="flex cursor-pointer items-center gap-2 rounded-xl border border-border p-3"><RadioGroupItem id={c.id} value={c.id} />{c.label}</Label>)}
          </RadioGroup>
          <Label className="flex items-start gap-2 text-sm font-normal"><Checkbox checked={agreed} onCheckedChange={v => setAgreed(v === true)} className="mt-0.5" />I confirm I am a fresh graduate or first-time job seeker, not an experienced professional, and my resume reflects my experience accurately.</Label>
          <Button disabled={!category || !agreed || !!busy} loading={busy === "declare"} loadingText="Saving declaration…" onClick={() => void submitDeclaration()}>{eligActive ? "Update my category" : canRestore ? "Restore my declaration" : "Request free Career Support"}</Button>
        </div>}
      </Panel></>}

      {reviews.data?.isAdmin && <Panel title="Career Support approvals">
        <p className="mb-4 text-sm text-muted-foreground">Check each declaration before approving 90 days of free access. Approving a request does not automatically validate resume experience.</p>
        {reviews.data.requests.length === 0 ? <p className="text-sm">No requests to review.</p> : <div className="space-y-4">{reviews.data.requests.map(request => <div key={request.request_user_id} className="rounded-xl border border-border p-4 text-sm">
          <p className="font-medium">{request.full_name || "Member"} · {request.email}</p>
          <p className="mt-1">{ELIGIBILITY_CATEGORIES.find(c => c.id === request.category)?.label ?? "Historical category"} · {request.status} · requested {fmt(request.declared_at)}</p>
          {request.status === "pending" && <div className="mt-3 flex flex-wrap gap-2"><Button size="sm" loading={reviewAction.pending} loadingText="Saving review…" onClick={() => void reviewAction.run({ userId: request.request_user_id, approve: true })}>Approve 90 days</Button><Button size="sm" variant="outline" disabled={reviewAction.pending} onClick={() => void reviewAction.run({ userId: request.request_user_id, approve: false })}>Decline request</Button></div>}
        </div>)}</div>}
      </Panel>}

      {!access.earlyAccess && <section className="space-y-4">
        <h2 className="font-display text-2xl text-foreground">{access.category === "PREMIUM_PAID" ? "Renewal options" : "Premium plans"}</h2>
        <p className="text-sm text-muted-foreground">The same prices apply to everyone. Payments are not set up yet. Once available, each purchase will be one-time, with no recurring charges or automatic deductions.{access.category === "ELIGIBLE_FREE" && " You already have full access free — Premium is optional."}</p>
        <PlanCards plans={plans} startFrom={renewFrom} action={() => <Button className="w-full" disabled>Payments not set up yet</Button>} />
      </section>}

      <Panel title="Payment history">
        {access.payments.length === 0 ? <p className="text-sm text-muted-foreground">No payments yet.</p> : (
          <div className="overflow-x-auto"><table className="w-full text-left text-sm"><thead className="text-muted-foreground"><tr><th className="py-2 pr-4">Date</th><th className="pr-4">Plan</th><th className="pr-4">Amount</th><th className="pr-4">Status</th><th>Payment ID</th></tr></thead>
            <tbody>{access.payments.map(p => <tr key={p.id} className="border-t border-border"><td className="py-2 pr-4">{fmt(p.paid_at ?? p.created_at)}</td><td className="pr-4">{p.plan_name}</td><td className="pr-4">{rupees(p.amount_paise)}</td><td className="pr-4">{p.status === "paid" ? "Paid" : p.status === "failed" ? "Failed" : "Not completed"}</td><td className="font-mono text-xs">{p.razorpay_payment_id ?? "—"}</td></tr>)}</tbody></table></div>
        )}
      </Panel>
    </div>
  );
}
