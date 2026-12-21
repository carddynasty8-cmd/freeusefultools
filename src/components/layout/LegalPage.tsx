import type { ReactNode } from "react";

import { PageContainer } from "@/components/layout/PageContainer";

/** Shared layout for simple text pages (About, Contact, Privacy, Terms). */
export function TextPage({
  title,
  intro,
  notice,
  children,
}: {
  title: string;
  intro?: string;
  notice?: ReactNode;
  children: ReactNode;
}) {
  return (
    <PageContainer className="max-w-3xl py-12 sm:py-16">
      <h1 className="text-3xl font-bold text-foreground sm:text-4xl">{title}</h1>
      {intro ? <p className="mt-3 text-lg text-muted-foreground">{intro}</p> : null}
      {notice ? <div className="mt-6">{notice}</div> : null}
      <div className="mt-8 space-y-8 text-base leading-relaxed text-muted-foreground [&_a]:font-medium [&_a]:text-primary [&_a]:underline-offset-4 hover:[&_a]:underline [&_h2]:mb-2 [&_h2]:text-xl [&_h2]:font-semibold [&_h2]:text-foreground [&_li]:ml-5 [&_li]:list-disc [&_ul]:space-y-1">
        {children}
      </div>
    </PageContainer>
  );
}
