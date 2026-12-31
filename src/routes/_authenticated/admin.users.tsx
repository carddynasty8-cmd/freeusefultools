import { createFileRoute } from "@tanstack/react-router";
import { Mail, UserCog, UserX, Users } from "lucide-react";

import { AdminPageHeader, PlannedFeatures } from "@/components/admin/AdminPage";
import { BackendNotice } from "@/components/common/Notice";

export const Route = createFileRoute("/_authenticated/admin/users")({
  component: AdminSection,
});

function AdminSection() {
  return (
    <>
      <AdminPageHeader
        title="Manage users"
        description="User accounts will be listed and managed here."
      />
      <BackendNotice>
        Visitors use the tools without an account, so there is no user list. Premium buyers appear
        under Premium orders.
      </BackendNotice>
      <PlannedFeatures
        items={[
          {
            icon: Users,
            title: "User list",
            description: "Search and browse registered accounts.",
          },
          {
            icon: UserCog,
            title: "Roles and access",
            description: "Decide who can manage the site.",
          },
          {
            icon: UserX,
            title: "Account actions",
            description: "Suspend or remove accounts when needed.",
          },
          {
            icon: Mail,
            title: "Contact details",
            description: "See how to reach an account holder.",
          },
        ]}
      />
    </>
  );
}
