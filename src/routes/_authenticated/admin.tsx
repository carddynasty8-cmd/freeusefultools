import { createFileRoute, Link, Outlet } from "@tanstack/react-router";
import { ShieldAlert } from "lucide-react";

import { AdminShell } from "@/components/admin/AdminShell";
import { Button } from "@/components/ui/button";
import { useSignOut } from "@/hooks/use-sign-out";
import { supabase } from "@/integrations/supabase/client";
import { seo } from "@/lib/seo";

/**
 * Admin layout. The parent route requires sign-in; this one requires the admin role.
 * The page guard is for the interface only: every private read checks the role again on the server.
 */
export const Route = createFileRoute("/_authenticated/admin")({
  beforeLoad: async ({ context }) => {
    const { data } = await supabase.rpc("has_role", { _user_id: context.user.id, _role: "admin" });
    return { isAdmin: data === true };
  },
  head: () => ({
    meta: seo({ title: "Admin", description: "Private admin area.", noindex: true }),
  }),
  component: AdminLayout,
});

function AdminLayout() {
  const { isAdmin, user } = Route.useRouteContext();
  const signOut = useSignOut();

  if (!isAdmin) {
    return (
      <main className="mx-auto flex min-h-dvh max-w-md flex-col items-center justify-center px-4 text-center">
        <ShieldAlert className="size-10 text-muted-foreground" aria-hidden="true" />
        <h1 className="mt-4 text-2xl font-bold text-foreground">No access</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          {user.email} is signed in, but this area is only for the site owner.
        </p>
        <div className="mt-6 flex gap-3">
          <Button type="button" onClick={() => void signOut()}>
            Sign out
          </Button>
          <Button asChild variant="outline">
            <Link to="/">Back to site</Link>
          </Button>
        </div>
      </main>
    );
  }

  return (
    <AdminShell email={user.email} onSignOut={() => void signOut()}>
      <Outlet />
    </AdminShell>
  );
}
