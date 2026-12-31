import { ToolStatus } from "@/components/tools/workspace/ToolStatus";
import { BatchImageExport } from "@/components/premium/BatchImageExport";
import { encodeCanvas } from "../image-compressor/engine";
import { useEffect, useRef, useState } from "react";
import type { Tool } from "@/types/tool";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import {
  DownloadButton,
  RestartButton,
  ResultPreview,
  SettingsPanel,
  ToolWorkspace,
  UploadArea,
} from "@/components/tools/workspace";
import {
  detectColor,
  fitWithinLimit,
  MAX_BYTES,
  removeBackground,
  sniffFormat,
  type Pixels,
  type RGB,
} from "./engine";

/** Starting tolerance, chosen by the site owner. */
const DEFAULT_TOLERANCE = 35;
const checker = {
  backgroundColor: "var(--card)",
  backgroundImage:
    "conic-gradient(var(--border) 25%, transparent 0 50%, var(--border) 0 75%, transparent 0)",
  backgroundSize: "20px 20px",
};

function readWithReader(file: File): Promise<ArrayBuffer> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as ArrayBuffer);
    reader.onerror = () => reject(reader.error ?? new Error("read"));
    reader.readAsArrayBuffer(file);
  });
}

async function readWithFetch(file: File): Promise<ArrayBuffer> {
  const objectUrl = URL.createObjectURL(file);
  try {
    return await (await fetch(objectUrl)).arrayBuffer();
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

/**
 * Reads a picked file fully into memory. Phones sometimes refuse one way of reading a
 * file but allow another, so try each way, twice more after a short pause. A photo that
 * is still refused then stays refused until it is picked again, so do not wait longer.
 */
async function readBytes(file: File): Promise<ArrayBuffer> {
  const ways = [
    () => (typeof file.arrayBuffer === "function" ? file.arrayBuffer() : readWithReader(file)),
    () => readWithReader(file),
    () => readWithFetch(file),
  ];
  const waits = [300, 700];
  // Report the first failure: later ways fail with less specific errors.
  let firstError: unknown;
  for (let attempt = 0; attempt <= waits.length; attempt++) {
    if (attempt > 0) await new Promise((resolve) => setTimeout(resolve, waits[attempt - 1]));
    for (const way of ways) {
      try {
        const bytes = await way();
        if (bytes.byteLength > 0) return bytes;
        firstError ??= new Error("empty");
      } catch (e) {
        firstError ??= e;
      }
    }
  }
  throw firstError;
}

export function BackgroundRemover({ tool }: { tool: Tool }) {
  const [image, setImage] = useState<Pixels | null>(null);
  const [name, setName] = useState("image");
  const [color, setColor] = useState<RGB>([255, 255, 255]);
  const [tolerance, setTolerance] = useState(DEFAULT_TOLERANCE);
  const [softness, setSoftness] = useState(3);
  const [contiguous, setContiguous] = useState(true);
  const [before, setBefore] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [readFailed, setReadFailed] = useState(false);
  const filesInput = useRef<HTMLInputElement>(null);
  const [href, setHref] = useState<string>();
  const [hasResult, setHasResult] = useState(false);
  const originalCanvas = useRef<HTMLCanvasElement>(null);
  const resultCanvas = useRef<HTMLCanvasElement>(null);
  const pixels = useRef<Uint8ClampedArray | null>(null);
  const generation = useRef(0);
  const exportGeneration = useRef(0);
  const run = useRef(0);
  const url = useRef<string | undefined>(undefined);

  useEffect(
    () => () => {
      generation.current++;
      exportGeneration.current++;
      if (url.current) URL.revokeObjectURL(url.current);
    },
    [],
  );
  useEffect(() => {
    if (!image || !originalCanvas.current) return;
    originalCanvas.current
      .getContext("2d")
      ?.putImageData(
        new ImageData(new Uint8ClampedArray(image.data), image.width, image.height),
        0,
        0,
      );
  }, [image]);

  useEffect(() => {
    if (!image || !hasResult || !pixels.current || !resultCanvas.current) return;
    const data = before ? image.data : pixels.current;
    resultCanvas.current
      .getContext("2d")
      ?.putImageData(new ImageData(new Uint8ClampedArray(data), image.width, image.height), 0, 0);
  }, [before, image, hasResult]);

  function clearExport() {
    exportGeneration.current++;
    if (url.current) URL.revokeObjectURL(url.current);
    url.current = undefined;
    setHref(undefined);
  }
  function draw(data: Uint8ClampedArray) {
    if (!image || !resultCanvas.current) return;
    resultCanvas.current
      .getContext("2d")
      ?.putImageData(new ImageData(new Uint8ClampedArray(data), image.width, image.height), 0, 0);
  }
  function exportPng() {
    const token = ++exportGeneration.current;
    if (!image || !pixels.current) return;
    const canvas = document.createElement("canvas");
    canvas.width = image.width;
    canvas.height = image.height;
    canvas
      .getContext("2d")
      ?.putImageData(
        new ImageData(new Uint8ClampedArray(pixels.current), image.width, image.height),
        0,
        0,
      );
    canvas.toBlob((blob) => {
      if (token !== exportGeneration.current) return;
      if (!blob) {
        setError("PNG export failed. Try removing the background again.");
        return;
      }
      if (url.current) URL.revokeObjectURL(url.current);
      url.current = URL.createObjectURL(blob);
      setHref(url.current);
    }, "image/png");
  }
  function reset() {
    generation.current++;
    clearExport();
    setImage(null);
    setHasResult(false);
    pixels.current = null;
    setError("");
    setReadFailed(false);
    setNotice("");
    setBefore(false);
    setBusy(false);
  }
  async function upload(files: File[]) {
    const file = files[0];
    if (!file) return;
    reset();
    const token = generation.current;
    if (file.size > MAX_BYTES) {
      setError("Choose an image smaller than 20 MB.");
      return;
    }
    setBusy(true);
    let failure = "This image could not be opened. Try a different JPG, PNG, or WebP.";
    let source: string | undefined;
    let reading = true;
    try {
      // Copy the file into memory first: phone and cloud pickers can withdraw access later.
      failure =
        "Your phone did not hand over this photo. Pick it again with Browse Files, or pick it from your phone's Files with the button below.";
      const bytes = await readBytes(file);
      reading = false;
      failure = "This image could not be opened. Try a different JPG, PNG, or WebP.";
      // Trust the file's contents, not its name or reported type: phones often get those wrong.
      const format = sniffFormat(new Uint8Array(bytes.slice(0, 16)));
      if (format === "heic") {
        failure =
          "This is an HEIC photo, which browsers cannot open. Save or share it as a JPG first, then try again.";
        throw new Error("heic");
      }
      if (format === "unknown") {
        failure = "Choose a JPG, PNG, or WebP image.";
        throw new Error("unsupported");
      }
      const blob = new Blob([bytes], { type: `image/${format}` });
      let picture: ImageBitmap | HTMLImageElement;
      let width: number;
      let height: number;
      try {
        const bitmap = await createImageBitmap(blob, { imageOrientation: "from-image" });
        picture = bitmap;
        width = bitmap.width;
        height = bitmap.height;
      } catch {
        // Older browsers: fall back to a plain image element.
        const objectUrl = URL.createObjectURL(blob);
        source = objectUrl;
        const element = new Image();
        await new Promise<void>((resolve, reject) => {
          element.onload = () => resolve();
          element.onerror = () => reject(new Error("decode"));
          element.src = objectUrl;
        });
        picture = element;
        width = element.naturalWidth;
        height = element.naturalHeight;
      }
      if (width < 1 || height < 1) throw new Error("empty");
      const fitted = fitWithinLimit(width, height);
      const canvas = document.createElement("canvas");
      canvas.width = fitted.width;
      canvas.height = fitted.height;
      const context = canvas.getContext("2d");
      if (!context) throw new Error("no canvas");
      context.imageSmoothingQuality = "high";
      context.drawImage(picture, 0, 0, fitted.width, fitted.height);
      if ("close" in picture) picture.close();
      const data = context.getImageData(0, 0, canvas.width, canvas.height);
      if (token !== generation.current) return;
      setImage(data);
      setColor(detectColor(data));
      setName(file.name.replace(/\.[^.]+$/, ""));
      if (fitted.width !== width)
        setNotice(
          `This photo was ${width} × ${height} px. It was reduced to ${fitted.width} × ${fitted.height} px so it runs smoothly in your browser.`,
        );
    } catch (e) {
      console.error("Background Remover could not open the image", e);
      const reason = e instanceof Error ? e.name : "Error";
      const known = e instanceof Error && ["heic", "unsupported"].includes(e.message);
      if (token === generation.current) {
        const size = `${(file.size / 1_048_576).toFixed(1)} MB`;
        setError(known ? failure : `${failure} (Details: ${reason}, ${size})`);
        setReadFailed(reading);
      }
    } finally {
      if (source) URL.revokeObjectURL(source);
      if (token === generation.current) setBusy(false);
    }
  }
  async function process() {
    if (!image) return;
    const token = generation.current;
    // Only the newest run may show its result: settings can change while one is working.
    const current = ++run.current;
    const latest = () => token === generation.current && current === run.current;
    setBusy(true);
    setError("");
    clearExport();
    setBefore(false);
    try {
      const result = await removeBackground(image, color, tolerance, softness, contiguous);
      if (!latest()) return;
      pixels.current = result;
      setHasResult(true);
      draw(result);
      exportPng();
    } catch {
      if (latest()) setError("We could not process this image. Try a smaller image.");
    } finally {
      if (latest()) setBusy(false);
    }
  }
  // Remove the background as soon as a photo opens and again whenever a setting changes,
  // so there is no button to press. The short wait keeps a slider drag to one run.
  useEffect(() => {
    if (!image) return;
    const timer = setTimeout(() => void process(), pixels.current ? 250 : 0);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [image, tolerance, softness, contiguous]);

  return (
    <div className="space-y-5">
      <div className="rounded-xl border bg-accent p-4 text-sm text-accent-foreground">
        Best for solid or near-solid backgrounds. This tool matches colors, not people or objects;
        detailed scenes and hair may not come out cleanly. Nothing leaves your device.
      </div>
      {/* Opens the phone's file browser instead of its photo gallery. Always mounted:
          removing an input can withdraw access to the file picked through it. */}
      <input
        ref={filesInput}
        type="file"
        aria-label="Pick from Files"
        className="sr-only"
        tabIndex={-1}
        onChange={(event) => void upload(Array.from(event.target.files ?? []).slice(0, 1))}
      />
      {error && (
        <div
          role="alert"
          className="space-y-3 rounded-xl border border-destructive p-4 text-sm text-destructive"
        >
          <p>{error}</p>
          {readFailed && (
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                if (filesInput.current) filesInput.current.value = "";
                filesInput.current?.click();
              }}
            >
              Pick it from Files instead
            </Button>
          )}
        </div>
      )}
      {notice && (
        <p role="status" className="rounded-xl border bg-muted p-4 text-sm text-muted-foreground">
          {notice}
        </p>
      )}
      <ToolWorkspace
        sidebar={
          <SettingsPanel>
            <fieldset disabled={!image} className="space-y-5 disabled:opacity-50">
              <div className="space-y-3">
                <p className="text-sm font-medium">Tolerance: {tolerance}%</p>
                <Slider
                  aria-label="Tolerance"
                  value={[tolerance]}
                  onValueChange={(v) => setTolerance(v[0] ?? DEFAULT_TOLERANCE)}
                  max={100}
                  step={1}
                  disabled={!image}
                />
              </div>
              <div className="space-y-3">
                <p className="text-sm font-medium">Edge softness: {softness}%</p>
                <Slider
                  aria-label="Edge softness"
                  value={[softness]}
                  onValueChange={(v) => setSoftness(v[0] ?? 3)}
                  max={30}
                  step={1}
                  disabled={!image}
                />
              </div>
              <label className="flex items-center justify-between gap-3 text-sm font-medium">
                Connected to edges only
                <Switch
                  aria-label="Connected to edges only"
                  checked={contiguous}
                  onCheckedChange={setContiguous}
                  disabled={!image}
                />
              </label>
              <p className="text-xs text-muted-foreground">
                On: preserve enclosed areas of the same color. Off: remove matching colors
                everywhere.
              </p>
              <p className="text-xs text-muted-foreground">
                The background color is detected from the corners of your image. The result updates
                by itself when you change a setting.
              </p>
            </fieldset>
          </SettingsPanel>
        }
      >
        {!image ? (
          <UploadArea
            onFiles={(files) => void upload(files)}
            accept="image/*"
            hint="JPG, PNG or WebP · Up to 20 MB · Large photos are reduced to 4 megapixels"
            disabled={busy}
            title={busy ? "Opening image…" : "Add an image to remove its background"}
          />
        ) : (
          <section className="rounded-2xl border bg-card p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-sans text-sm font-semibold">Original</h2>
              <span className="text-xs text-muted-foreground">
                {image.width} × {image.height} px
              </span>
            </div>
            <div className="mt-4 overflow-hidden rounded-xl p-3" style={checker}>
              <canvas
                ref={originalCanvas}
                width={image.width}
                height={image.height}
                aria-label="Original image"
                className="mx-auto block h-auto max-h-96 max-w-full"
              />
            </div>
          </section>
        )}
        {/* Keep the result canvas mounted so processing and PNG export always have a target. */}
        {image && (
          <section aria-label="Result" className="rounded-2xl border bg-card p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-sans text-sm font-semibold">Result</h2>
              {hasResult && (
                <Button
                  variant="outline"
                  size="sm"
                  disabled={busy}
                  onClick={() => setBefore(!before)}
                >
                  {before ? "Show result" : "Show original"}
                </Button>
              )}
            </div>
            <ToolStatus success={!busy && hasResult && !error} className="mt-2">
              {busy
                ? "Working…"
                : hasResult
                  ? "Background removed. If too little or too much was removed, change Tolerance in the settings and the result updates by itself."
                  : "Preparing your result…"}
            </ToolStatus>
            <div className="relative mt-4 overflow-hidden rounded-xl p-3" style={checker}>
              <canvas
                ref={resultCanvas}
                width={image.width}
                height={image.height}
                aria-label="Result image"
                className="pointer-events-none mx-auto block h-auto max-h-96 max-w-full"
              />
            </div>
            <div className="mt-4 flex flex-col gap-2">
              {hasResult && (
                <DownloadButton
                  href={busy ? undefined : href}
                  fileName={`${name}-no-background.png`}
                  label="Download PNG"
                />
              )}
              <RestartButton
                type="button"
                size="lg"
                variant="outline"
                onRestart={reset}
                disabled={busy}
              >
                Remove another image's background
              </RestartButton>
            </div>
          </section>
        )}
        {!image && (
          <ResultPreview
            status={busy ? "processing" : "idle"}
            idleMessage={`Your ${tool.name.toLowerCase()} result will appear here.`}
          />
        )}
      </ToolWorkspace>
      <BatchImageExport
        settingsKey={JSON.stringify([tolerance, softness, contiguous])}
        details="Remove solid backgrounds from up to 20 images and download a transparent PNG ZIP. Each photo detects its own background color and uses your tolerance and edge settings. Up to 40 MB each and 100 MB together; working images stay within 4 megapixels."
        transform={async (local) => {
          const fitted = fitWithinLimit(local.canvas.width, local.canvas.height);
          const canvas = document.createElement("canvas");
          canvas.width = fitted.width;
          canvas.height = fitted.height;
          const ctx = canvas.getContext("2d");
          if (!ctx) throw new Error("Your browser could not prepare the image.");
          ctx.drawImage(local.canvas, 0, 0, canvas.width, canvas.height);
          const input = ctx.getImageData(0, 0, canvas.width, canvas.height);
          const processed = await removeBackground(
            input,
            detectColor(input),
            tolerance,
            softness,
            contiguous,
          );
          ctx.putImageData(
            new ImageData(new Uint8ClampedArray(processed), canvas.width, canvas.height),
            0,
            0,
          );
          try {
            return {
              blob: await encodeCanvas(canvas, "png", 1),
              name: `${local.name}-no-background.png`,
            };
          } finally {
            canvas.width = 1;
            canvas.height = 1;
          }
        }}
      />
    </div>
  );
}
