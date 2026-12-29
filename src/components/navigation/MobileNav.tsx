import { Menu } from "lucide-react";
import { useState } from "react";

import { Logo } from "@/components/common/Logo";
import { SidebarNav } from "@/components/navigation/SidebarNav";
import { Sheet, SheetContent, SheetDescription, SheetTitle, SheetTrigger } from "@/components/ui/sheet";

export function MobileNav() {
  const [open, setOpen] = useState(false);

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger
        aria-label="Open menu"
        className="inline-flex size-10 shrink-0 cursor-pointer touch-manipulation items-center justify-center rounded-lg text-foreground transition-colors hover:bg-muted focus-visible:outline-hidden focus-visible:ring-3 focus-visible:ring-ring/40 sm:size-11"
      >
        <Menu className="size-5" aria-hidden="true" />
      </SheetTrigger>
      <SheetContent side="right" className="flex w-[85%] flex-col overflow-y-auto p-5 sm:max-w-sm">
        <SheetTitle className="sr-only">Menu</SheetTitle>
        <SheetDescription className="sr-only">Site navigation</SheetDescription>
        <Logo showFreeToolsLabel singleLineLabel className="pr-8" />
        <div className="mt-6 flex flex-1 flex-col">
          <SidebarNav label="Mobile" onNavigate={() => setOpen(false)} />
        </div>
      </SheetContent>
    </Sheet>
  );
}
