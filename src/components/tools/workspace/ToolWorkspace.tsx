import type { ReactNode } from "react";

/**
 * Frame for a working tool: the main area (upload, preview, result) with an
 * optional settings column that drops below it on small screens.
 */
export function ToolWorkspace({ children, sidebar }: { children: ReactNode; sidebar?: ReactNode }) {
  return (
    <section
      aria-label="Tool workspace"
      className={
        sidebar
          ? "grid gap-4 lg:grid-cols-[minmax(0,1fr)_20rem]"
          : "grid gap-4"
      }
    >
      <div className="min-w-0 space-y-4">{children}</div>
      {sidebar ? <aside className="min-w-0 space-y-4">{sidebar}</aside> : null}
    </section>
  );
}
