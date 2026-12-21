import { Download } from "lucide-react";

import { Button } from "@/components/ui/button";

interface DownloadButtonProps {
  /** Object URL or data URL of the finished file; the button is disabled without one. */
  href: string | undefined;
  fileName: string;
  label?: string;
}

/** Saves a file the browser produced to the visitor's device. */
export function DownloadButton({ href, fileName, label = "Download" }: DownloadButtonProps) {
  if (!href) {
    return (
      <Button type="button" size="lg" disabled>
        <Download aria-hidden="true" />
        {label}
      </Button>
    );
  }
  return (
    <Button asChild size="lg">
      <a href={href} download={fileName}>
        <Download aria-hidden="true" />
        {label}
      </a>
    </Button>
  );
}
