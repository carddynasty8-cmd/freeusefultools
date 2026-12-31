import { BatchImageExport } from "@/components/premium/BatchImageExport";
import { PremiumExtras } from "@/components/premium/PremiumExtras";
import { usePremiumStatus } from "@/lib/premium";
import { imageLimits } from "@/lib/premium-features";
import { ToolStatus } from "@/components/tools/workspace/ToolStatus";
import { useEffect, useRef, useState } from "react";
import type { Tool } from "@/types/tool";
import { Button } from "@/components/ui/button";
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
import { convertImage } from "./engine";

interface Result {
  href: string;
  format: OutputFormat;
  size: number;
}

export function PngToJpg({ tool }: { tool: Tool }) {
  return <ImageConverter tool={tool} pngToJpg />;
}
export function PngToWebp({ tool }: { tool: Tool }) {
  return <ImageConverter tool={tool} webp="png" />;
}
export function WebpConverter({ tool }: { tool: Tool }) {
  return <ImageConverter tool={tool} webp="any" />;
}

/**
 * webp="png" is PNG to WEBP (fixed output). webp="any" is the WEBP Converter: WEBP becomes
 * JPG or PNG, and JPG or PNG becomes WEBP.
 */
export function ImageConverter({
  tool,
  pngToJpg = false,
  webp,
}: {
  tool: Tool;
  pngToJpg?: boolean;
  webp?: "png" | "any";
}) {
  const pngOnly = pngToJpg || webp === "png";
  const limits = imageLimits(usePremiumStatus() === "active");
  const [image, setImage] = useState<LocalImage | null>(null);
  const [originalUrl, setOriginalUrl] = useState("");
  const [result, setResult] = useState<Result | null>(null);
  const [format, setFormat] = useState<OutputFormat>(pngToJpg ? "jpeg" : webp ? "webp" : "png");
  const [background, setBackground] = useState("#ffffff");
  const [quality, setQuality] = useState(90);
  const [keepTransparency, setKeepTransparency] = useState(true);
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
      if (pngOnly && opened.format !== "png") throw new Error("Choose a PNG image for this tool.");
      const preview = await encodeCanvas(opened.canvas, "png", 1);
      if (token !== pick.current) return;
      const url = URL.createObjectURL(preview);
      urls.current.original = url;
      setOriginalUrl(url);
      setFormat(
        pngToJpg
          ? "jpeg"
          : webp
            ? opened.format === "webp"
              ? "jpeg"
              : "webp"
            : opened.format === "png"
              ? "webp"
              : "png",
      );
      setBackground("#ffffff");
      setQuality(90);
      setKeepTransparency(true);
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
        const blob = await convertImage(
          image.canvas,
          format,
          quality,
          keepTransparency,
          background,
        );
        if (token !== run.current) return;
        if (urls.current.result) URL.revokeObjectURL(urls.current.result);
        const href = URL.createObjectURL(blob);
        urls.current.result = href;
        setResult({ href, format, size: blob.size });
      } catch (e) {
        if (token === run.current) {
          setResult(null);
          setError(e instanceof Error ? e.message : "Conversion failed. Try another format.");
        }
      } finally {
        if (token === run.current) setBusy(false);
      }
    }, 250);
    return () => {
      clearTimeout(timer);
      run.current++;
    };
  }, [image, format, quality, keepTransparency, background]);

  return (
    <div className="space-y-4">
      <p className="rounded-xl border bg-accent p-4 text-sm text-accent-foreground">
        {pngToJpg
          ? "Convert PNG to JPG automatically, for free. Adjust quality and choose a background color for transparent areas. Your image stays on your device."
          : webp === "png"
            ? "Convert PNG to WEBP automatically, for free. Adjust quality and see how the file size changes. Your image stays on your device."
            : webp === "any"
              ? "Convert WEBP to JPG or PNG, or turn a JPG or PNG into WEBP, for free. It converts automatically and your image stays on your device."
              : "Pick an image and it converts automatically. Change the format or settings to update the preview. Your images stay on your device."}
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
            accept={pngOnly ? "image/png" : "image/*"}
            onFiles={(files) => void upload(files)}
            disabled={opening}
            title={
              opening
                ? "Opening image…"
                : `Add ${pngOnly ? "a PNG" : "an image"} to use ${tool.name}`
            }
            hint={`${pngOnly ? "PNG" : webp ? "WEBP, JPG or PNG" : "JPG, PNG or WebP"} · Up to ${limits.maxBytes / 1024 / 1024} MB · ${limits.maxPixels / 1_000_000} megapixels`}
          />
        </div>
        {image && (
          <>
            <SettingsPanel title="Conversion settings">
              <div className="grid gap-5 sm:grid-cols-2">
                {!pngOnly && !(webp && image.format !== "webp") && (
                  <div className="space-y-2">
                    <Label htmlFor="convert-format">Output format</Label>
                    <Select value={format} onValueChange={(v) => setFormat(v as OutputFormat)}>
                      <SelectTrigger id="convert-format" aria-label="Output format">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="jpeg">JPG</SelectItem>
                        <SelectItem value="png">PNG</SelectItem>
                        {!webp && <SelectItem value="webp">WebP</SelectItem>}
                      </SelectContent>
                    </Select>
                  </div>
                )}
                {pngToJpg && (
                  <div className="space-y-2">
                    <Label htmlFor="jpg-background">Background color</Label>
                    <div className="flex items-center gap-3">
                      <input
                        id="jpg-background"
                        type="color"
                        value={background}
                        onChange={(e) => setBackground(e.target.value)}
                        className="h-11 w-16 cursor-pointer rounded-md border bg-background p-1"
                      />
                      <span className="text-sm font-medium">{background.toUpperCase()}</span>
                    </div>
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
                {format !== "jpeg" && (
                  <label className="flex items-center justify-between gap-3 text-sm font-medium">
                    Keep transparency
                    <Switch
                      aria-label="Keep transparency"
                      checked={keepTransparency}
                      onCheckedChange={setKeepTransparency}
                    />
                  </label>
                )}
              </div>
              <p className="text-xs text-muted-foreground">
                {webp ? (
                  "WEBP files are usually smaller than PNG or JPG at similar quality. Lower quality makes smaller files but loses detail; 100% keeps the most detail. WEBP and PNG can keep transparent areas, while JPG fills them with white. Some older browsers cannot create WEBP; if yours cannot, you will see a message instead of a file. Dimensions stay the same unless your image exceeds the current working pixel limit."
                ) : pngToJpg ? (
                  "JPG cannot keep transparency: transparent areas are filled with your chosen background color. Lower quality may make smaller files but lose detail. Dimensions stay the same unless your image exceeds the current working pixel limit; larger images are reduced for phone performance. Conversion does not always make files smaller."
                ) : (
                  <>
                    PNG is lossless and has no quality setting. PNG and WebP can keep transparent
                    areas; turning off transparency fills them with white. JPG always uses a white
                    background. Conversion can increase file size. Dimensions stay at the working
                    image size; photos over the current working pixel limit are reduced to protect
                    your device.
                  </>
                )}
              </p>
            </SettingsPanel>
            {(image.canvas.width !== image.originalWidth ||
              image.canvas.height !== image.originalHeight) && (
              <p role="status" className="text-sm text-muted-foreground">
                Large photo reduced from {image.originalWidth} × {image.originalHeight} to a working
                size of {image.canvas.width} × {image.canvas.height} px.
              </p>
            )}
            <div className="grid gap-4 md:grid-cols-2">
              <section aria-label="Original" className="min-w-0 rounded-2xl border bg-card p-5">
                <h2 className="font-sans text-sm font-semibold">Original</h2>
                <p className="mt-2 text-sm text-muted-foreground">
                  {image.originalWidth} × {image.originalHeight} px ·{" "}
                  {sizeLabel(image.original.size)}
                  {" · "}
                  {extension(image.format).toUpperCase()}
                </p>
                <img
                  src={originalUrl}
                  alt="Original image"
                  width={image.canvas.width}
                  height={image.canvas.height}
                  loading="lazy"
                  className="mt-4 h-auto max-h-96 w-full rounded-xl object-contain"
                />
              </section>
              <section
                aria-label="Converted result"
                className="min-w-0 rounded-2xl border bg-card p-5"
              >
                <h2 className="font-sans text-sm font-semibold">Converted result</h2>
                <ToolStatus success={!busy && !!result && !error} className="mt-2">
                  {busy
                    ? "Converting…"
                    : result
                      ? `${image.canvas.width} × ${image.canvas.height} px · ${sizeLabel(result.size)} · ${extension(result.format).toUpperCase()}`
                      : "Preparing your result…"}
                </ToolStatus>
                {webp && result && !busy && (
                  <p className="mt-1 text-sm font-medium">
                    {result.size < image.original.size
                      ? `${Math.round((1 - result.size / image.original.size) * 100)}% smaller than your original file`
                      : "Not smaller than your original file. Try a lower quality."}
                  </p>
                )}
                {result && (
                  <img
                    src={result.href}
                    alt="Converted image"
                    width={image.canvas.width}
                    height={image.canvas.height}
                    loading="lazy"
                    className="mt-4 h-auto max-h-96 w-full rounded-xl object-contain"
                  />
                )}
                <div className="mt-4 flex flex-col gap-2">
                  <DownloadButton
                    href={busy ? undefined : result?.href}
                    fileName={`${image.name}-converted.${extension(result?.format ?? format)}`}
                    label={
                      pngToJpg
                        ? "Download JPG"
                        : webp === "png"
                          ? "Download WEBP"
                          : "Download converted image"
                    }
                  />
                  <RestartButton variant="outline" size="lg" onRestart={reset}>
                    {pngOnly ? "Convert another PNG" : "Convert another image"}
                  </RestartButton>
                </div>
              </section>
            </div>
          </>
        )}
        <BatchImageExport
          accept={pngOnly ? "image/png" : "image/*"}
          fileName="converted-images.zip"
          settingsKey={JSON.stringify([
            format,
            quality,
            keepTransparency,
            background,
            pngToJpg,
            webp,
          ])}
          transform={async (item) => {
            if (pngOnly && item.format !== "png")
              throw new Error("Choose PNG images for this batch.");
            const output = pngToJpg
              ? "jpeg"
              : webp === "png"
                ? "webp"
                : webp === "any" && item.format !== "webp"
                  ? "webp"
                  : webp === "any" && format === "webp"
                    ? "jpeg"
                    : format;
            return {
              blob: await convertImage(item.canvas, output, quality, keepTransparency, background),
              name: `${item.name}-converted.${extension(output)}`,
            };
          }}
        />
      </ToolWorkspace>
    </div>
  );
}
