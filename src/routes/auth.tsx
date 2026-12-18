import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable/index";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Brand } from "@/components/Brand";
import { PublicFooter } from "@/components/PublicPages";
import { createSignInHandoff } from "@/lib/sign-in-flow";
import { careerSignupMetadata } from "@/lib/auth";
import { risingStepsImage } from "@/lib/images";
import { affirmationAt, affirmationIndex } from "@/lib/affirmations";
import { FieldError, invalidProps, useFormErrors } from "@/components/FieldError";
import { reportError } from "@/lib/feedback";

type Search = { mode?: "signin" | "signup" | undefined };

export const Route = createFileRoute("/auth")({
  staticData: { sitemap: false },
  validateSearch: (s: Record<string, unknown>): Search => ({
    mode: s["mode"] === "signup" ? "signup" : undefined,
  }),
  head: () => ({
    meta: [
      { title: "Sign in — SoulSkill" },
      { name: "description", content: "Sign in or create your SoulSkill account." },
      { property: "og:title", content: "Sign in — SoulSkill" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { property: "og:description", content: "Access your SoulSkill workspace." },
    ],
  }),
  component: AuthPage,
});

function GoogleLogo() {
  return (
    <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24"><path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"/><path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.930-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"/><path fill="#FBBC05" d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.060 0 12s.47 3.76 1.29 5.38l3.98-3.09z"/><path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.310 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"/></svg>
  );
}

function AuthPage() {
  const search = Route.useSearch();
  const navigate = useNavigate();
  const [mode, setMode] = useState<"signin" | "signup">(search.mode ?? "signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [emailUpdates, setEmailUpdates] = useState(false);
  const [fullName, setFullName] = useState("");
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const [googleBusy, setGoogleBusy] = useState(false);
  const googleInFlight = useRef(false);

  useEffect(() => {
    const handoff = createSignInHandoff(() => { void navigate({ to: "/app", replace: true }); });
    void supabase.auth.getSession().then(({ data, error }) => {
      if (error) toast.error("Sign-in couldn’t finish. Please try again.");
      handoff.accept(Boolean(data.session));
    }).catch(() => toast.error("Sign-in couldn’t finish. Please try again."));
    const { data } = supabase.auth.onAuthStateChange((_e, s) => {
      handoff.accept(Boolean(s));
    });
    return () => { handoff.cancel(); data.subscription.unsubscribe(); };
  }, [navigate]);

  const form = useFormErrors({
    ...(mode === "signup" && !fullName.trim() ? { name: "Enter your full name" } : {}),
    ...(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) ? { email: "Enter a valid email address" } : {}),
    ...(password.length < 8 ? { password: "Use at least 8 characters" } : {}),
  });

  async function submit(e?: React.FormEvent) {
    e?.preventDefault();
    if (busy || !form.check()) return;
    setBusy(true);
    try {
      if (mode === "signup") {
        const { error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            emailRedirectTo: window.location.origin + "/app",
            data: careerSignupMetadata(fullName, emailUpdates),
          },
        });
        if (error) throw error;
        setSent(true);
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        toast.success("Signed in");
      }
    } catch (err) {
      reportError(err, mode === "signup" ? "Your account could not be created. Please try again." : "You could not be signed in. Check your email and password.", () => void submit());
    } finally {
      setBusy(false);
    }
  }

  async function signInWithGoogle() {
    if (googleInFlight.current || busy) return;
    googleInFlight.current = true;
    setGoogleBusy(true);
    try {
      const r = await lovable.auth.signInWithOAuth("google", { redirect_uri: window.location.origin + "/auth" });
      if (r.redirected) return;
      if (r.error) reportError(r.error, "Google sign-in couldn’t finish. Please try again.", () => void signInWithGoogle());
    } catch (error) { reportError(error, "Google sign-in couldn’t finish. Please try again.", () => void signInWithGoogle()); }
    finally { googleInFlight.current = false; setGoogleBusy(false); }
  }

  return (
    <div className="grid min-h-screen bg-background md:grid-cols-2">
      <aside className="relative isolate hidden flex-col justify-between overflow-hidden p-12 text-foreground md:flex">
        <img {...risingStepsImage} sizes="(min-width: 1024px) 50vw, 100vw" alt="" fetchPriority="high" decoding="async" className="absolute inset-0 -z-20 size-full object-cover" />
        <div className="absolute inset-0 -z-10 bg-linear-to-b from-background/80 via-background/30 to-background/90" />
        <Brand />
        <blockquote className="font-display text-4xl leading-tight">
          Believe in Your Potential.<br /><em>Build Your Future.</em><p className="mt-6 font-sans text-sm text-muted-foreground">Manifest. Believe. Achieve.</p>
        </blockquote>
        <div><p className="font-display text-xl text-foreground">“{affirmationAt(affirmationIndex())}”</p><p className="mt-3 text-sm text-muted-foreground">Your career work stays in your personal workspace.</p></div>
      </aside>
      <main className="flex flex-col px-6 py-8">
        <div className="md:hidden"><Brand /></div>
        <div className="m-auto w-full max-w-sm py-10">
          {sent ? (
            <div>
              <h1 className="font-display text-4xl text-foreground">Check your inbox</h1>
              <p className="mt-4 text-muted-foreground">
                We sent a confirmation link to <strong className="text-foreground">{email}</strong>. Open it to
                finish creating your account.
              </p>
            </div>
          ) : (
            <>
              <h1 className="font-display text-4xl text-foreground">
                {mode === "signup" ? "Create your account" : "Welcome back"}
              </h1>
              <p className="mt-2 text-sm text-muted-foreground">
                {mode === "signup" ? "Already have an account? " : "New to SoulSkill? "}
                <Button variant="link"
                  type="button"
                  className="h-auto p-0 font-medium text-foreground"
                  onClick={() => { setMode(mode === "signup" ? "signin" : "signup"); form.reset(); }}
                >
                  {mode === "signup" ? "Sign in" : "Create one"}
                </Button>
              </p>

              <div className="mt-6 space-y-3">
                <Button type="button" variant="outline" className="w-full" disabled={busy} loading={googleBusy} loadingText="Opening Google…" onClick={signInWithGoogle}>
                  <GoogleLogo /> Continue with Google
                </Button>
                {mode === "signup" && (
                  <p className="text-xs text-muted-foreground">Social sign-up creates a professional account. Choose update emails later in Privacy &amp; account.</p>
                )}
              </div>

              <div className="my-6 flex items-center gap-3 text-xs uppercase tracking-wider text-muted-foreground">
                <span className="h-px flex-1 bg-border" />or<span className="h-px flex-1 bg-border" />
              </div>

              <form onSubmit={submit} onBlur={form.onBlur} noValidate className="space-y-4">
                {mode === "signup" && (
                  <div className="space-y-1.5">
                    <Label htmlFor="name">Full name</Label>
                    <Input id="name" autoComplete="name" value={fullName} onChange={(e) => setFullName(e.target.value)} {...invalidProps("name", form.visible)} />
                    <FieldError id="name" errors={form.visible} />
                  </div>
                )}
                <div className="space-y-1.5">
                  <Label htmlFor="email">Email</Label>
                  <Input id="email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} {...invalidProps("email", form.visible)} />
                  <FieldError id="email" errors={form.visible} />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="password">Password</Label>
                  <Input id="password" type="password" autoComplete={mode === "signup" ? "new-password" : "current-password"} value={password} onChange={(e) => setPassword(e.target.value)} {...invalidProps("password", form.visible)} />
                  <FieldError id="password" errors={form.visible} />
                </div>
                {mode === "signup" && (
                  <div className="flex items-start gap-2">
                    <Checkbox id="email-updates" className="mt-0.5" checked={emailUpdates} onCheckedChange={(v) => setEmailUpdates(v === true)} />
                    <Label htmlFor="email-updates" className="text-sm font-normal leading-snug text-muted-foreground">Email me about SoulSkill updates and offers (optional). You can change this any time in Privacy &amp; account.</Label>
                  </div>
                )}
                <Button type="submit" variant="ink" className="w-full" disabled={googleBusy} loading={busy} loadingText={mode === "signup" ? "Creating account…" : "Signing in…"}>
                  {mode === "signup" ? "Create account" : "Sign in"}
                </Button>
              </form>
            </>
          )}
        </div>
        <PublicFooter />
      </main>
    </div>
  );
}
