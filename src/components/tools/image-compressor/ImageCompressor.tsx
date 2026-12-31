import { BatchImageExport } from "@/components/premium/BatchImageExport";
import { PremiumExtras } from "@/components/premium/PremiumExtras";
import { usePremiumStatus } from "@/lib/premium";
import { imageLimits } from "@/lib/premium-features";
import { ToolStatus } from "@/components/tools/workspace/ToolStatus";
import { useEffect, useRef, useState } from "react";
import type { Tool } from "@/types/tool";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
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
import { openLocalImage, type LocalImage } from "../workspace/image-file";
import {
  encodeCanvas,
  encodeForTarget,
  extension,
  savingsPercent,
  sizeLabel,
  smallerFile,
  type OutputFormat,
} from "./engine";

interface Result {
  href: string;
  blob: Blob;
  format: OutputFormat;
  width: number;
  height: number;
}
export function ImageCompressor({ tool }: { tool: Tool }) {
  const limits = imageLimits(usePremiumStatus() === "active");
  const [image, setImage] = useState<LocalImage | null>(null);
  const [originalUrl, setOriginalUrl] = useState("");
  const [result, setResult] = useState<Result | null>(null);
  const [format, setFormat] = useState<OutputFormat>("jpeg");
  const [quality, setQuality] = useState(80);
  const [scale, setScale] = useState(100);
  const [mode, setMode] = useState("quality");
  const [target, setTarget] = useState("500");
  const [busy, setBusy] = useState(false);
  const [opening, setOpening] = useState(false);
  const [error, setError] = useState("");
  const filesInput = useRef<HTMLInputElement>(null);
  const pick = useRef(0);
  const run = useRef(0);
  const urls = useRef<string[]>([]);
  const resultUrl = useRef("");
  function clearUrls() {
    for (const url of urls.current) URL.revokeObjectURL(url);
    urls.current = [];
    if (resultUrl.current) URL.revokeObjectURL(resultUrl.current);
    resultUrl.current = "";
  }
  useEffect(
    () => () => {
      pick.current++;
      run.current++;
      clearUrls();
    },
    [],
  );
  function reset() {
    pick.current++;
    run.current++;
    clearUrls();
    setImage(null);
    setResult(null);
    setOriginalUrl("");
    setError("");
    setBusy(false);
    setOpening(false);
  }
  async function upload(files: File[]) {
    const file = files[0];
    if (!file) return;
    reset();
    const token = pick.current;
    setOpening(true);
    try {
      const opened = await openLocalImage(file, limits);
      if (token !== pick.current) return;
      // Preview the browser-sized original so large phone photos don't decode twice.
      const preview = await encodeCanvas(opened.canvas, "png", 1);
      if (token !== pick.current) return;
      const url = URL.createObjectURL(preview);
      urls.current.push(url);
      setOriginalUrl(url);
      setFormat(opened.format);
      setImage(opened);
    } catch (e) {
      if (token === pick.current)
        setError(e instanceof Error ? e.message : "This image could not be opened.");
    } finally {
      if (token === pick.current) setOpening(false);
    }
  }
  useEffect(() => {
    const token = ++run.current;
    if (!image) return;
    setBusy(true);
    setError("");
    const timer = setTimeout(async () => {
      try {
        const targetBytes = Number(target) * 1024;
        if (
          mode === "target" &&
          format !== "png" &&
          (!Number.isFinite(targetBytes) || targetBytes < 1024)
        ) {
          throw new Error("Enter a target size of at least 1 KB.");
        }
        const canvas = document.createElement("canvas");
        canvas.width = Math.max(1, Math.round((image.canvas.width * scale) / 100));
        canvas.height = Math.max(1, Math.round((image.canvas.height * scale) / 100));
        const context = canvas.getContext("2d");
        if (!context) throw new Error("Your browser could not prepare the result.");
        // JPEG has no alpha: use white rather than silently turning transparent areas black.
        if (format === "jpeg") {
          context.fillStyle = "#ffffff";
          context.fillRect(0, 0, canvas.width, canvas.height);
        }
        context.imageSmoothingQuality = "high";
        context.drawImage(image.canvas, 0, 0, canvas.width, canvas.height);
        const encode = (q: number) => encodeCanvas(canvas, format, q);
        const encoded =
          mode === "target" && format !== "png"
            ? await encodeForTarget(encode, targetBytes)
            : await encode(quality / 100);
        if (token !== run.current) return;
        const blob = smallerFile(
          image.original,
          encoded,
          format === image.format &&
            canvas.width === image.originalWidth &&
            canvas.height === image.originalHeight,
        );
        if (resultUrl.current) URL.revokeObjectURL(resultUrl.current);
        const href = URL.createObjectURL(blob);
        resultUrl.current = href;
        setResult({ href, blob, format, width: canvas.width, height: canvas.height });
      } catch (e) {
        if (token === run.current) {
          setResult(null);
          setError(e instanceof Error ? e.message : "Compression failed. Try another image.");
        }
      } finally {
        if (token === run.current) setBusy(false);
      }
    }, 250);
    return () => {
      clearTimeout(timer);
      run.current++;
    };
  }, [image, format, quality, scale, mode, target]);
  const targetMissed =
    result && mode === "target" && format !== "png" && result.blob.size > Number(target) * 1024;
  return (
    <div className="space-y-4">
      <p className="rounded-xl border bg-accent p-4 text-sm text-accent-foreground">
        Pick a photo and compression starts automatically. Your images stay on your device.
      </p>
      <input
        ref={filesInput}
        type="file"
        aria-label="Pick from Files"
        className="sr-only"
        tabIndex={-1}
        onChange={(event) => void upload(Array.from(event.target.files ?? []))}
      />
      {error && (
        <div
          role="alert"
          className="space-y-3 rounded-xl border border-destructive p-4 text-sm text-destructive"
        >
          <p>{error}</p>
          <Button
            variant="outline"
            onClick={() => {
              if (filesInput.current) filesInput.current.value = "";
              filesInput.current?.click();
            }}
          >
            Pick from Files instead
          </Button>
        </div>
      )}
      <ToolWorkspace>
        <PremiumExtras>
          Open images up to 40 MB and work at up to 12 megapixels. Free limits remain 20 MB and 4
          megapixels. To use the higher resolution, activate your code and pick the image again.
        </PremiumExtras>
        {/* Keep the picker mounted while opening: removing it can withdraw phone file access. */}
        <div hidden={!!image}>
          <UploadArea
            accept="image/*"
            onFiles={(files) => void upload(files)}
            disabled={opening}
            title={
              opening
                ? "Opening image…"
                : `Add an image to ${tool.name.toLowerCase().replace("image compressor", "compress")}`
            }
            hint={`JPG, PNG or WebP · Up to ${limits.maxBytes / 1024 / 1024} MB · ${limits.maxPixels / 1_000_000} megapixels`}
          />
        </div>
        {image && (
          <>
            <SettingsPanel title="Compression settings">
              <div className="grid gap-5 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="compression-format">Output format</Label>
                  <Select value={format} onValueChange={(v) => setFormat(v as OutputFormat)}>
                    <SelectTrigger id="compression-format" aria-label="Output format">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="jpeg">JPG</SelectItem>
                      <SelectItem value="webp">WebP</SelectItem>
                      <SelectItem value="png">PNG</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                {format !== "png" && (
                  <div className="space-y-2">
                    <Label htmlFor="compression-mode">Compression mode</Label>
                    <Select value={mode} onValueChange={setMode}>
                      <SelectTrigger id="compression-mode" aria-label="Compression mode">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="quality">Quality</SelectItem>
                        <SelectItem value="target">Target file size</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                )}
                {format !== "png" &&
                  (mode === "quality" ? (
                    <div className="space-y-3">
                      <p className="text-sm font-medium">Quality: {quality}%</p>
                      <Slider
                        aria-label="Quality"
                        value={[quality]}
                        min={5}
                        max={100}
                        step={1}
                        onValueChange={(v) => setQuality(v[0] ?? 80)}
                      />
                    </div>
                  ) : (
                    <div className="space-y-2">
                      <Label htmlFor="compression-target">Target size (KB)</Label>
                      <Input
                        id="compression-target"
                        type="number"
                        min={1}
                        value={target}
                        onChange={(event) => setTarget(event.target.value)}
                      />
                    </div>
                  ))}
                <div className="space-y-3">
                  <p className="text-sm font-medium">Image dimensions: {scale}%</p>
                  <Slider
                    aria-label="Image dimensions"
                    value={[scale]}
                    min={10}
                    max={100}
                    step={5}
                    onValueChange={(v) => setScale(v[0] ?? 100)}
                  />
                </div>
              </div>
              <p className="text-xs text-muted-foreground">
                Settings apply automatically. JPG uses a white background for transparent images.
                WebP and PNG preserve transparency. PNG has no quality setting; reduce dimensions or
                choose WebP for smaller files.
              </p>
            </SettingsPanel>
            {image.canvas.width !== image.originalWidth && (
              <p role="status" className="text-sm text-muted-foreground">
                Large photo reduced from {image.originalWidth} × {image.originalHeight} to{" "}
                {image.canvas.width} × {image.canvas.height} px to keep your phone running smoothly.
              </p>
            )}
            <div className="grid gap-4 md:grid-cols-2">
              <section aria-label="Original" className="min-w-0 rounded-2xl border bg-card p-5">
                <h2 className="font-sans text-sm font-semibold">Original</h2>
                <p className="mt-2 text-sm text-muted-foreground">
                  {sizeLabel(image.original.size)} · {image.originalWidth} × {image.originalHeight}{" "}
                  px
                </p>
                <img
                  src={originalUrl}
                  alt="Original image"
                  width={image.canvas.width}
                  height={image.canvas.height}
                  className="mt-4 h-auto max-h-96 w-full rounded-xl object-contain"
                />
              </section>
              <section
                aria-label="Compressed result"
                className="min-w-0 rounded-2xl border bg-card p-5"
              >
                <h2 className="font-sans text-sm font-semibold">Compressed result</h2>
                <ToolStatus success={!busy && !!result && !error} className="mt-2">
                  {busy
                    ? "Compressing…"
                    : result
                      ? `${sizeLabel(result.blob.size)} · ${result.width} × ${result.height} px · ${extension(result.format).toUpperCase()}`
                      : "Preparing your result…"}
                </ToolStatus>
                {result && (
                  <>
                    <p className="mt-2 text-sm font-semibold text-primary">
                      {result.blob.size < image.original.size
                        ? `${savingsPercent(image.original.size, result.blob.size)}% smaller · Saved ${sizeLabel(image.original.size - result.blob.size)}`
                        : result.blob.size === image.original.size
                          ? "Already optimized — original file kept."
                          : "This format is larger. Try WebP, lower quality, or smaller dimensions."}
                    </p>
                    <img
                      src={result.href}
                      alt="Compressed image"
                      width={result.width}
                      height={result.height}
                      className="mt-4 h-auto max-h-96 w-full rounded-xl object-contain"
                    />
                  </>
                )}
                {targetMissed && !busy && (
                  <p className="mt-3 text-sm text-muted-foreground">
                    The target could not be reached at these dimensions. Reduce image dimensions or
                    try WebP.
                  </p>
                )}
                <div className="mt-4 flex flex-col gap-2">
                  <DownloadButton
                    href={busy ? undefined : result?.href}
                    fileName={`${image.name}-compressed.${extension(result?.format ?? format)}`}
                    label="Download compressed image"
                  />
                  <RestartButton variant="outline" size="lg" onRestart={reset}>
                    Compress another image
                  </RestartButton>
                </div>
              </section>
            </div>
          </>
        )}
        <BatchImageExport
          fileName="compressed-images.zip"
          settingsKey={JSON.stringify([format, quality, scale, mode, target])}
          transform={async (item) => {
            const targetBytes = Number(target) * 1024;
            if (
              mode === "target" &&
              format !== "png" &&
              (!Number.isFinite(targetBytes) || targetBytes < 1024)
            )
              throw new Error("Enter a target size of at least 1 KB.");
            const canvas = document.createElement("canvas");
            canvas.width = Math.max(1, Math.round((item.canvas.width * scale) / 100));
            canvas.height = Math.max(1, Math.round((item.canvas.height * scale) / 100));
            const ctx = canvas.getContext("2d");
            if (!ctx) throw new Error("Could not compress the batch.");
            if (format === "jpeg") {
              ctx.fillStyle = "#ffffff";
              ctx.fillRect(0, 0, canvas.width, canvas.height);
            }
            ctx.imageSmoothingQuality = "high";
            ctx.drawImage(item.canvas, 0, 0, canvas.width, canvas.height);
            try {
              const encode = (q: number) => encodeCanvas(canvas, format, q);
              const encoded =
                mode === "target" && format !== "png"
                  ? await encodeForTarget(encode, targetBytes)
                  : await encode(quality / 100);
              return {
                blob: smallerFile(
                  item.original,
                  encoded,
                  format === item.format &&
                    canvas.width === item.originalWidth &&
                    canvas.height === item.originalHeight,
                ),
                name: `${item.name}-compressed.${extension(format)}`,
              };
            } finally {
              canvas.width = 1;
              canvas.height = 1;
            }
          }}
        />
      </ToolWorkspace>
    </div>
  );
}
