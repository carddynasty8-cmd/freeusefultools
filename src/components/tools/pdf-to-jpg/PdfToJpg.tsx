import { PremiumExtras } from "@/components/premium/PremiumExtras";
import { usePremiumStatus } from "@/lib/premium";
import { pdfLimits } from "@/lib/premium-features";
import { ToolStatus } from "@/components/tools/workspace/ToolStatus";
import { useEffect, useRef, useState } from "react";
import type { Tool } from "@/types/tool";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  DownloadButton,
  RestartButton,
  SettingsPanel,
  ToolWorkspace,
  UploadArea,
} from "../workspace";
import { readImageBytes } from "../workspace/image-file";
import { encodeCanvas, sizeLabel } from "../image-compressor/engine";
import { validatePdfBytes } from "../pdf-compressor/engine";
import { openPdf, renderScale, selectedPages } from "./engine";
interface PageResult {
  page: number;
  href: string;
  width: number;
  height: number;
  size: number;
}
export function PdfToJpg({ tool }: { tool: Tool }) {
  const limits = pdfLimits(usePremiumStatus() === "active");
  const [source, setSource] = useState<{ bytes: Uint8Array; name: string; total: number }>(),
    [range, setRange] = useState(""),
    [dpi, setDpi] = useState(96),
    [quality, setQuality] = useState(90),
    [opening, setOpening] = useState(false),
    [busy, setBusy] = useState(false),
    [error, setError] = useState(""),
    [progress, setProgress] = useState(""),
    [results, setResults] = useState<PageResult[]>([]),
    [zip, setZip] = useState("");
  const files = useRef<HTMLInputElement>(null),
    pick = useRef(0);
  useEffect(
    () => () => {
      pick.current++;
    },
    [],
  );
  function reset() {
    pick.current++;
    setSource(undefined);
    setResults([]);
    setZip("");
    setError("");
    setOpening(false);
    setBusy(false);
    setRange("");
    setDpi(96);
    setQuality(90);
  }
  async function upload(picked: File[]) {
    const file = picked[0];
    if (!file) return;
    reset();
    const token = pick.current;
    setOpening(true);
    try {
      if (file.size > limits.maxBytes)
        throw new Error(`Choose a PDF smaller than ${limits.maxBytes / 1024 / 1024} MB.`);
      const bytes = new Uint8Array(await readImageBytes(file));
      validatePdfBytes(bytes, limits.maxBytes);
      const pdf = await openPdf(bytes);
      const total = pdf.numPages;
      await pdf.loadingTask.destroy();
      if (total < 1 || total > limits.maxPages)
        throw new Error(`Choose a PDF with 1–${limits.maxPages} pages.`);
      if (token === pick.current) {
        setSource({ bytes, name: file.name.replace(/\.[^.]+$/, ""), total });
        if (total > limits.conversionPages) setRange(`1-${limits.conversionPages}`);
      }
    } catch (e) {
      if (token === pick.current)
        setError(e instanceof Error ? e.message : "This PDF could not be opened.");
    } finally {
      if (token === pick.current) setOpening(false);
    }
  }
  useEffect(() => {
    let cancelled = false;
    const urls: string[] = [];
    setResults([]);
    setZip("");
    if (!source) return;
    setBusy(true);
    setError("");
    const timer = setTimeout(async () => {
      let pdf: Awaited<ReturnType<typeof openPdf>> | undefined;
      try {
        const pages = selectedPages(range, source.total, limits);
        pdf = await openPdf(source.bytes);
        const next: PageResult[] = [],
          entries: Record<string, Uint8Array> = {};
        for (const pageNumber of pages) {
          if (cancelled) return;
          setProgress(`Converting page ${pageNumber}…`);
          const page = await pdf.getPage(pageNumber),
            base = page.getViewport({ scale: 1 }),
            viewport = page.getViewport({ scale: renderScale(base.width, base.height, dpi) }),
            canvas = document.createElement("canvas");
          canvas.width = Math.max(1, Math.round(viewport.width));
          canvas.height = Math.max(1, Math.round(viewport.height));
          await page.render({ canvas, viewport, background: "#FFFFFF" }).promise;
          const blob = await encodeCanvas(canvas, "jpeg", quality / 100);
          if (cancelled) return;
          const href = URL.createObjectURL(blob);
          urls.push(href);
          next.push({
            page: pageNumber,
            href,
            width: canvas.width,
            height: canvas.height,
            size: blob.size,
          });
          entries[`${source.name}-page-${pageNumber}.jpg`] = new Uint8Array(
            await blob.arrayBuffer(),
          );
          page.cleanup();
          canvas.width = 1;
          canvas.height = 1;
        }
        const { zipSync } = await import("fflate");
        const archive = new Blob([new Uint8Array(zipSync(entries, { level: 0 }))], {
          type: "application/zip",
        });
        if (cancelled) return;
        const zipUrl = URL.createObjectURL(archive);
        urls.push(zipUrl);
        setResults(next);
        setZip(zipUrl);
      } catch (e) {
        if (!cancelled) setError(e instanceof Error ? e.message : "Could not convert these pages.");
      } finally {
        await pdf?.loadingTask.destroy();
        if (!cancelled) setBusy(false);
      }
    }, 250);
    return () => {
      cancelled = true;
      clearTimeout(timer);
      urls.forEach((url) => URL.revokeObjectURL(url));
    };
  }, [source, range, dpi, quality, limits]);
  return (
    <ToolWorkspace>
      <PremiumExtras>
        Open PDFs up to 60 MB and 300 pages. Free limits stay 30 MB and 100 pages. Convert up to 60
        pages per run instead of 20; existing individual JPG and ZIP downloads stay free.
      </PremiumExtras>
      <p className="rounded-xl border bg-accent p-4 text-sm text-accent-foreground">
        Convert PDF pages to JPEG images for free, on your device. Choose pages, resolution and
        quality, then download each JPG or one ZIP.
      </p>
      <UploadArea
        accept="application/pdf,.pdf"
        title={opening ? "Opening PDF…" : `Add a PDF to use ${tool.name}`}
        hint={`PDF · Up to ${limits.maxBytes / 1024 / 1024} MB, ${limits.maxPages} pages · Convert up to ${limits.conversionPages} pages at once`}
        disabled={opening || busy}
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
          {!source && (
            <Button
              variant="outline"
              onClick={() => {
                if (files.current) files.current.value = "";
                files.current?.click();
              }}
            >
              Pick from Files instead
            </Button>
          )}
        </div>
      )}
      {source && (
        <SettingsPanel title="JPEG settings">
          <p className="text-sm text-muted-foreground">{source.total} pages in your PDF</p>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="pdf-jpg-pages">Pages to convert</Label>
              <Input
                id="pdf-jpg-pages"
                value={range}
                placeholder="All pages, or 1, 3-5"
                onChange={(e) => setRange(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="pdf-jpg-dpi">Resolution</Label>
              <Select value={String(dpi)} onValueChange={(v) => setDpi(Number(v))}>
                <SelectTrigger id="pdf-jpg-dpi">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {[72, 96, 144].map((n) => (
                    <SelectItem key={n} value={String(n)}>
                      {n} DPI
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <p className="text-sm font-medium">JPEG quality: {quality}%</p>
          <Slider
            aria-label="JPEG quality"
            min={30}
            max={100}
            value={[quality]}
            onValueChange={(v) => setQuality(v[0] ?? 90)}
          />
          <p className="text-xs text-muted-foreground">
            Pages are capped at 2 megapixels and 2048 px per edge for phone performance. Large pages
            may use a lower effective resolution. Password-protected PDFs are not supported.
          </p>
        </SettingsPanel>
      )}
      <SettingsPanel title="JPEG page previews">
        <ToolStatus success={!busy && results.length > 0 && !error}>
          {busy
            ? progress || "Preparing PDF pages…"
            : results.length
              ? `${results.length} JPEG ${results.length === 1 ? "page" : "pages"} ready`
              : "Add a PDF to see page previews."}
        </ToolStatus>
        <div className="grid gap-4 sm:grid-cols-2">
          {results.map((result) => (
            <section key={result.page} className="space-y-3 rounded-xl border p-4">
              <p className="text-sm font-medium">Page {result.page}</p>
              <img
                src={result.href}
                alt={`PDF page ${result.page} JPEG preview`}
                width={result.width}
                height={result.height}
                loading="lazy"
                className="h-auto max-h-96 w-full rounded-lg object-contain"
              />
              <p className="text-xs text-muted-foreground">
                {result.width} × {result.height} px · {sizeLabel(result.size)}
              </p>
              <DownloadButton
                label={`Download page ${result.page} JPG`}
                href={busy ? undefined : result.href}
                fileName={`${source?.name ?? "pdf"}-page-${result.page}.jpg`}
              />
            </section>
          ))}
        </div>
        <DownloadButton
          label="Download all JPGs as ZIP"
          href={busy || !zip ? undefined : zip}
          fileName={`${source?.name ?? "pdf"}-jpgs.zip`}
        />
        <RestartButton onRestart={reset} disabled={opening}>
          Convert another PDF
        </RestartButton>
      </SettingsPanel>
    </ToolWorkspace>
  );
}
