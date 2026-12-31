import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";

import { ADMIN_NAV } from "@/components/admin/admin-nav";
import { AdminCard, AdminPageHeader, StatCard } from "@/components/admin/AdminPage";
import { BackendNotice } from "@/components/common/Notice";
import { registry } from "@/lib/registry";

export const Route = createFileRoute("/_authenticated/admin/")({
  component: AdminOverview,
});

function AdminOverview() {
  const tools = registry.getAllTools();
  const available = tools.filter((tool) => tool.availability === "available").length;
  const premium = tools.filter((tool) => tool.access !== "free").length;

  return (
    <>
      <AdminPageHeader
        title="Dashboard overview"
        description="A summary of the tool catalogue. Figures come from the tool registry."
      />
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="Tools registered" value={String(tools.length)} />
        <StatCard label="Categories" value={String(registry.getCategories().length)} />
        <StatCard
          label="Available now"
          value={String(available)}
          hint={`${tools.length - available} coming soon`}
        />
        <StatCard label="With Premium features" value={String(premium)} />
      </div>

      <div className="mt-6">
        <BackendNotice>
          Premium buyers and payments are under Premium orders. Visitor numbers are not collected
          here.
        </BackendNotice>
      </div>

      <h2 className="mt-8 text-lg font-bold text-foreground">Sections</h2>
      <ul className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {ADMIN_NAV.filter((item) => item.to !== "/admin").map((item) => {
          const Icon = item.icon;
          return (
            <li key={item.to}>
              <Link to={item.to} className="group block h-full">
                <AdminCard className="flex h-full items-center gap-3 transition-colors group-hover:border-primary/40">
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-accent text-accent-foreground">
                    <Icon className="size-4" aria-hidden="true" />
                  </span>
                  <span className="min-w-0 flex-1 text-sm font-medium text-foreground">
                    {item.label}
                  </span>
                  <ArrowRight
                    className="size-4 shrink-0 text-muted-foreground"
                    aria-hidden="true"
                  />
                </AdminCard>
              </Link>
            </li>
          );
        })}
      </ul>
    </>
  );
}
