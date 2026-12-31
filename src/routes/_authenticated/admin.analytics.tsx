import { createFileRoute } from "@tanstack/react-router";
import { Eye, Globe, Search, TrendingUp } from "lucide-react";

import { AdminPageHeader, PlannedFeatures } from "@/components/admin/AdminPage";
import { BackendNotice } from "@/components/common/Notice";

export const Route = createFileRoute("/_authenticated/admin/analytics")({
  component: AdminSection,
});

function AdminSection() {
  return (
    <>
      <AdminPageHeader
        title="Analytics"
        description="Usage of the site and its tools will be reported here."
      />
      <BackendNotice>
        No usage is being recorded. This section needs an analytics service or a database, so no
        charts or numbers are shown.
      </BackendNotice>
      <PlannedFeatures
        items={[
          {
            icon: Eye,
            title: "Visitors and page views",
            description: "How many people use the site.",
          },
          {
            icon: TrendingUp,
            title: "Most used tools",
            description: "Which tools people open and complete.",
          },
          {
            icon: Search,
            title: "Search terms",
            description: "What visitors look for, and what they cannot find.",
          },
          { icon: Globe, title: "Traffic sources", description: "Where visitors come from." },
        ]}
      />
    </>
  );
}
