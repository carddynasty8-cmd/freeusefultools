import { createFileRoute } from "@tanstack/react-router";
import { CreditCard, Receipt, RotateCcw, Tag } from "lucide-react";

import { AdminPageHeader, PlannedFeatures } from "@/components/admin/AdminPage";
import { BackendNotice } from "@/components/common/Notice";

export const Route = createFileRoute("/admin/subscriptions")({
  component: AdminSection,
});

function AdminSection() {
  return (
    <>
      <AdminPageHeader title="Manage subscriptions" description="Premium subscriptions will be tracked here." />
      <BackendNotice>Premium cannot be purchased yet. This section needs sign-in, a database and a payment provider, so no figures are shown.</BackendNotice>
      <PlannedFeatures
        items={[
          { icon: CreditCard, title: "Active subscriptions", description: "See who is subscribed to Premium." },
          { icon: Receipt, title: "Payments and invoices", description: "Review payment history." },
          { icon: Tag, title: "Plan and price", description: "Change the Premium price and what it includes." },
          { icon: RotateCcw, title: "Cancellations and refunds", description: "Handle changes to a subscription." },
        ]}
      />
    </>
  );
}
