import type { ReactNode } from "react";

/** Titled card that holds a tool's options. */
export function SettingsPanel({
  title = "Settings",
  children,
}: {
  title?: string;
  children: ReactNode;
}) {
  return (
    <section aria-label={title} className="rounded-3xl border border-border/60 bg-card p-5">
      <h2 className="font-sans text-sm font-semibold tracking-normal text-foreground">{title}</h2>
      <div className="mt-4 space-y-4">{children}</div>
    </section>
  );
}
