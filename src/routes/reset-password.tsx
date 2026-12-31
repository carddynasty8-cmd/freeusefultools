import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { Loader2 } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";

import { PageContainer } from "@/components/layout/PageContainer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/reset-password")({
  head: () => ({
    meta: seo({
      title: "Set a new password",
      description: "Set a new password for the owner account.",
      noindex: true,
    }),
  }),
  component: ResetPasswordPage,
});

function ResetPasswordPage() {
  const navigate = useNavigate();
  const [ready, setReady] = useState(false);
  const [checked, setChecked] = useState(false);
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  // The emailed link carries type=recovery and signs the owner in just long enough to pick a password.
  useEffect(() => {
    const fromLink = window.location.hash.includes("type=recovery");
    const { data } = supabase.auth.onAuthStateChange((event) => {
      if (event === "PASSWORD_RECOVERY") setReady(true);
    });
    void supabase.auth.getSession().then(({ data: current }) => {
      if (fromLink && current.session) setReady(true);
      setChecked(true);
    });
    return () => data.subscription.unsubscribe();
  }, []);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setBusy(true);
    setError("");
    const { error: updateError } = await supabase.auth.updateUser({ password });
    setBusy(false);
    if (updateError) {
      setError(updateError.message);
      return;
    }
    await navigate({ to: "/admin", replace: true });
  };

  return (
    <PageContainer className="py-12 sm:py-16">
      <div className="mx-auto max-w-md rounded-2xl border bg-card p-6 shadow-card sm:p-8">
        <h1 className="text-2xl font-bold text-foreground">Set a new password</h1>
        {ready ? (
          <form onSubmit={submit} className="mt-6 grid gap-4">
            <div className="grid gap-2">
              <Label htmlFor="new-password">New password</Label>
              <Input
                id="new-password"
                type="password"
                required
                minLength={8}
                autoComplete="new-password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                className="h-11"
              />
            </div>
            <Button type="submit" size="lg" disabled={busy}>
              {busy ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : null}
              Save password
            </Button>
            {error ? (
              <p role="alert" className="text-sm text-destructive">
                {error}
              </p>
            ) : null}
          </form>
        ) : (
          <p className="mt-4 text-sm text-muted-foreground">
            {checked
              ? "This page only works from the reset link in your email. "
              : "Checking your reset link… "}
            <Link
              to="/auth"
              className="font-medium text-primary underline-offset-4 hover:underline"
            >
              Back to sign-in
            </Link>
          </p>
        )}
      </div>
    </PageContainer>
  );
}
