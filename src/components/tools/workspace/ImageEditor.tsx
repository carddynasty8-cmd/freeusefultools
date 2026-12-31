import { ToolStatus } from "@/components/tools/workspace/ToolStatus";
import { BatchImageExport } from "@/components/premium/BatchImageExport";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { DownloadButton, RestartButton, SettingsPanel, ToolWorkspace, UploadArea } from ".";
import { openLocalImage, type LocalImage } from "./image-file";
import { encodeCanvas, extension, sizeLabel, type OutputFormat } from "../image-compressor/engine";

/** Local intake with cancellation and the same phone-provider fallbacks as other tools. */
export function useEditorImage() {
  const [image, setImage] = useState<LocalImage | null>(null);
  const [preview, setPreview] = useState("");
  const [opening, setOpening] = useState(false);
  const [error, setError] = useState("");
  const pick = useRef(0);
  const url = useRef("");
  function reset() {
    pick.current++;
    if (url.current) URL.revokeObjectURL(url.current);
    url.current = "";
    setImage(null);
    setPreview("");
    setError("");
    setOpening(false);
  }
  useEffect(
    () => () => {
      pick.current++;
      if (url.current) URL.revokeObjectURL(url.current);
    },
    [],
  );
  async function upload(files: File[]) {
    const file = files[0];
    if (!file) return;
    reset();
    const token = pick.current;
    setOpening(true);
    try {
      const opened = await openLocalImage(file);
      const blob = await encodeCanvas(opened.canvas, "png", 1);
      if (pick.current !== token) return;
      url.current = URL.createObjectURL(blob);
      setPreview(url.current);
      setImage(opened);
    } catch (e) {
      if (pick.current === token)
        setError(e instanceof Error ? e.message : "This image could not be opened.");
    } finally {
      if (pick.current === token) setOpening(false);
    }
  }
  return { image, preview, opening, error, upload, reset };
}
export type EditorImageState = ReturnType<typeof useEditorImage>;

/** Automatic export uses its own pixels, never the comparison or editing display. */
export function ImageEditor({
  state,
  draw,
  children,
  downloadLabel,
  restartLabel,
  intro,
  ready = true,
  batchSettingsKey,
  batchDraw,
}: {
  state: EditorImageState;
  draw: (image: LocalImage) => HTMLCanvasElement;
  children: ReactNode;
  downloadLabel: string;
  restartLabel: string;
  intro: string;
  ready?: boolean;
  batchSettingsKey?: string;
  batchDraw?: (image: LocalImage) => HTMLCanvasElement;
}) {
  const { image, upload, opening, error, reset } = state;
  const [format, setFormat] = useState<OutputFormat>("png");
  const [quality, setQuality] = useState(90);
  const [result, setResult] = useState<{
    href: string;
    width: number;
    height: number;
    size: number;
  } | null>(null);
  const [busy, setBusy] = useState(false);
  const [exportError, setExportError] = useState("");
  const filesInput = useRef<HTMLInputElement>(null);
  const url = useRef("");
  const run = useRef(0);
  useEffect(
    () => () => {
      run.current++;
      if (url.current) URL.revokeObjectURL(url.current);
    },
    [],
  );
  useEffect(() => {
    const token = ++run.current;
    setResult(null);
    setExportError("");
    if (url.current) URL.revokeObjectURL(url.current);
    url.current = "";
    if (!image || !ready) {
      setBusy(false);
      return;
    }
    setBusy(true);
    const timer = setTimeout(async () => {
      try {
        const canvas = draw(image);
        if (format === "jpeg") {
          const ctx = canvas.getContext("2d");
          if (!ctx) throw new Error("Your browser could not prepare the image.");
          ctx.globalCompositeOperation = "destination-over";
          ctx.fillStyle = "#ffffff";
          ctx.fillRect(0, 0, canvas.width, canvas.height);
          ctx.globalCompositeOperation = "source-over";
        }
        const blob = await encodeCanvas(canvas, format, quality / 100);
        if (token !== run.current) return;
        url.current = URL.createObjectURL(blob);
        setResult({
          href: url.current,
          width: canvas.width,
          height: canvas.height,
          size: blob.size,
        });
      } catch (e) {
        if (token === run.current)
          setExportError(e instanceof Error ? e.message : "Could not prepare the download.");
      } finally {
        if (token === run.current) setBusy(false);
      }
    }, 250);
    return () => {
      clearTimeout(timer);
      run.current++;
    };
  }, [image, draw, format, quality, ready]);
  return (
    <div className="space-y-4">
      <p className="rounded-xl border bg-accent p-4 text-sm text-accent-foreground">
        {intro} Your image stays on your device.
      </p>
      <input
        ref={filesInput}
        type="file"
        aria-label="Pick from Files"
        className="sr-only"
        tabIndex={-1}
        onChange={(e) => void upload(Array.from(e.target.files ?? []))}
      />
      {(error || exportError) && (
        <div
          role="alert"
          className="space-y-3 rounded-xl border border-destructive p-4 text-sm text-destructive"
        >
          <p>{error || exportError}</p>
          {!image && (
            <Button
              variant="outline"
              onClick={() => {
                if (filesInput.current) filesInput.current.value = "";
                filesInput.current?.click();
              }}
            >
              Pick from Files instead
            </Button>
          )}
        </div>
      )}
      <ToolWorkspace>
        <div hidden={!!image}>
          <UploadArea
            accept="image/*"
            disabled={opening}
            onFiles={(files) => void upload(files)}
            title={opening ? "Opening image…" : "Add an image to get started"}
            hint="JPG, PNG or WebP · Up to 20 MB · Large photos are reduced to 4 megapixels"
          />
        </div>
        {image && (
          <>
            {(image.originalWidth !== image.canvas.width ||
              image.originalHeight !== image.canvas.height) && (
              <p role="status" className="text-sm text-muted-foreground">
                Large photo reduced from {image.originalWidth} × {image.originalHeight} to{" "}
                {image.canvas.width} × {image.canvas.height} px. Crops and exports use this working
                image.
              </p>
            )}
            {children}
            <SettingsPanel title="Download settings">
              <div className="grid gap-5 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="editor-format">Output format</Label>
                  <Select value={format} onValueChange={(v) => setFormat(v as OutputFormat)}>
                    <SelectTrigger id="editor-format" aria-label="Output format">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="png">PNG</SelectItem>
                      <SelectItem value="jpeg">JPG</SelectItem>
                      <SelectItem value="webp">WebP</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                {format !== "png" && (
                  <div className="space-y-3">
                    <p className="text-sm font-medium">Quality: {quality}%</p>
                    <Slider
                      aria-label="Quality"
                      value={[quality]}
                      min={5}
                      max={100}
                      step={1}
                      onValueChange={(v) => setQuality(v[0] ?? 90)}
                    />
                  </div>
                )}
              </div>
              <p className="text-xs text-muted-foreground">
                PNG and WebP preserve transparency. JPG fills transparent areas with white. PNG is
                lossless.
              </p>
            </SettingsPanel>
            <section aria-label="Result" className="min-w-0 rounded-2xl border bg-card p-5">
              <h2 className="font-sans text-sm font-semibold">Result</h2>
              <ToolStatus success={!busy && !!result && !error} className="mt-2">
                {busy
                  ? "Updating preview…"
                  : result
                    ? `${result.width} × ${result.height} px · ${sizeLabel(result.size)}`
                    : "Adjust the settings to prepare your result."}
              </ToolStatus>
              {result && (
                <img
                  src={result.href}
                  alt="Edited result"
                  width={result.width}
                  height={result.height}
                  loading="lazy"
                  className="mt-4 h-auto max-h-96 w-full rounded-xl object-contain"
                />
              )}
              <div className="mt-4 flex flex-col gap-2">
                <DownloadButton
                  href={busy ? undefined : result?.href}
                  fileName={`${image.name}-edited.${extension(format)}`}
                  label={downloadLabel}
                />
                <RestartButton variant="outline" size="lg" onRestart={reset}>
                  {restartLabel}
                </RestartButton>
              </div>
            </section>
          </>
        )}
      </ToolWorkspace>
      {batchSettingsKey !== undefined && (
        <BatchImageExport
          settingsKey={JSON.stringify([batchSettingsKey, format, quality, ready])}
          transform={async (local) => {
            if (!ready)
              throw new Error("Choose an image above and finish the tool settings first.");
            const canvas = (batchDraw ?? draw)(local);
            try {
              if (format === "jpeg") {
                const ctx = canvas.getContext("2d");
                if (!ctx) throw new Error("Your browser could not prepare the image.");
                ctx.globalCompositeOperation = "destination-over";
                ctx.fillStyle = "#ffffff";
                ctx.fillRect(0, 0, canvas.width, canvas.height);
                ctx.globalCompositeOperation = "source-over";
              }
              return {
                blob: await encodeCanvas(canvas, format, quality / 100),
                name: `${local.name}-edited.${extension(format)}`,
              };
            } finally {
              if (canvas !== local.canvas) {
                canvas.width = 1;
                canvas.height = 1;
              }
            }
          }}
        />
      )}
    </div>
  );
}
