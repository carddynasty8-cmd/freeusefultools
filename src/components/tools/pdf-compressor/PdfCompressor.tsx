import { PremiumExtras } from "@/components/premium/PremiumExtras";
import { usePremiumStatus } from "@/lib/premium";
import { pdfLimits } from "@/lib/premium-features";
import { ToolStatus } from "@/components/tools/workspace/ToolStatus";
import { useEffect, useRef, useState } from "react";
import type { Tool } from "@/types/tool";
import { Button } from "@/components/ui/button";
import {
  DownloadButton,
  RestartButton,
  SettingsPanel,
  ToolWorkspace,
  UploadArea,
} from "../workspace";
import { readImageBytes } from "../workspace/image-file";
import { sizeLabel } from "../image-compressor/engine";
import { compressPdf } from "./engine";
export function PdfCompressor({ tool }: { tool: Tool }) {
  const limits = pdfLimits(usePremiumStatus() === "active");
  const [busy, setBusy] = useState(false),
    [error, setError] = useState(""),
    [result, setResult] = useState<{
      href: string;
      name: string;
      size: number;
      original: number;
      saved: number;
      pages: number;
    }>();
  const files = useRef<HTMLInputElement>(null),
    token = useRef(0),
    url = useRef("");
  function reset() {
    token.current++;
    if (url.current) URL.revokeObjectURL(url.current);
    url.current = "";
    setResult(undefined);
    setError("");
    setBusy(false);
  }
  useEffect(
    () => () => {
      token.current++;
      if (url.current) URL.revokeObjectURL(url.current);
    },
    [],
  );
  async function upload(picked: File[]) {
    const file = picked[0];
    if (!file) return;
    reset();
    const current = token.current;
    setBusy(true);
    try {
      if (file.size > limits.maxBytes)
        throw new Error(`Choose a PDF smaller than ${limits.maxBytes / 1024 / 1024} MB.`);
      let bytes;
      try {
        bytes = await readImageBytes(file);
      } catch {
        throw new Error("Your device could not read this PDF. Try Pick from Files instead.");
      }
      if (token.current !== current) return;
      const compressed = await compressPdf(new Uint8Array(bytes), limits);
      if (token.current !== current) return;
      url.current = URL.createObjectURL(compressed.blob);
      setResult({
        href: url.current,
        name: file.name.replace(/\.[^.]+$/, "") + "-optimized.pdf",
        size: compressed.blob.size,
        original: compressed.originalSize,
        saved: compressed.saved,
        pages: compressed.pages,
      });
    } catch (e) {
      if (token.current === current)
        setError(e instanceof Error ? e.message : "Could not optimize this PDF.");
    } finally {
      if (token.current === current) setBusy(false);
    }
  }
  return (
    <ToolWorkspace>
      <PremiumExtras>
        Open PDFs up to 60 MB and 300 pages. Free limits stay 30 MB and 100 pages.
      </PremiumExtras>
      <p className="rounded-xl border bg-accent p-4 text-sm text-accent-foreground">
        Optimize your PDF for free, on your device. This lossless mode compresses the document
        structure without rasterizing pages or lowering image quality. Savings vary; image-heavy or
        already optimized PDFs may not shrink.
      </p>
      <UploadArea
        accept="application/pdf,.pdf"
        title={busy ? "Optimizing your PDF…" : `Add a PDF to use ${tool.name}`}
        hint={`PDF · Up to ${limits.maxBytes / 1024 / 1024} MB and ${limits.maxPages} pages · No password-protected PDFs`}
        disabled={busy}
        onFiles={(picked) => void upload(picked)}
      />
      <input
        ref={files}
        type="file"
        aria-label="Pick PDF from Files"
        className="sr-only"
        tabIndex={-1}
        onChange={(e) => void upload(Array.from(e.target.files ?? []))}
      />
      {error && (
        <div
          role="alert"
          className="space-y-2 rounded-xl border border-destructive p-4 text-sm text-destructive"
        >
          <p>{error}</p>
          <Button
            variant="outline"
            onClick={() => {
              if (files.current) files.current.value = "";
              files.current?.click();
            }}
          >
            Pick from Files instead
          </Button>
        </div>
      )}
      <SettingsPanel title="Compression result">
        <ToolStatus success={!busy && !!result && !error}>
          {busy
            ? "Optimizing your PDF…"
            : result
              ? result.saved > 0
                ? `PDF ready · Saved ${sizeLabel(result.saved)} (${Math.round((result.saved / result.original) * 100)}%)`
                : "No smaller version found. Your original PDF is kept unchanged."
              : "Add a PDF to see the result."}
        </ToolStatus>
        {result && (
          <div className="grid gap-3 sm:grid-cols-3">
            <div className="rounded-xl border p-4">
              <p className="text-xs text-muted-foreground">Original size</p>
              <p className="mt-1 font-semibold">{sizeLabel(result.original)}</p>
            </div>
            <div className="rounded-xl border p-4">
              <p className="text-xs text-muted-foreground">Download size</p>
              <p className="mt-1 font-semibold">{sizeLabel(result.size)}</p>
            </div>
            <div className="rounded-xl border p-4">
              <p className="text-xs text-muted-foreground">Pages</p>
              <p className="mt-1 font-semibold">{result.pages}</p>
            </div>
          </div>
        )}
        <DownloadButton
          label="Download PDF"
          href={busy ? undefined : result?.href}
          fileName={result?.name ?? "optimized.pdf"}
        />
        <RestartButton onRestart={reset} disabled={busy}>
          Compress another PDF
        </RestartButton>
        <p className="text-xs text-muted-foreground">
          The download is never larger than your original. Optimizing digitally signed PDFs can
          invalidate signatures; use an unsigned copy. Review important documents after downloading.
          This mode does not recompress embedded photos.
        </p>
      </SettingsPanel>
    </ToolWorkspace>
  );
}
