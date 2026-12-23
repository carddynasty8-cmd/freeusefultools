import type { ReactNode } from "react";
import { CircleCheck } from "lucide-react";
import { cn } from "@/lib/utils";

/** Highlights completed work without presenting loading or instructions as success. */
export function ToolStatus({
  success = false,
  children,
  className,
}: {
  success?: boolean;
  children: ReactNode;
  className?: string;
}) {
  return (
    <p
      role="status"
      className={cn(
        success
          ? "flex items-start gap-2 rounded-xl border-2 border-primary bg-accent p-4 text-base font-semibold text-accent-foreground"
          : "text-sm text-muted-foreground",
        className,
      )}
    >
      {success && <CircleCheck aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-primary" />}
      <span className="min-w-0 break-words">{children}</span>
    </p>
  );
}