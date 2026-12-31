import { createFileRoute, Link } from "@tanstack/react-router";

import { AdminPageHeader } from "@/components/admin/AdminPage";
import { BackendNotice } from "@/components/common/Notice";
import { registry } from "@/lib/registry";

export const Route = createFileRoute("/_authenticated/admin/categories")({
  component: AdminCategories,
});

function AdminCategories() {
  const categories = registry.getCategories();

  return (
    <>
      <AdminPageHeader
        title="Manage categories"
        description={`${categories.length} categories in the registry. This list is read-only.`}
      />
      <BackendNotice>
        Creating, renaming and reordering categories from this screen needs sign-in and a database.
      </BackendNotice>
      <ul className="mt-6 grid gap-4 sm:grid-cols-2">
        {categories.map((category) => {
          const Icon = category.icon;
          return (
            <li key={category.slug} className="rounded-2xl border bg-card p-5">
              <div className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3">
                <span className="flex size-10 items-center justify-center rounded-lg bg-accent text-accent-foreground">
                  <Icon className="size-5" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <Link
                    to="/category/$slug"
                    params={{ slug: category.slug }}
                    className="block truncate text-sm font-semibold text-foreground hover:text-primary"
                  >
                    {category.name}
                  </Link>
                  <p className="truncate text-xs text-muted-foreground">
                    /category/{category.slug}
                  </p>
                </div>
                <span className="rounded-full bg-muted px-2.5 py-1 text-xs font-medium text-muted-foreground">
                  {registry.getCategoryCount(category.slug)} tools
                </span>
              </div>
              <p className="mt-3 text-sm text-muted-foreground">{category.description}</p>
            </li>
          );
        })}
      </ul>
    </>
  );
}
