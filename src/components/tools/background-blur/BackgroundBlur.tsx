import { ToolStatus } from "@/components/tools/workspace/ToolStatus";
import { BatchImageExport } from "@/components/premium/BatchImageExport";
import { useEffect, useState } from "react";
import type { Tool } from "@/types/tool";
import { Slider } from "@/components/ui/slider";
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
import { encodeCanvas } from "../image-compressor/engine";
import { DEFAULT_BLUR, drawBlur, type BlurOptions } from "./engine";
export function BackgroundBlur({ tool }: { tool: Tool }) {
  const collection = usePhotoCollection(1),
    photo = collection.photos[0];
  const [options, setOptions] = useState(DEFAULT_BLUR),
    [result, setResult] = useState<{ png: string; jpg: string }>(),
    [busy, setBusy] = useState(false),
    [error, setError] = useState("");
  const update = (patch: Partial<BlurOptions>) => setOptions((o) => ({ ...o, ...patch }));
  useEffect(() => {
    let cancelled = false;
    const urls: string[] = [];
    setResult(undefined);
    setError("");
    setBusy(!!photo);
    const timer = setTimeout(async () => {
      if (!photo) return;
      try {
        const canvas = drawBlur(photo.image, options),
          png = await encodeCanvas(canvas, "png", 1),
          jpg = await encodeCanvas(canvas, "jpeg", 0.92);
        if (cancelled) return;
        const p = URL.createObjectURL(png),
          j = URL.createObjectURL(jpg);
        urls.push(p, j);
        setResult({ png: p, jpg: j });
      } catch (e) {
        if (!cancelled) setError(e instanceof Error ? e.message : "Could not blur this image.");
      } finally {
        if (!cancelled) setBusy(false);
      }
    }, 200);
    return () => {
      cancelled = true;
      clearTimeout(timer);
      urls.forEach((url) => URL.revokeObjectURL(url));
    };
  }, [photo, options]);
  return (
    <ToolWorkspace>
      <p className="rounded-xl border bg-accent p-4 text-sm text-accent-foreground">
        Use the free {tool.name} to soften your photo outside a focus area you position yourself.
        This does not automatically detect people or remove backgrounds; no AI is used.
      </p>
      <PhotoCollection collection={collection} title={`Add a photo to use ${tool.name}`} />
      <SettingsPanel title="Blur and focus settings">
        <div className="space-y-2">
          <Label htmlFor="blur-shape">Focus shape</Label>
          <Select
            value={options.shape}
            onValueChange={(v) => update({ shape: v as BlurOptions["shape"] })}
          >
            <SelectTrigger id="blur-shape">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ellipse">Soft ellipse</SelectItem>
              <SelectItem value="rectangle">Rectangle</SelectItem>
            </SelectContent>
          </Select>
        </div>
        {(
          [
            { key: "radius", label: "Blur strength", min: 0, max: 40 },
            { key: "x", label: "Focus horizontal position", min: 0, max: 100 },
            { key: "y", label: "Focus vertical position", min: 0, max: 100 },
            { key: "width", label: "Focus width", min: 10, max: 100 },
            { key: "height", label: "Focus height", min: 10, max: 100 },
          ] as const
        ).map(({ key, label, min, max }) => (
          <div className="space-y-2" key={key}>
            <p className="text-sm font-medium">
              {label}: {options[key]}
              {key === "radius" ? " px" : "%"}
            </p>
            <Slider
              aria-label={label}
              value={[options[key]]}
              min={min}
              max={max}
              onValueChange={(v) => update({ [key]: v[0] ?? min })}
            />
          </div>
        ))}
        <p className="text-xs text-muted-foreground">
          Move and resize the focus area with the sliders. Images are fitted within 1600 px for
          phone performance; you can scroll over the preview without editing it.
        </p>
      </SettingsPanel>
      <SettingsPanel title="Blurred preview">
        {result && photo && (
          <img
            src={result.png}
            alt="Background blur preview"
            width={photo.image.width}
            height={photo.image.height}
            className="mx-auto h-auto max-h-[40rem] w-full max-w-xl rounded-lg border object-contain"
          />
        )}
        <ToolStatus success={!busy && !!result && !error}>
          {busy
            ? "Blurring your image…"
            : result
              ? "Blurred image ready"
              : "Add a photo to see the preview."}
        </ToolStatus>
        {error && (
          <p role="alert" className="text-sm text-destructive">
            {error}
          </p>
        )}
        <div className="flex flex-wrap gap-2">
          <DownloadButton
            label="Download blurred PNG"
            href={busy ? undefined : result?.png}
            fileName="background-blur.png"
          />
          <DownloadButton
            label="Download blurred JPG"
            href={busy ? undefined : result?.jpg}
            fileName="background-blur.jpg"
          />
        </div>
        <RestartButton
          onRestart={() => {
            collection.reset();
            setOptions(DEFAULT_BLUR);
            setResult(undefined);
            setError("");
          }}
          disabled={collection.opening}
        >
          Blur another image
        </RestartButton>
      </SettingsPanel>
      <BatchImageExport
        settingsKey={JSON.stringify(options)}
        details="Blur up to 20 images using the focus settings above and download a PNG ZIP. Up to 40 MB each and 100 MB together. Images are fitted within 1600 px, just like the single-image preview."
        transform={async (local) => {
          const scale = Math.min(1, 1600 / Math.max(local.canvas.width, local.canvas.height));
          const source = document.createElement("canvas");
          source.width = Math.max(1, Math.round(local.canvas.width * scale));
          source.height = Math.max(1, Math.round(local.canvas.height * scale));
          const ctx = source.getContext("2d");
          if (!ctx) throw new Error("Your browser could not prepare the image.");
          ctx.drawImage(local.canvas, 0, 0, source.width, source.height);
          const canvas = drawBlur(source, options);
          try {
            return {
              blob: await encodeCanvas(canvas, "png", 1),
              name: `${local.name}-blurred.png`,
            };
          } finally {
            source.width = 1;
            source.height = 1;
            canvas.width = 1;
            canvas.height = 1;
          }
        }}
      />
    </ToolWorkspace>
  );
}
