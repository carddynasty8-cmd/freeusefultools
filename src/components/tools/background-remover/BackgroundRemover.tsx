import { useEffect, useRef, useState, type PointerEvent } from "react";
import type { Tool } from "@/types/tool";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import {
  ActionBar,
  DownloadButton,
  ResultPreview,
  SettingsPanel,
  ToolWorkspace,
  UploadArea,
} from "@/components/tools/workspace";
import {
  brush,
  detectColor,
  fitWithinLimit,
  MAX_BYTES,
  removeBackground,
  sampleColor,
  sniffFormat,
  type Pixels,
  type RGB,
} from "./engine";

const hexColor = (color: RGB) => `#${color.map((v) => v.toString(16).padStart(2, "0")).join("")}`;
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
 * file but allow another, or need a moment to fetch it, so try each way, twice.
 */
async function readBytes(file: File): Promise<ArrayBuffer> {
  const ways = [
    () => (typeof file.arrayBuffer === "function" ? file.arrayBuffer() : readWithReader(file)),
    () => readWithReader(file),
    () => readWithFetch(file),
  ];
  let lastError: unknown;
  for (let attempt = 0; attempt < 2; attempt++) {
    for (const way of ways) {
      try {
        const bytes = await way();
        if (bytes.byteLength > 0) return bytes;
        lastError = new Error("empty");
      } catch (e) {
        lastError = e;
      }
    }
    await new Promise((resolve) => setTimeout(resolve, 400));
  }
  throw lastError;
}

export function BackgroundRemover({ tool }: { tool: Tool }) {
  const [image, setImage] = useState<Pixels | null>(null);
  const [name, setName] = useState("image");
  const [color, setColor] = useState<RGB>([255, 255, 255]);
  const [tolerance, setTolerance] = useState(10);
  const [softness, setSoftness] = useState(3);
  const [contiguous, setContiguous] = useState(true);
  const [mode, setMode] = useState("erase");
  const [size, setSize] = useState(30);
  const [before, setBefore] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [href, setHref] = useState<string>();
  const [hasResult, setHasResult] = useState(false);
  const originalCanvas = useRef<HTMLCanvasElement>(null);
  const resultCanvas = useRef<HTMLCanvasElement>(null);
  const pixels = useRef<Uint8ClampedArray | null>(null);
  const previous = useRef<Uint8ClampedArray | null>(null);
  const lastPoint = useRef<{ x: number; y: number } | null>(null);
  const generation = useRef(0);
  const exportGeneration = useRef(0);
  const url = useRef<string | undefined>(undefined);
  const [canUndo, setCanUndo] = useState(false);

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
    resultCanvas.current?.toBlob((blob) => {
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
    previous.current = null;
    lastPoint.current = null;
    setCanUndo(false);
    setError("");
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
    try {
      // Copy the file into memory first: phone and cloud pickers can withdraw access later.
      failure =
        "Your browser could not read this file. If it is stored online (Google Photos, Drive, iCloud), download it to your device first, then try again.";
      const bytes = await readBytes(file);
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
      if (token === generation.current) setError(known ? failure : `${failure} (Details: ${reason})`);
    } finally {
      if (source) URL.revokeObjectURL(source);
      if (token === generation.current) setBusy(false);
    }
  }
  async function process() {
    if (!image) return;
    const token = generation.current;
    setBusy(true);
    setError("");
    clearExport();
    setBefore(false);
    try {
      const result = await removeBackground(image, color, tolerance, softness, contiguous);
      if (token !== generation.current) return;
      pixels.current = result;
      previous.current = null;
      setCanUndo(false);
      setHasResult(true);
      draw(result);
      exportPng();
    } catch {
      if (token === generation.current)
        setError("We could not process this image. Try a smaller image.");
    } finally {
      if (token === generation.current) setBusy(false);
    }
  }
  // Remove the background as soon as a photo opens, so the result is never left empty.
  useEffect(() => {
    if (image) void process();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [image]);

  function point(event: PointerEvent<HTMLCanvasElement>) {
    const rect = event.currentTarget.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) * event.currentTarget.width) / rect.width,
      y: ((event.clientY - rect.top) * event.currentTarget.height) / rect.height,
    };
  }
  function stroke(event: PointerEvent<HTMLCanvasElement>) {
    if (!image || !pixels.current || !lastPoint.current) return;
    const next = point(event),
      last = lastPoint.current;
    const steps = Math.max(
      1,
      Math.ceil(Math.hypot(next.x - last.x, next.y - last.y) / Math.max(1, size / 4)),
    );
    for (let n = 0; n <= steps; n++)
      brush(
        image,
        pixels.current,
        last.x + ((next.x - last.x) * n) / steps,
        last.y + ((next.y - last.y) * n) / steps,
        size / 2,
        mode === "restore",
      );
    lastPoint.current = next;
    draw(pixels.current);
  }
  function finishStroke() {
    if (!lastPoint.current) return;
    lastPoint.current = null;
    exportPng();
  }
  function undo() {
    if (!previous.current) return;
    pixels.current = previous.current;
    previous.current = null;
    setCanUndo(false);
    draw(pixels.current);
    clearExport();
    exportPng();
  }

  return (
    <div className="space-y-5">
      <div className="rounded-xl border bg-accent p-4 text-sm text-accent-foreground">
        Best for solid or near-solid backgrounds. This tool matches colors, not people or objects;
        detailed scenes and hair may need manual touch-ups. Nothing leaves your device.
      </div>
      {error && (
        <p
          role="alert"
          className="rounded-xl border border-destructive p-4 text-sm text-destructive"
        >
          {error}
        </p>
      )}
      {notice && (
        <p role="status" className="rounded-xl border bg-muted p-4 text-sm text-muted-foreground">
          {notice}
        </p>
      )}
      <ToolWorkspace
        sidebar={
          <SettingsPanel>
            <fieldset disabled={!image || busy} className="space-y-5 disabled:opacity-50">
              <label className="block space-y-2 text-sm font-medium">
                Background color
                <input
                  type="color"
                  aria-label="Background color"
                  value={hexColor(color)}
                  onChange={(e) =>
                    setColor([
                      parseInt(e.target.value.slice(1, 3), 16),
                      parseInt(e.target.value.slice(3, 5), 16),
                      parseInt(e.target.value.slice(5, 7), 16),
                    ])
                  }
                  className="block h-10 w-full cursor-pointer rounded border bg-background"
                />
              </label>
              <Button
                variant="outline"
                className="w-full"
                onClick={() => image && setColor(detectColor(image))}
              >
                Detect from corners
              </Button>
              <p className="text-xs text-muted-foreground">
                Or click / tap the original image to pick a color.
              </p>
              <div className="space-y-3">
                <p className="text-sm font-medium">Tolerance: {tolerance}%</p>
                <Slider
                  aria-label="Tolerance"
                  value={[tolerance]}
                  onValueChange={(v) => setTolerance(v[0] ?? 10)}
                  max={100}
                  step={1}
                  disabled={!image || busy}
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
                  disabled={!image || busy}
                />
              </div>
              <label className="flex items-center justify-between gap-3 text-sm font-medium">
                Connected to edges only
                <Switch
                  aria-label="Connected to edges only"
                  checked={contiguous}
                  onCheckedChange={setContiguous}
                  disabled={!image || busy}
                />
              </label>
              <p className="text-xs text-muted-foreground">
                On: preserve enclosed areas of the same color. Off: remove matching colors
                everywhere.
              </p>
              <p className="text-xs text-muted-foreground">
                Apply settings with Remove background. Applying again replaces brush edits.
              </p>
            </fieldset>
            <div className="[&>div]:flex-col">
              <ActionBar
                onProcess={() => void process()}
                onReset={reset}
                processLabel="Remove background"
                canProcess={!!image}
                isProcessing={busy}
              />
            </div>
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
                aria-label="Original image: click to sample background color"
                onPointerDown={(e) => {
                  if (!busy) {
                    const p = point(e);
                    setColor(sampleColor(image, p.x, p.y));
                  }
                }}
                className="mx-auto block h-auto max-h-96 max-w-full cursor-crosshair"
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
            <p role="status" className="mt-2 text-sm text-muted-foreground">
              {busy
                ? "Working…"
                : hasResult
                  ? "Background removed. If too little or too much was removed, change Tolerance in the settings and press Remove background again."
                  : "Preparing your result…"}
            </p>
            <div className="relative mt-4 overflow-hidden rounded-xl p-3" style={checker}>
              <canvas
                ref={resultCanvas}
                width={image.width}
                height={image.height}
                aria-label="Result image: draw to erase or restore"
                className={`mx-auto block h-auto max-h-96 max-w-full ${hasResult && !busy && !before ? "touch-none cursor-crosshair" : "pointer-events-none"}`}
                onPointerDown={(e) => {
                  if (!hasResult || busy || before || !pixels.current) return;
                  e.preventDefault();
                  e.currentTarget.setPointerCapture(e.pointerId);
                  previous.current = new Uint8ClampedArray(pixels.current);
                  setCanUndo(true);
                  clearExport();
                  lastPoint.current = point(e);
                  stroke(e);
                }}
                onPointerMove={stroke}
                onPointerUp={finishStroke}
                onPointerCancel={finishStroke}
                onLostPointerCapture={finishStroke}
              />
            </div>
            {hasResult && (
              <div className="mt-4 space-y-4">
                <fieldset disabled={busy || before} className="space-y-4 disabled:opacity-50">
                  <ToggleGroup
                    type="single"
                    value={mode}
                    onValueChange={(v) => {
                      if (v) setMode(v);
                    }}
                    aria-label="Touch-up brush"
                    className="justify-start"
                  >
                    <ToggleGroupItem value="erase" aria-label="Erase brush">
                      Erase
                    </ToggleGroupItem>
                    <ToggleGroupItem value="restore" aria-label="Restore brush">
                      Restore
                    </ToggleGroupItem>
                  </ToggleGroup>
                  <div className="space-y-3">
                    <p className="text-sm font-medium">Brush size: {size} px</p>
                    <Slider
                      aria-label="Brush size"
                      value={[size]}
                      onValueChange={(v) => setSize(v[0] ?? 30)}
                      min={2}
                      max={200}
                      step={2}
                      disabled={busy || before}
                    />
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Draw on the result with your mouse or finger. Brush size uses original image
                    pixels.
                  </p>
                  <Button variant="outline" onClick={undo} disabled={!canUndo || busy || before}>
                    Undo last stroke
                  </Button>
                </fieldset>
                <DownloadButton
                  href={busy ? undefined : href}
                  fileName={`${name}-no-background.png`}
                  label="Download PNG"
                />
              </div>
            )}
          </section>
        )}
        {!image && (
          <ResultPreview
            status={busy ? "processing" : "idle"}
            idleMessage={`Your ${tool.name.toLowerCase()} result will appear here.`}
          />
        )}
      </ToolWorkspace>
    </div>
  );
}
