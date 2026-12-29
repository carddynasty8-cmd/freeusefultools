import { Link } from "@tanstack/react-router";
import { ArrowLeft, Menu, ShieldAlert } from "lucide-react";
import { useState, type ReactNode } from "react";

import { ADMIN_NAV } from "@/components/admin/admin-nav";
import { Logo } from "@/components/common/Logo";
import { Sheet, SheetContent, SheetDescription, SheetTitle, SheetTrigger } from "@/components/ui/sheet";

const itemClass =
  "flex min-h-10 items-center gap-3 rounded-lg px-3 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground data-[status=active]:bg-accent data-[status=active]:text-accent-foreground";

function AdminNav({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <nav aria-label="Admin" className="flex flex-col gap-1">
      {ADMIN_NAV.map((item) => {
        const Icon = item.icon;
        return (
          <Link
            key={item.to}
            to={item.to}
            activeOptions={{ exact: item.exact }}
            className={itemClass}
            {...(onNavigate ? { onClick: onNavigate } : {})}
          >
            <Icon className="size-4 shrink-0" aria-hidden="true" />
            {item.label}
          </Link>
        );
      })}
      <div className="my-2 border-t" />
      <Link to="/" className={itemClass} {...(onNavigate ? { onClick: onNavigate } : {})}>
        <ArrowLeft className="size-4 shrink-0" aria-hidden="true" />
        Back to site
      </Link>
    </nav>
  );
}

export function AdminShell({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);

  return (
    <div className="min-h-dvh bg-muted lg:grid lg:grid-cols-[16rem_minmax(0,1fr)]">
      <aside className="hidden border-r bg-background p-4 lg:block">
        <div className="sticky top-4">
          <div className="flex items-center gap-2 px-2 pb-5">
            <Logo />
            <span className="rounded-md bg-muted px-1.5 py-0.5 text-xs font-medium text-muted-foreground">
              Admin
            </span>
          </div>
          <AdminNav />
        </div>
      </aside>

      <div className="min-w-0">
        <header className="sticky top-0 z-30 flex h-14 items-center gap-3 border-b bg-background px-4 lg:hidden">
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger
              aria-label="Open admin menu"
              className="inline-flex size-10 shrink-0 cursor-pointer touch-manipulation items-center justify-center rounded-lg text-foreground hover:bg-muted"
            >
              <Menu className="size-5" aria-hidden="true" />
            </SheetTrigger>
            <SheetContent side="left" className="w-[85%] overflow-y-auto p-5 sm:max-w-xs">
              <SheetTitle className="sr-only">Admin menu</SheetTitle>
              <SheetDescription className="sr-only">Admin navigation</SheetDescription>
              <div className="pb-5">
                <Logo />
              </div>
              <AdminNav onNavigate={() => setOpen(false)} />
            </SheetContent>
          </Sheet>
          <Logo />
          <span className="rounded-md bg-muted px-1.5 py-0.5 text-xs font-medium text-muted-foreground">
            Admin
          </span>
        </header>

        <div
          role="note"
          className="flex gap-3 border-b border-warning-border bg-warning px-4 py-3 text-sm text-warning-foreground sm:px-6 lg:px-8"
        >
          <ShieldAlert className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          <p className="min-w-0">
            <span className="font-semibold">Interface preview only.</span> This area has no sign-in
            yet, so anyone with the address can open it. It shows only information that is already
            public and has no working management actions.
          </p>
        </div>

        <main className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 lg:px-8">{children}</main>
      </div>
    </div>
  );
}
