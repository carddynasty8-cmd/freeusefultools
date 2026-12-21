import { createFileRoute } from "@tanstack/react-router";
import { Mail, UserCog, UserX, Users } from "lucide-react";

import { AdminPageHeader, PlannedFeatures } from "@/components/admin/AdminPage";
import { BackendNotice } from "@/components/common/Notice";

export const Route = createFileRoute("/admin/users")({
  component: AdminSection,
});

function AdminSection() {
  return (
    <>
      <AdminPageHeader title="Manage users" description="User accounts will be listed and managed here." />
      <BackendNotice>There are no user accounts yet. This section needs sign-in and a database, so no user information is shown.</BackendNotice>
      <PlannedFeatures
        items={[
          { icon: Users, title: "User list", description: "Search and browse registered accounts." },
          { icon: UserCog, title: "Roles and access", description: "Decide who can manage the site." },
          { icon: UserX, title: "Account actions", description: "Suspend or remove accounts when needed." },
          { icon: Mail, title: "Contact details", description: "See how to reach an account holder." },
        ]}
      />
    </>
  );
}
