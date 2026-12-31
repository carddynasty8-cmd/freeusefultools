import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { Loader2, Lock } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";

import { PageContainer } from "@/components/layout/PageContainer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/auth")({
  head: () => ({
    meta: seo({
      title: "Owner sign-in",
      description: "Sign-in for the site owner. The tools need no account.",
      noindex: true,
    }),
  }),
  component: AuthPage,
});

type Mode = "signin" | "signup" | "forgot";

const COPY: Record<Mode, { title: string; button: string }> = {
  signin: { title: "Owner sign-in", button: "Sign in" },
  signup: { title: "Create the owner account", button: "Create account" },
  forgot: { title: "Reset your password", button: "Send reset link" },
};

function AuthPage() {
  const navigate = useNavigate();
  const [mode, setMode] = useState<Mode>("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");

  // Already signed in (for example after confirming the email): go straight to the admin area.
  useEffect(() => {
    void supabase.auth.getSession().then(({ data }) => {
      if (data.session) void navigate({ to: "/admin", replace: true });
    });
  }, [navigate]);

  const switchMode = (next: Mode) => {
    setMode(next);
    setError("");
    setInfo("");
  };

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setBusy(true);
    setError("");
    setInfo("");
    const cleanEmail = email.trim().toLowerCase();
    try {
      if (mode === "forgot") {
        const { error: resetError } = await supabase.auth.resetPasswordForEmail(cleanEmail, {
          redirectTo: `${window.location.origin}/reset-password`,
        });
        if (resetError) throw resetError;
        setInfo("If that address has an account, a reset link is on its way.");
      } else if (mode === "signup") {
        const { data, error: signUpError } = await supabase.auth.signUp({
          email: cleanEmail,
          password,
          options: { emailRedirectTo: `${window.location.origin}/auth` },
        });
        if (signUpError) throw signUpError;
        if (data.session) await navigate({ to: "/admin", replace: true });
        else setInfo("Check your email and open the confirmation link, then sign in here.");
      } else {
        const { error: signInError } = await supabase.auth.signInWithPassword({
          email: cleanEmail,
          password,
        });
        if (signInError) throw signInError;
        await navigate({ to: "/admin", replace: true });
      }
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Something went wrong. Try again.");
    } finally {
      setBusy(false);
    }
  };

  const linkClass = "cursor-pointer font-medium text-primary underline-offset-4 hover:underline";

  return (
    <PageContainer className="py-12 sm:py-16">
      <div className="mx-auto max-w-md rounded-2xl border bg-card p-6 shadow-card sm:p-8">
        <h1 className="flex items-center gap-2 text-2xl font-bold text-foreground">
          <Lock className="size-5 text-primary" aria-hidden="true" />
          {COPY[mode].title}
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          This is only for the site owner. Every tool works without an account.
        </p>

        <form onSubmit={submit} className="mt-6 grid gap-4">
          <div className="grid gap-2">
            <Label htmlFor="auth-email">Email</Label>
            <Input
              id="auth-email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className="h-11"
            />
          </div>
          {mode !== "forgot" ? (
            <div className="grid gap-2">
              <Label htmlFor="auth-password">Password</Label>
              <Input
                id="auth-password"
                type="password"
                required
                minLength={8}
                autoComplete={mode === "signup" ? "new-password" : "current-password"}
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                className="h-11"
              />
            </div>
          ) : null}
          <Button type="submit" size="lg" disabled={busy}>
            {busy ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : null}
            {COPY[mode].button}
          </Button>
        </form>

        {error ? (
          <p role="alert" className="mt-4 text-sm text-destructive">
            {error}
          </p>
        ) : null}
        {info ? (
          <p role="status" className="mt-4 text-sm text-foreground">
            {info}
          </p>
        ) : null}

        <div className="mt-6 flex flex-wrap gap-x-4 gap-y-2 text-sm">
          {mode !== "signin" ? (
            <button type="button" className={linkClass} onClick={() => switchMode("signin")}>
              Sign in
            </button>
          ) : null}
          {mode !== "signup" ? (
            <button type="button" className={linkClass} onClick={() => switchMode("signup")}>
              Create the owner account
            </button>
          ) : null}
          {mode !== "forgot" ? (
            <button type="button" className={linkClass} onClick={() => switchMode("forgot")}>
              Forgot password?
            </button>
          ) : null}
          <Link to="/" className={linkClass}>
            Back to site
          </Link>
        </div>
      </div>
    </PageContainer>
  );
}
