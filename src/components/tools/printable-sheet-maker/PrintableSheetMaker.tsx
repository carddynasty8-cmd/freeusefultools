import { ToolStatus } from "@/components/tools/workspace/ToolStatus";
import { useEffect, useState } from "react";
import type { Tool } from "@/types/tool";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { DownloadButton, RestartButton, SettingsPanel, ToolWorkspace } from "../workspace";
import { PhotoCollection, usePhotoCollection } from "../workspace/PhotoCollection";
import {
  DEFAULT_SHEET,
  PAPERS,
  drawSheet,
  expandCopies,
  sheetPdf,
  sheetPng,
  type SheetOptions,
  type Paper,
} from "../sticker-sheet-maker/engine";
const DEFAULT_PRINTABLE: SheetOptions = {
  ...DEFAULT_SHEET,
  border: 0,
  shape: "rectangle",
  guides: false,
  transparent: false,
};
export function PrintableSheetMaker({ tool }: { tool: Tool }) {
  const collection = usePhotoCollection(12, false, 800),
    { photos, opening } = collection;
  const [options, setOptions] = useState(DEFAULT_PRINTABLE),
    [copies, setCopies] = useState<Record<number, number>>({}),
    [result, setResult] = useState<{ png: string; pdf: string; width: number; height: number }>(),
    [busy, setBusy] = useState(false),
    [error, setError] = useState("");
  const update = (patch: Partial<SheetOptions>) => setOptions((o) => ({ ...o, ...patch }));
  const count = photos.reduce((sum, p) => sum + (copies[p.id] ?? 1), 0);
  useEffect(() => {
    let cancelled = false;
    const urls: string[] = [];
    setResult(undefined);
    setError("");
    setBusy(photos.length > 0);
    const timer = setTimeout(async () => {
      if (!photos.length) return;
      try {
        const images = expandCopies(
            photos.map((p) => ({ image: p.image, copies: copies[p.id] ?? 1 })),
          ),
          canvas = drawSheet(images, options),
          png = await sheetPng(canvas),
          pdf = await sheetPdf(png, options.paper);
        if (cancelled) return;
        const pngUrl = URL.createObjectURL(png),
          pdfUrl = URL.createObjectURL(pdf);
        urls.push(pngUrl, pdfUrl);
        setResult({ png: pngUrl, pdf: pdfUrl, width: canvas.width, height: canvas.height });
      } catch (e) {
        if (!cancelled)
          setError(e instanceof Error ? e.message : "Could not prepare the printable sheet.");
      } finally {
        if (!cancelled) setBusy(false);
      }
    }, 200);
    return () => {
      cancelled = true;
      clearTimeout(timer);
      urls.forEach((url) => URL.revokeObjectURL(url));
    };
  }, [photos, copies, options]);
  function reset() {
    collection.reset();
    setOptions(DEFAULT_PRINTABLE);
    setCopies({});
    setResult(undefined);
    setError("");
  }
  return (
    <ToolWorkspace>
      <p className="rounded-xl border bg-accent p-4 text-sm text-accent-foreground">
        Use the free {tool.name} to arrange images and copies on A4, US Letter or square paper.
        Download PNG or a print-sized PDF on your device.
      </p>
      <PhotoCollection collection={collection} title={`Add images to use ${tool.name}`} />
      {!!photos.length && (
        <SettingsPanel title="Image copies">
          <div className="grid gap-4 sm:grid-cols-3">
            {photos.map((photo, i) => (
              <div key={photo.id} className="space-y-2">
                <Label htmlFor={`print-copies-${photo.id}`}>Copies of photo {i + 1}</Label>
                <Input
                  id={`print-copies-${photo.id}`}
                  type="number"
                  min={1}
                  max={64}
                  value={copies[photo.id] ?? 1}
                  onChange={(e) => setCopies((c) => ({ ...c, [photo.id]: Number(e.target.value) }))}
                />
              </div>
            ))}
          </div>
        </SettingsPanel>
      )}
      <SettingsPanel title="Print settings">
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="print-paper">Paper size</Label>
            <Select value={options.paper} onValueChange={(v) => update({ paper: v as Paper })}>
              <SelectTrigger id="print-paper">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {Object.entries(PAPERS).map(([key, p]) => (
                  <SelectItem key={key} value={key}>
                    {p.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="print-dpi">Resolution</Label>
            <Select value={String(options.dpi)} onValueChange={(v) => update({ dpi: Number(v) })}>
              <SelectTrigger id="print-dpi">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="150">150 DPI</SelectItem>
                <SelectItem value="96">96 DPI</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          {(
            [
              { key: "columns", label: "Columns", min: 1, max: 8 },
              { key: "rows", label: "Rows", min: 1, max: 8 },
              { key: "margin", label: "Margin (mm)", min: 0, max: 30 },
              { key: "gap", label: "Spacing (mm)", min: 0, max: 20 },
            ] as const
          ).map(({ key, label, min, max }) => (
            <div key={key} className="space-y-2">
              <Label htmlFor={`print-${key}`}>{label}</Label>
              <Input
                id={`print-${key}`}
                type="number"
                min={min}
                max={max}
                value={options[key]}
                onChange={(e) => update({ [key]: Number(e.target.value) })}
              />
            </div>
          ))}
        </div>
        <div className="flex items-center gap-2">
          <Switch
            id="print-guides"
            checked={options.guides}
            onCheckedChange={(guides) => update({ guides })}
          />
          <Label htmlFor="print-guides">Cell guides</Label>
        </div>
        <p className="text-xs text-muted-foreground">
          Images keep their proportions and fit within each cell. Copies fill left to right, top to
          bottom. If the grid is too small, increase rows or columns; images are never silently
          dropped.
        </p>
      </SettingsPanel>
      <SettingsPanel title="Printable sheet preview">
        <p className="text-sm text-muted-foreground">
          {count} images · {options.columns * options.rows} slots
        </p>
        {result && (
          <img
            src={result.png}
            alt="Printable sheet preview"
            width={result.width}
            height={result.height}
            className="mx-auto h-auto max-h-[40rem] w-full max-w-xl rounded-lg border object-contain"
          />
        )}
        <ToolStatus success={!busy && !!result && !error}>
          {busy
            ? "Preparing printable sheet…"
            : result
              ? `Sheet ready · ${result.width} × ${result.height} px`
              : "Add images to see the sheet."}
        </ToolStatus>
        {error && (
          <p role="alert" className="text-sm text-destructive">
            {error}
          </p>
        )}
        <div className="flex flex-wrap gap-2">
          <DownloadButton
            label="Download printable PNG"
            href={busy || opening ? undefined : result?.png}
            fileName="printable-sheet.png"
          />
          <DownloadButton
            label="Download printable PDF"
            href={busy || opening ? undefined : result?.pdf}
            fileName="printable-sheet.pdf"
          />
        </div>
        <RestartButton onRestart={reset} disabled={opening}>
          Create another printable sheet
        </RestartButton>
        <p className="text-xs text-muted-foreground">
          Print PDF at Actual size / 100%, without scaling. Source images are fitted within 800 px.
          Print quality depends on your images and printer.
        </p>
      </SettingsPanel>
    </ToolWorkspace>
  );
}
