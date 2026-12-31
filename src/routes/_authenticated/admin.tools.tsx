import { createFileRoute, Link } from "@tanstack/react-router";

import { AdminPageHeader } from "@/components/admin/AdminPage";
import { AccessBadge, StatusBadge } from "@/components/common/AccessBadge";
import { BackendNotice } from "@/components/common/Notice";
import { registry } from "@/lib/registry";

export const Route = createFileRoute("/_authenticated/admin/tools")({
  component: AdminTools,
});

function AdminTools() {
  const tools = registry.sortTools(registry.getAllTools(), "az");

  return (
    <>
      <AdminPageHeader
        title="Manage tools"
        description={`${tools.length} tools in the registry. This list is read-only.`}
      />
      <BackendNotice>
        Adding, editing and removing tools from this screen needs sign-in and a database. For now,
        tools are managed in the tool registry file.
      </BackendNotice>

      {/* Cards on phones */}
      <ul className="mt-6 space-y-3 md:hidden">
        {tools.map((tool) => {
          const Icon = tool.icon;
          return (
            <li key={tool.slug} className="rounded-2xl border bg-card p-4">
              <div className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-3">
                <span className="flex size-9 items-center justify-center rounded-lg bg-accent text-accent-foreground">
                  <Icon className="size-4" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <Link
                    to="/tools/$slug"
                    params={{ slug: tool.slug }}
                    className="block truncate text-sm font-semibold text-foreground hover:text-primary"
                  >
                    {tool.name}
                  </Link>
                  <p className="truncate text-xs text-muted-foreground">
                    {registry.getCategory(tool.category)?.name} · Popularity {tool.popularity}
                  </p>
                </div>
              </div>
              <div className="mt-3 flex flex-wrap gap-1.5">
                <AccessBadge access={tool.access} />
                <StatusBadge availability={tool.availability} />
              </div>
            </li>
          );
        })}
      </ul>

      {/* Table on larger screens */}
      <div className="mt-6 hidden overflow-x-auto rounded-2xl border bg-card md:block">
        <table className="w-full text-left text-sm">
          <thead className="border-b bg-muted text-xs uppercase tracking-wider text-muted-foreground">
            <tr>
              <th scope="col" className="px-4 py-3 font-medium">
                Tool
              </th>
              <th scope="col" className="px-4 py-3 font-medium">
                Category
              </th>
              <th scope="col" className="px-4 py-3 font-medium">
                Access
              </th>
              <th scope="col" className="px-4 py-3 font-medium">
                Status
              </th>
              <th scope="col" className="px-4 py-3 text-right font-medium">
                Popularity
              </th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {tools.map((tool) => {
              const Icon = tool.icon;
              return (
                <tr key={tool.slug}>
                  <td className="px-4 py-3">
                    <Link
                      to="/tools/$slug"
                      params={{ slug: tool.slug }}
                      className="flex items-center gap-3 font-medium text-foreground hover:text-primary"
                    >
                      <Icon className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                      {tool.name}
                    </Link>
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">
                    {registry.getCategory(tool.category)?.name}
                  </td>
                  <td className="px-4 py-3">
                    <AccessBadge access={tool.access} />
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge availability={tool.availability} />
                  </td>
                  <td className="px-4 py-3 text-right tabular-nums text-muted-foreground">
                    {tool.popularity}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </>
  );
}
