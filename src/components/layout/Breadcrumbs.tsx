import { ChevronRight } from "lucide-react";
import { Fragment, type ReactNode } from "react";

export interface Crumb {
  label: string;
  /** A <Link> for every crumb except the current page. */
  link?: (children: ReactNode, className: string) => ReactNode;
}

export function Breadcrumbs({ items }: { items: Crumb[] }) {
  return (
    <nav aria-label="Breadcrumb">
      <ol className="flex flex-wrap items-center gap-1.5 text-sm text-muted-foreground">
        {items.map((item, index) => (
          <Fragment key={item.label}>
            {index > 0 ? (
              <li aria-hidden="true">
                <ChevronRight className="size-3.5" />
              </li>
            ) : null}
            <li className="min-w-0">
              {item.link ? (
                item.link(item.label, "rounded-sm transition-colors hover:text-foreground")
              ) : (
                <span aria-current="page" className="font-medium text-foreground">
                  {item.label}
                </span>
              )}
            </li>
          </Fragment>
        ))}
      </ol>
    </nav>
  );
}
