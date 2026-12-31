import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { Loader2, Lock } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";

import { PageContainer } from "@/components/layout/PageContainer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { AFTER_SIGN_IN, afterSignIn, type AfterSignIn } from "@/lib/premium-rules";
import { seo } from "@/lib/seo";

type Mode = "signin" | "signup" | "forgot";

export const Route = createFileRoute("/auth")({
  validateSearch: (
    search: Record<string, unknown>,
  ): { redirect?: AfterSignIn; mode?: "signup" } => {
    const target = AFTER_SIGN_IN.find((path) => path === search["redirect"]);
    return {
      ...(target ? { redirect: target } : {}),
      ...(search["mode"] === "signup" ? { mode: "signup" as const } : {}),
    };
  },
  head: () => ({
    meta: seo({
      title: "Sign in",
      description: "Sign in to your account to use Premium. Every free tool works without one.",
      noindex: true,
    }),
  }),
  component: AuthPage,
});

const COPY: Record<Mode, { title: string; button: string; intro: string }> = {
  signin: {
    title: "Sign in",
    button: "Sign in",
    intro: "Sign in to use Premium on this device and see what you bought.",
  },
  signup: {
    title: "Create your account",
    button: "Create account",
    intro: "Premium belongs to your account, so you can use it on any device you sign in on.",
  },
  forgot: {
    title: "Reset your password",
    button: "Send reset link",
    intro: "Enter your email and we will send you a link to choose a new password.",
  },
};

function AuthPage() {
  const navigate = useNavigate();
  const search = Route.useSearch();
  const target = afterSignIn(search.redirect);
  const [mode, setMode] = useState<Mode>(search.mode ?? "signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");

  // Already signed in (for example after confirming the email): continue where they were headed.
  useEffect(() => {
    void supabase.auth.getSession().then(({ data }) => {
      if (data.session) void navigate({ to: target, replace: true });
    });
  }, [navigate, target]);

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
          options: {
            emailRedirectTo: `${window.location.origin}/auth?redirect=${encodeURIComponent(target)}`,
          },
        });
        if (signUpError) throw signUpError;
        if (data.session) {
          await navigate({ to: target, replace: true });
        } else if (data.user && data.user.identities?.length === 0) {
          setError("That email already has an account. Sign in instead.");
        } else {
          setInfo(
            `Check ${cleanEmail} for a confirmation link. Open it on this device to finish creating your account.`,
          );
        }
      } else {
        const { error: signInError } = await supabase.auth.signInWithPassword({
          email: cleanEmail,
          password,
        });
        if (signInError) throw signInError;
        await navigate({ to: target, replace: true });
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
        <p className="mt-2 text-sm text-muted-foreground">{COPY[mode].intro}</p>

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
              {mode === "signup" ? (
                <p className="text-xs text-muted-foreground">At least 8 characters.</p>
              ) : null}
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
              I have an account
            </button>
          ) : null}
          {mode !== "signup" ? (
            <button type="button" className={linkClass} onClick={() => switchMode("signup")}>
              Create an account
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
