import { createFileRoute, Outlet } from "@tanstack/react-router";

import { AdminShell } from "@/components/admin/AdminShell";
import { seo } from "@/lib/seo";

/**
 * Admin layout. NOT protected: there is no sign-in yet. Being unlinked and
 * noindex is not security, so nothing sensitive and no working management
 * action may be added under /admin until authentication exists.
 */
export const Route = createFileRoute("/admin")({
  head: () => ({
    meta: seo({ title: "Admin", description: "Admin interface preview.", noindex: true }),
  }),
  component: AdminLayout,
});

function AdminLayout() {
  return (
    <AdminShell>
      <Outlet />
    </AdminShell>
  );
}
