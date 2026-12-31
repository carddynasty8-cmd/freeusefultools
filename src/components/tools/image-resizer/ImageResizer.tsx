import { BatchImageExport } from "@/components/premium/BatchImageExport";
import { PremiumExtras } from "@/components/premium/PremiumExtras";
import { usePremiumStatus } from "@/lib/premium";
import { imageLimits } from "@/lib/premium-features";
import { ToolStatus } from "@/components/tools/workspace/ToolStatus";
import { useEffect, useRef, useState } from "react";
import type { Tool } from "@/types/tool";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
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
import { openLocalImage, type LocalImage } from "../workspace/image-file";
import { encodeCanvas, extension, sizeLabel, type OutputFormat } from "../image-compressor/engine";
import {
  linkedDimensions,
  percentageDimensions,
  presetDimensions,
  validateDimensions,
} from "./engine";

interface Result {
  href: string;
  width: number;
  height: number;
  format: OutputFormat;
  size: number;
}
export function ImageResizer({ tool }: { tool: Tool }) {
  const limits = imageLimits(usePremiumStatus() === "active");
  const [image, setImage] = useState<LocalImage | null>(null);
  const [originalUrl, setOriginalUrl] = useState("");
  const [result, setResult] = useState<Result | null>(null);
  const [width, setWidth] = useState("");
  const [height, setHeight] = useState("");
  const [percent, setPercent] = useState("100");
  const [mode, setMode] = useState("pixels");
  const [locked, setLocked] = useState(true);
  const [format, setFormat] = useState<OutputFormat>("jpeg");
  const [quality, setQuality] = useState(90);
  const [opening, setOpening] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const filesInput = useRef<HTMLInputElement>(null);
  const pick = useRef(0);
  const run = useRef(0);
  const urls = useRef({ original: "", result: "" });
  function clearUrls() {
    if (urls.current.original) URL.revokeObjectURL(urls.current.original);
    if (urls.current.result) URL.revokeObjectURL(urls.current.result);
    urls.current = { original: "", result: "" };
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
      const preview = await encodeCanvas(opened.canvas, "png", 1);
      if (token !== pick.current) return;
      const url = URL.createObjectURL(preview);
      urls.current.original = url;
      setOriginalUrl(url);
      setFormat(opened.format);
      setWidth(String(opened.canvas.width));
      setHeight(String(opened.canvas.height));
      setPercent("100");
      setMode("pixels");
      setLocked(true);
      setImage(opened);
    } catch (e) {
      if (token === pick.current)
        setError(e instanceof Error ? e.message : "This image could not be opened.");
    } finally {
      if (token === pick.current) setOpening(false);
    }
  }
  function changeDimension(side: "width" | "height", value: string) {
    if (side === "width") setWidth(value);
    else setHeight(value);
    if (image && locked && Number(value) >= 1 && Number.isFinite(Number(value))) {
      const next = linkedDimensions(image.canvas, side, Number(value));
      if (side === "width") setHeight(String(next.height));
      else setWidth(String(next.width));
    }
  }
  function toggleLock(value: boolean) {
    setLocked(value);
    if (value && image && Number(width) >= 1)
      setHeight(String(linkedDimensions(image.canvas, "width", Number(width)).height));
  }
  function preset(longest: number) {
    if (!image) return;
    const next = presetDimensions(image.canvas, longest);
    setWidth(String(next.width));
    setHeight(String(next.height));
    setMode("pixels");
    setLocked(true);
  }
  useEffect(() => {
    const token = ++run.current;
    if (!image) return;
    setBusy(true);
    setError("");
    const timer = setTimeout(async () => {
      try {
        const dimensions =
          mode === "percent"
            ? percentageDimensions(image.canvas, Number(percent), limits.maxPixels)
            : validateDimensions(Number(width), Number(height), limits.maxPixels);
        const canvas = document.createElement("canvas");
        canvas.width = dimensions.width;
        canvas.height = dimensions.height;
        const context = canvas.getContext("2d");
        if (!context) throw new Error("Your browser could not prepare the resized image.");
        if (format === "jpeg") {
          context.fillStyle = "#ffffff";
          context.fillRect(0, 0, canvas.width, canvas.height);
        }
        context.imageSmoothingQuality = "high";
        context.drawImage(image.canvas, 0, 0, canvas.width, canvas.height);
        const blob = await encodeCanvas(canvas, format, quality / 100);
        if (token !== run.current) return;
        if (urls.current.result) URL.revokeObjectURL(urls.current.result);
        const href = URL.createObjectURL(blob);
        urls.current.result = href;
        setResult({ href, width: canvas.width, height: canvas.height, format, size: blob.size });
      } catch (e) {
        if (token === run.current) {
          setResult(null);
          setError(e instanceof Error ? e.message : "Resizing failed. Try a smaller image.");
        }
      } finally {
        if (token === run.current) setBusy(false);
      }
    }, 250);
    return () => {
      clearTimeout(timer);
      run.current++;
    };
  }, [image, width, height, percent, mode, format, quality, limits]);
  return (
    <div className="space-y-4">
      <p className="rounded-xl border bg-accent p-4 text-sm text-accent-foreground">
        Change your image size and the preview updates automatically. Your images stay on your
        device.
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
        <PremiumExtras>
          Open images up to 40 MB and work at up to 12 megapixels. Free limits remain 20 MB and 4
          megapixels. To use the higher resolution, activate your code and pick the image again.
        </PremiumExtras>
        <div hidden={!!image}>
          <UploadArea
            accept="image/*"
            onFiles={(files) => void upload(files)}
            disabled={opening}
            title={opening ? "Opening image…" : `Add an image to use ${tool.name}`}
            hint={`JPG, PNG or WebP · Up to ${limits.maxBytes / 1024 / 1024} MB · ${limits.maxPixels / 1_000_000} megapixels`}
          />
        </div>
        {image && (
          <>
            <SettingsPanel title="Resize settings">
              <div className="grid gap-5 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="resize-mode">Resize by</Label>
                  <Select value={mode} onValueChange={setMode}>
                    <SelectTrigger id="resize-mode" aria-label="Resize by">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="pixels">Pixels</SelectItem>
                      <SelectItem value="percent">Percentage</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="resize-format">Output format</Label>
                  <Select value={format} onValueChange={(v) => setFormat(v as OutputFormat)}>
                    <SelectTrigger id="resize-format" aria-label="Output format">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="jpeg">JPG</SelectItem>
                      <SelectItem value="png">PNG</SelectItem>
                      <SelectItem value="webp">WebP</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                {mode === "pixels" ? (
                  <>
                    <div className="space-y-2">
                      <Label htmlFor="resize-width">Width (px)</Label>
                      <Input
                        id="resize-width"
                        type="number"
                        min={1}
                        step={1}
                        value={width}
                        onChange={(event) => changeDimension("width", event.target.value)}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="resize-height">Height (px)</Label>
                      <Input
                        id="resize-height"
                        type="number"
                        min={1}
                        step={1}
                        value={height}
                        onChange={(event) => changeDimension("height", event.target.value)}
                      />
                    </div>
                    <label className="flex items-center justify-between gap-3 text-sm font-medium">
                      Lock aspect ratio
                      <Switch
                        aria-label="Lock aspect ratio"
                        checked={locked}
                        onCheckedChange={toggleLock}
                      />
                    </label>
                  </>
                ) : (
                  <div className="space-y-2">
                    <Label htmlFor="resize-percentage">Scale (%)</Label>
                    <Input
                      id="resize-percentage"
                      type="number"
                      min={0.01}
                      max={200}
                      step="any"
                      value={percent}
                      onChange={(event) => setPercent(event.target.value)}
                    />
                    <p className="text-xs text-muted-foreground">
                      100% is the working image size. Up to 200%; larger images may look softer.
                    </p>
                  </div>
                )}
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
              <div className="space-y-2">
                <p className="text-sm font-medium">Quick sizes (longest side)</p>
                <div className="flex flex-wrap gap-2">
                  {[640, 1280, 1920].map((size) => (
                    <Button key={size} variant="outline" size="sm" onClick={() => preset(size)}>
                      {size} px
                    </Button>
                  ))}
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setWidth(String(image.canvas.width));
                      setHeight(String(image.canvas.height));
                      setPercent("100");
                      setMode("pixels");
                      setLocked(true);
                    }}
                  >
                    Original working size
                  </Button>
                </div>
              </div>
              <p className="text-xs text-muted-foreground">
                Presets keep proportions and never enlarge the image. Unlock the aspect ratio only
                if you want stretching. Output is limited to {limits.maxPixels / 1_000_000}{" "}
                megapixels and 8192 pixels per side. PNG and WebP keep transparency; JPG uses a
                white background.
              </p>
            </SettingsPanel>
            {image.canvas.width !== image.originalWidth && (
              <p role="status" className="text-sm text-muted-foreground">
                Large photo reduced from {image.originalWidth} × {image.originalHeight} to a working
                size of {image.canvas.width} × {image.canvas.height} px. Pixel and percentage
                settings use this working size.
              </p>
            )}
            <div className="grid gap-4 md:grid-cols-2">
              <section aria-label="Original" className="min-w-0 rounded-2xl border bg-card p-5">
                <h2 className="font-sans text-sm font-semibold">Original</h2>
                <p className="mt-2 text-sm text-muted-foreground">
                  {image.originalWidth} × {image.originalHeight} px ·{" "}
                  {sizeLabel(image.original.size)}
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
                aria-label="Resized result"
                className="min-w-0 rounded-2xl border bg-card p-5"
              >
                <h2 className="font-sans text-sm font-semibold">Resized result</h2>
                <ToolStatus success={!busy && !!result && !error} className="mt-2">
                  {busy
                    ? "Resizing…"
                    : result
                      ? `${result.width} × ${result.height} px · ${sizeLabel(result.size)} · ${extension(result.format).toUpperCase()}`
                      : "Preparing your result…"}
                </ToolStatus>
                {result && (
                  <img
                    src={result.href}
                    alt="Resized image"
                    width={result.width}
                    height={result.height}
                    className="mt-4 h-auto max-h-96 w-full rounded-xl object-contain"
                  />
                )}
                <div className="mt-4 flex flex-col gap-2">
                  <DownloadButton
                    href={busy ? undefined : result?.href}
                    fileName={`${image.name}-resized-${result?.width ?? width}x${result?.height ?? height}.${extension(result?.format ?? format)}`}
                    label="Download resized image"
                  />
                  <RestartButton variant="outline" size="lg" onRestart={reset}>
                    Resize another image
                  </RestartButton>
                </div>
              </section>
            </div>
          </>
        )}
        <BatchImageExport
          fileName="resized-images.zip"
          settingsKey={JSON.stringify([width, height, percent, mode, format, quality])}
          transform={async (item) => {
            const size =
              mode === "percent"
                ? percentageDimensions(item.canvas, Number(percent), limits.maxPixels)
                : validateDimensions(Number(width), Number(height), limits.maxPixels);
            const canvas = document.createElement("canvas");
            canvas.width = size.width;
            canvas.height = size.height;
            const ctx = canvas.getContext("2d");
            if (!ctx) throw new Error("Could not resize the batch.");
            if (format === "jpeg") {
              ctx.fillStyle = "#ffffff";
              ctx.fillRect(0, 0, size.width, size.height);
            }
            ctx.imageSmoothingQuality = "high";
            ctx.drawImage(item.canvas, 0, 0, size.width, size.height);
            try {
              return {
                blob: await encodeCanvas(canvas, format, quality / 100),
                name: `${item.name}-resized.${extension(format)}`,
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
