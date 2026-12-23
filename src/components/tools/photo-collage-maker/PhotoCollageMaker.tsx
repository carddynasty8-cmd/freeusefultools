import { ToolStatus } from "@/components/tools/workspace/ToolStatus";
import { useEffect, useState } from "react";
import type { Tool } from "@/types/tool";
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
import { DownloadButton, RestartButton, SettingsPanel, ToolWorkspace } from "../workspace";
import { PhotoCollection, usePhotoCollection } from "../workspace/PhotoCollection";
import { encodeCanvas } from "../image-compressor/engine";
import { DEFAULT_COLLAGE, drawCollage, type CollageOptions } from "./engine";
export function PhotoCollageMaker({ tool }: { tool: Tool }) {
  const collection = usePhotoCollection(),
    { photos, setPhotos, opening } = collection;
  const [options, setOptions] = useState(DEFAULT_COLLAGE),
    [result, setResult] = useState<{ png: string; jpg: string }>(),
    [busy, setBusy] = useState(false),
    [error, setError] = useState("");
  const update = (patch: Partial<CollageOptions>) => setOptions((o) => ({ ...o, ...patch }));
  useEffect(() => {
    let cancelled = false;
    const urls: string[] = [];
    setResult(undefined);
    setError("");
    setBusy(photos.length > 0);
    const timer = setTimeout(async () => {
      if (!photos.length) return;
      try {
        const canvas = drawCollage(photos, options),
          png = await encodeCanvas(canvas, "png", 1),
          jpg = await encodeCanvas(canvas, "jpeg", 0.92);
        if (cancelled) return;
        const pngUrl = URL.createObjectURL(png),
          jpgUrl = URL.createObjectURL(jpg);
        urls.push(pngUrl, jpgUrl);
        setResult({ png: pngUrl, jpg: jpgUrl });
      } catch (e) {
        if (!cancelled) setError(e instanceof Error ? e.message : "Could not prepare the collage.");
      } finally {
        if (!cancelled) setBusy(false);
      }
    }, 200);
    return () => {
      cancelled = true;
      clearTimeout(timer);
      urls.forEach((url) => URL.revokeObjectURL(url));
    };
  }, [photos, options]);
  function reset() {
    collection.reset();
    setOptions(DEFAULT_COLLAGE);
    setError("");
    setResult(undefined);
  }
  return (
    <ToolWorkspace>
      <p className="rounded-xl border bg-accent p-4 text-sm text-accent-foreground">
        Make a free photo collage. Add images, choose a layout, and download PNG or JPG—all on your
        device.
      </p>
      <PhotoCollection collection={collection} title={`Add images to use ${tool.name}`} />
      <SettingsPanel title="Collage settings">
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="space-y-2">
            <Label htmlFor="collage-columns">Columns</Label>
            <Select
              value={String(options.columns)}
              onValueChange={(v) => update({ columns: Number(v) })}
            >
              <SelectTrigger id="collage-columns">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {[1, 2, 3, 4].map((n) => (
                  <SelectItem key={n} value={String(n)}>
                    {n} {n === 1 ? "column" : "columns"}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="collage-size">Canvas preset</Label>
            <Select
              value={
                options.width === 1200 && options.height === 1200
                  ? "square"
                  : options.width === 1600 && options.height === 900
                    ? "landscape"
                    : options.width === 900 && options.height === 1600
                      ? "portrait"
                      : "custom"
              }
              onValueChange={(v) => {
                if (v === "square") update({ width: 1200, height: 1200 });
                else if (v === "landscape") update({ width: 1600, height: 900 });
                else if (v === "portrait") update({ width: 900, height: 1600 });
              }}
            >
              <SelectTrigger id="collage-size">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="square">Square · 1200 × 1200</SelectItem>
                <SelectItem value="landscape">Landscape · 1600 × 900</SelectItem>
                <SelectItem value="portrait">Portrait · 900 × 1600</SelectItem>
                <SelectItem value="custom" disabled>
                  Custom dimensions below
                </SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="collage-fit">Photo fit</Label>
            <Select
              value={options.fit}
              onValueChange={(v) => update({ fit: v as CollageOptions["fit"] })}
            >
              <SelectTrigger id="collage-fit">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="cover">Fill cells (crop edges)</SelectItem>
                <SelectItem value="contain">Fit whole photos</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          {(
            [
              { key: "width", label: "Width (px)", min: 256, max: 2048 },
              { key: "height", label: "Height (px)", min: 256, max: 2048 },
              { key: "gap", label: "Spacing (px)", min: 0, max: 100 },
              { key: "margin", label: "Margin (px)", min: 0, max: 100 },
            ] as const
          ).map(({ key, label, min, max }) => (
            <div className="space-y-2" key={key}>
              <Label htmlFor={`collage-${key}`}>{label}</Label>
              <Input
                id={`collage-${key}`}
                type="number"
                min={min}
                max={max}
                value={options[key]}
                onChange={(e) => update({ [key]: Number(e.target.value) })}
              />
            </div>
          ))}
        </div>
        <div className="space-y-2">
          <Label htmlFor="collage-background">Background color</Label>
          <Input
            id="collage-background"
            type="color"
            value={options.background}
            className="h-10 w-20"
            onChange={(e) => update({ background: e.target.value })}
          />
        </div>
        <p className="text-xs text-muted-foreground">
          Rows adjust automatically. Unused cells show the background color. Source images are
          fitted within 1600 px; output is limited to 4 megapixels for phone performance.
        </p>
      </SettingsPanel>
      {options.fit === "cover" && photos.length > 0 && (
        <SettingsPanel title="Photo positioning">
          {photos.map((photo, index) => (
            <div key={photo.id} className="space-y-3">
              <p className="text-sm font-medium">Photo {index + 1} crop position</p>
              <div className="grid gap-4 sm:grid-cols-2">
                {(["x", "y"] as const).map((axis) => (
                  <div key={axis} className="space-y-2">
                    <p className="text-xs text-muted-foreground">
                      {axis === "x" ? "Horizontal" : "Vertical"}: {photo[axis]}%
                    </p>
                    <Slider
                      aria-label={`Photo ${index + 1} ${axis === "x" ? "horizontal" : "vertical"} position`}
                      min={0}
                      max={100}
                      value={[photo[axis]]}
                      onValueChange={(v) =>
                        setPhotos((p) =>
                          p.map((item) =>
                            item.id === photo.id ? { ...item, [axis]: v[0] ?? 50 } : item,
                          ),
                        )
                      }
                    />
                  </div>
                ))}
              </div>
            </div>
          ))}
        </SettingsPanel>
      )}
      <SettingsPanel title="Collage preview">
        {result ? (
          <img
            src={result.png}
            alt="Photo collage preview"
            width={options.width}
            height={options.height}
            className="mx-auto h-auto max-h-[40rem] w-full max-w-2xl rounded-lg border object-contain"
          />
        ) : (
          <div className="flex min-h-64 items-center justify-center rounded-xl border bg-muted p-5 text-sm text-muted-foreground">
            {busy ? "Preparing your collage…" : "Add photos to see your collage."}
          </div>
        )}
        <ToolStatus success={!busy && !!result && !error}>
          {busy
            ? "Preparing your collage…"
            : result
              ? `Collage ready · ${options.width} × ${options.height} px · ${photos.length} photos`
              : "Your preview appears automatically."}
        </ToolStatus>
        {error && (
          <p role="alert" className="text-sm text-destructive">
            {error}
          </p>
        )}
        <div className="flex flex-wrap gap-2">
          <DownloadButton
            label="Download PNG collage"
            href={busy || opening ? undefined : result?.png}
            fileName="photo-collage.png"
          />
          <DownloadButton
            label="Download JPG collage"
            href={busy || opening ? undefined : result?.jpg}
            fileName="photo-collage.jpg"
          />
        </div>
        <RestartButton onRestart={reset} disabled={opening}>
          Create another collage
        </RestartButton>
      </SettingsPanel>
    </ToolWorkspace>
  );
}
