import { AlertCircle, ImageIcon, Loader2 } from "lucide-react";
import type { ReactNode } from "react";

export type ResultStatus = "idle" | "processing" | "done" | "error";

interface ResultPreviewProps {
  status: ResultStatus;
  /** The finished result (image, text, file summary). Shown when status is "done". */
  children?: ReactNode;
  /** Controls shown under a finished result, usually a DownloadButton. */
  actions?: ReactNode;
  idleMessage?: string;
  errorMessage?: string;
}

/** Result area with idle, working, error and finished states. */
export function ResultPreview({
  status,
  children,
  actions,
  idleMessage = "Your result will appear here.",
  errorMessage = "Something went wrong. Please try again.",
}: ResultPreviewProps) {
  return (
    <section aria-label="Result" aria-live="polite" className="rounded-3xl border border-border/60 bg-card p-5">
      <h2 className="font-sans text-sm font-semibold tracking-normal text-foreground">Result</h2>
      <div className="mt-4 flex min-h-48 flex-col items-center justify-center rounded-2xl bg-muted p-4 text-center">
        {status === "idle" ? (
          <>
            <ImageIcon className="size-7 text-muted-foreground" aria-hidden="true" />
            <p className="mt-2 text-sm text-muted-foreground">{idleMessage}</p>
          </>
        ) : null}
        {status === "processing" ? (
          <>
            <Loader2 className="size-7 animate-spin text-primary" aria-hidden="true" />
            <p className="mt-2 text-sm text-muted-foreground">Working…</p>
          </>
        ) : null}
        {status === "error" ? (
          <div role="alert" className="flex flex-col items-center">
            <AlertCircle className="size-7 text-destructive" aria-hidden="true" />
            <p className="mt-2 text-sm text-foreground">{errorMessage}</p>
          </div>
        ) : null}
        {status === "done" ? <div className="w-full min-w-0">{children}</div> : null}
      </div>
      {status === "done" && actions ? (
        <div className="mt-4 flex flex-col gap-2 sm:flex-row">{actions}</div>
      ) : null}
    </section>
  );
}
