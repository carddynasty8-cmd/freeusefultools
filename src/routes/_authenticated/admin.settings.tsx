import { createFileRoute } from "@tanstack/react-router";
import { FileText, Megaphone, SearchCheck, Type } from "lucide-react";

import { AdminPageHeader, PlannedFeatures } from "@/components/admin/AdminPage";
import { BackendNotice } from "@/components/common/Notice";

export const Route = createFileRoute("/_authenticated/admin/settings")({
  component: AdminSection,
});

function AdminSection() {
  return (
    <>
      <AdminPageHeader
        title="Website settings"
        description="Site-wide settings will be edited here."
      />
      <BackendNotice>
        Settings cannot be saved from this screen yet; that needs sign-in and a database. For now,
        the brand name, price and contact address live in the brand settings file.
      </BackendNotice>
      <PlannedFeatures
        items={[
          { icon: Type, title: "Brand", description: "Site name, tagline and logo." },
          {
            icon: Megaphone,
            title: "Announcements",
            description: "Show a notice across the site.",
          },
          {
            icon: FileText,
            title: "Legal pages",
            description: "Edit the Privacy Policy and Terms of Service.",
          },
          {
            icon: SearchCheck,
            title: "Search engine details",
            description: "Default titles and descriptions.",
          },
        ]}
      />
    </>
  );
}
