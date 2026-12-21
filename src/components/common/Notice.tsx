import { FileWarning, ServerOff } from "lucide-react";
import type { ReactNode } from "react";

/** Marks placeholder legal text so it is never mistaken for a real policy. */
export function DraftNotice({ documentName }: { documentName: string }) {
  return (
    <div
      role="note"
      className="flex gap-3 rounded-xl border border-warning-border bg-warning p-4 text-warning-foreground"
    >
      <FileWarning className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
      <div className="min-w-0 text-sm">
        <p className="font-semibold">Draft: not yet a final policy</p>
        <p className="mt-1">
          This {documentName} is placeholder text and has not been reviewed. It will be replaced
          with the final version before launch.
        </p>
      </div>
    </div>
  );
}

/** Marks an admin area that cannot work until a backend exists. */
export function BackendNotice({ children }: { children: ReactNode }) {
  return (
    <div role="note" className="flex gap-3 rounded-xl border border-dashed bg-muted p-4">
      <ServerOff className="mt-0.5 size-5 shrink-0 text-muted-foreground" aria-hidden="true" />
      <div className="min-w-0 text-sm">
        <p className="font-semibold text-foreground">Requires backend: coming in a later stage</p>
        <p className="mt-1 text-muted-foreground">{children}</p>
      </div>
    </div>
  );
}
