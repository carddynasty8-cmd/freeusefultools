import { ToolStatus } from "@/components/tools/workspace/ToolStatus";
import { useEffect, useState } from "react";
import type { Tool } from "@/types/tool";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { DownloadButton, RestartButton, SettingsPanel, ToolWorkspace } from "../workspace";
import { PhotoCollection, usePhotoCollection } from "../workspace/PhotoCollection";
import { sizeLabel } from "../image-compressor/engine";
import { DEFAULT_PDF, drawPdfPage, imagesPdf, type PdfOptions } from "./engine";
export function ImageToPdf({ tool }: { tool: Tool }) {
  const collection = usePhotoCollection(20),
    { photos, opening } = collection;
  const [options, setOptions] = useState(DEFAULT_PDF),
    [result, setResult] = useState<{
      href: string;
      size: number;
      preview: string;
      width: number;
      height: number;
    }>(),
    [busy, setBusy] = useState(false),
    [error, setError] = useState(""),
    [pageIndex, setPageIndex] = useState(0);
  const update = (patch: Partial<PdfOptions>) => setOptions((o) => ({ ...o, ...patch }));
  useEffect(() => {
    let cancelled = false;
    let url = "";
    setResult(undefined);
    setError("");
    setBusy(photos.length > 0);
    const timer = setTimeout(async () => {
      if (!photos.length) return;
      try {
        const blob = await imagesPdf(
          photos.map((p) => p.image),
          options,
        );
        if (cancelled) return;
        url = URL.createObjectURL(blob);
        const canvas = drawPdfPage(photos[Math.min(pageIndex, photos.length - 1)]!.image, options);
        setResult({
          href: url,
          size: blob.size,
          preview: canvas.toDataURL("image/png"),
          width: canvas.width,
          height: canvas.height,
        });
      } catch (e) {
        if (!cancelled) setError(e instanceof Error ? e.message : "Could not prepare this PDF.");
      } finally {
        if (!cancelled) setBusy(false);
      }
    }, 200);
    return () => {
      cancelled = true;
      clearTimeout(timer);
      if (url) URL.revokeObjectURL(url);
    };
  }, [photos, options, pageIndex]);
  function reset() {
    collection.reset();
    setOptions(DEFAULT_PDF);
    setPageIndex(0);
    setResult(undefined);
    setError("");
  }
  return (
    <ToolWorkspace>
      <p className="rounded-xl border bg-accent p-4 text-sm text-accent-foreground">
        Turn images into one free PDF, one image per page. Reorder photos and adjust pages before
        downloading. Your images stay on your device.
      </p>
      <PhotoCollection collection={collection} title={`Add images to use ${tool.name}`} />
      <SettingsPanel title="PDF settings">
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="space-y-2">
            <Label htmlFor="pdf-paper">Page size</Label>
            <Select
              value={options.paper}
              onValueChange={(v) => update({ paper: v as PdfOptions["paper"] })}
            >
              <SelectTrigger id="pdf-paper">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="a4">A4</SelectItem>
                <SelectItem value="letter">US Letter</SelectItem>
                <SelectItem value="image">Fit image size (96 DPI)</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="pdf-orientation">Orientation</Label>
            <Select
              value={options.orientation}
              disabled={options.paper === "image"}
              onValueChange={(v) => update({ orientation: v as PdfOptions["orientation"] })}
            >
              <SelectTrigger id="pdf-orientation">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="portrait">Portrait</SelectItem>
                <SelectItem value="landscape">Landscape</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="pdf-margin">Margin (mm)</Label>
            <Input
              id="pdf-margin"
              type="number"
              min={0}
              max={30}
              value={options.margin}
              onChange={(e) => update({ margin: Number(e.target.value) })}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="pdf-fit">Image fit</Label>
            <Select
              value={options.fit}
              onValueChange={(v) => update({ fit: v as PdfOptions["fit"] })}
            >
              <SelectTrigger id="pdf-fit">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="contain">Fit whole image</SelectItem>
                <SelectItem value="cover">Fill page area (crop edges)</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
        <p className="text-xs text-muted-foreground">
          Transparent areas become white. Images are fitted within 1600 px and embedded as
          high-quality JPG for smaller PDFs. Image-sized pages use working dimensions at 96 DPI and
          ignore orientation.
        </p>
      </SettingsPanel>
      <SettingsPanel title="PDF preview">
        {photos.length > 1 && (
          <div className="space-y-2">
            <Label htmlFor="pdf-preview-page">Preview page</Label>
            <Select
              value={String(Math.min(pageIndex, photos.length - 1))}
              onValueChange={(v) => setPageIndex(Number(v))}
            >
              <SelectTrigger id="pdf-preview-page">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {photos.map((p, i) => (
                  <SelectItem key={p.id} value={String(i)}>
                    Page {i + 1}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        )}
        {result ? (
          <img
            src={result.preview}
            alt="PDF page preview"
            width={result.width}
            height={result.height}
            className="mx-auto h-auto max-h-[40rem] w-full max-w-xl rounded-lg border object-contain"
          />
        ) : (
          <div className="flex min-h-64 items-center justify-center rounded-xl border bg-muted p-5 text-sm text-muted-foreground">
            {busy ? "Preparing your PDF…" : "Add images to see your PDF."}
          </div>
        )}
        <ToolStatus success={!busy && !!result && !error}>
          {busy
            ? "Preparing your PDF…"
            : result
              ? `PDF ready · ${photos.length} ${photos.length === 1 ? "page" : "pages"} · ${sizeLabel(result.size)}`
              : "Your PDF appears automatically."}
        </ToolStatus>
        {error && (
          <p role="alert" className="text-sm text-destructive">
            {error}
          </p>
        )}
        <DownloadButton
          label="Download PDF"
          href={busy || opening ? undefined : result?.href}
          fileName="images.pdf"
        />
        <RestartButton onRestart={reset} disabled={opening}>
          Create another PDF
        </RestartButton>
      </SettingsPanel>
    </ToolWorkspace>
  );
}
