import { BatchImageExport } from "@/components/premium/BatchImageExport";
import { ToolStatus } from "@/components/tools/workspace/ToolStatus";
import { useEffect, useState } from "react";
import type { Tool } from "@/types/tool";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { DownloadButton, RestartButton, SettingsPanel, ToolWorkspace } from "../workspace";
import { PhotoCollection, usePhotoCollection } from "../workspace/PhotoCollection";
import { drawCollage } from "../photo-collage-maker/engine";
import { encodeCanvas } from "../image-compressor/engine";
const PRESETS = {
  square: { name: "Square post · 1080 × 1080", width: 1080, height: 1080 },
  portrait: { name: "Portrait post · 1080 × 1350", width: 1080, height: 1350 },
  story: { name: "Vertical story · 1080 × 1920", width: 1080, height: 1920 },
  landscape: { name: "Landscape post · 1200 × 630", width: 1200, height: 630 },
};
export function SocialMediaResizer({ tool }: { tool: Tool }) {
  const collection = usePhotoCollection(1),
    photo = collection.photos[0];
  const [preset, setPreset] = useState<keyof typeof PRESETS>("square"),
    [fit, setFit] = useState<"cover" | "contain">("cover"),
    [background, setBackground] = useState("#FFFFFF"),
    [x, setX] = useState(50),
    [y, setY] = useState(50),
    [result, setResult] = useState<{ png: string; jpg: string }>(),
    [busy, setBusy] = useState(false),
    [error, setError] = useState("");
  const size = PRESETS[preset];
  useEffect(() => {
    let cancelled = false;
    const urls: string[] = [];
    setResult(undefined);
    setError("");
    setBusy(!!photo);
    const timer = setTimeout(async () => {
      if (!photo) return;
      try {
        const canvas = drawCollage([{ image: photo.image, x, y }], {
            ...size,
            columns: 1,
            gap: 0,
            margin: 0,
            background,
            fit,
          }),
          png = await encodeCanvas(canvas, "png", 1),
          jpg = await encodeCanvas(canvas, "jpeg", 0.92);
        if (cancelled) return;
        const pngUrl = URL.createObjectURL(png),
          jpgUrl = URL.createObjectURL(jpg);
        urls.push(pngUrl, jpgUrl);
        setResult({ png: pngUrl, jpg: jpgUrl });
      } catch (e) {
        if (!cancelled) setError(e instanceof Error ? e.message : "Could not resize the image.");
      } finally {
        if (!cancelled) setBusy(false);
      }
    }, 200);
    return () => {
      cancelled = true;
      clearTimeout(timer);
      urls.forEach((url) => URL.revokeObjectURL(url));
    };
  }, [photo, size, fit, background, x, y]);
  function reset() {
    collection.reset();
    setPreset("square");
    setFit("cover");
    setBackground("#FFFFFF");
    setX(50);
    setY(50);
    setResult(undefined);
    setError("");
  }
  return (
    <ToolWorkspace>
      <p className="rounded-xl border bg-accent p-4 text-sm text-accent-foreground">
        Use the free {tool.name} to prepare square, portrait, story and landscape images. Preview
        cropping and download PNG or JPG on your device.
      </p>
      <PhotoCollection collection={collection} title={`Add a photo to use ${tool.name}`} />
      <SettingsPanel title="Social image settings">
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="social-preset">Image size</Label>
            <Select value={preset} onValueChange={(v) => setPreset(v as keyof typeof PRESETS)}>
              <SelectTrigger id="social-preset">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {Object.entries(PRESETS).map(([key, p]) => (
                  <SelectItem key={key} value={key}>
                    {p.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="social-fit">Photo fit</Label>
            <Select value={fit} onValueChange={(v) => setFit(v as "cover" | "contain")}>
              <SelectTrigger id="social-fit">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="cover">Fill image (crop edges)</SelectItem>
                <SelectItem value="contain">Fit whole photo</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
        {fit === "cover" ? (
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <p className="text-sm font-medium">Horizontal crop position: {x}%</p>
              <Slider
                aria-label="Horizontal crop position"
                min={0}
                max={100}
                value={[x]}
                onValueChange={(v) => setX(v[0] ?? 50)}
              />
            </div>
            <div className="space-y-2">
              <p className="text-sm font-medium">Vertical crop position: {y}%</p>
              <Slider
                aria-label="Vertical crop position"
                min={0}
                max={100}
                value={[y]}
                onValueChange={(v) => setY(v[0] ?? 50)}
              />
            </div>
          </div>
        ) : (
          <div className="space-y-2">
            <Label htmlFor="social-background">Background color</Label>
            <Input
              id="social-background"
              type="color"
              value={background}
              className="h-10 w-20"
              onChange={(e) => setBackground(e.target.value)}
            />
          </div>
        )}
        <p className="text-xs text-muted-foreground">
          These are common aspect-ratio presets, not a guarantee of every platform’s current
          requirements. Source images are fitted within 1600 px; check your destination before
          posting.
        </p>
      </SettingsPanel>
      <SettingsPanel title="Resized preview">
        {result && (
          <img
            src={result.png}
            alt="Social media image preview"
            width={size.width}
            height={size.height}
            className="mx-auto h-auto max-h-[40rem] w-full max-w-xl rounded-lg border object-contain"
          />
        )}
        <ToolStatus success={!busy && !!result && !error}>
          {busy
            ? "Resizing your image…"
            : result
              ? `Image ready · ${size.width} × ${size.height} px`
              : "Add a photo to see the preview."}
        </ToolStatus>
        {error && (
          <p role="alert" className="text-sm text-destructive">
            {error}
          </p>
        )}
        <div className="flex flex-wrap gap-2">
          <DownloadButton
            label="Download social PNG"
            href={busy ? undefined : result?.png}
            fileName={`social-${preset}.png`}
          />
          <DownloadButton
            label="Download social JPG"
            href={busy ? undefined : result?.jpg}
            fileName={`social-${preset}.jpg`}
          />
        </div>
        <RestartButton onRestart={reset} disabled={collection.opening}>
          Resize another social image
        </RestartButton>
      </SettingsPanel>
      <BatchImageExport
        fileName="social-images.zip"
        settingsKey={JSON.stringify([preset, fit, background, x, y])}
        transform={async (item) => {
          const canvas = drawCollage([{ image: item.canvas, x, y }], {
            ...size,
            columns: 1,
            gap: 0,
            margin: 0,
            background,
            fit,
          });
          try {
            return {
              blob: await encodeCanvas(canvas, "png", 1),
              name: `${item.name}-social-${preset}.png`,
            };
          } finally {
            canvas.width = 1;
            canvas.height = 1;
          }
        }}
      />
    </ToolWorkspace>
  );
}
