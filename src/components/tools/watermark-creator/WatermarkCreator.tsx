import { useCallback, useRef, useState } from "react";
import type { Tool } from "@/types/tool";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { SettingsPanel, UploadArea } from "../workspace";
import { ImageEditor, useEditorImage } from "../workspace/ImageEditor";
import type { LocalImage } from "../workspace/image-file";
import {
  DEFAULT_WATERMARK,
  drawWatermark,
  type WatermarkPosition,
  type WatermarkSettings,
} from "./engine";
const POSITIONS: { value: WatermarkPosition; label: string }[] = [
  { value: "top-left", label: "Top left" },
  { value: "top-center", label: "Top center" },
  { value: "top-right", label: "Top right" },
  { value: "middle-left", label: "Middle left" },
  { value: "center", label: "Center" },
  { value: "middle-right", label: "Middle right" },
  { value: "bottom-left", label: "Bottom left" },
  { value: "bottom-center", label: "Bottom center" },
  { value: "bottom-right", label: "Bottom right" },
];
export function WatermarkCreator({ tool }: { tool: Tool }) {
  const state = useEditorImage();
  const logo = useEditorImage();
  const logoFiles = useRef<HTMLInputElement>(null);
  const [settings, setSettings] = useState<WatermarkSettings>(DEFAULT_WATERMARK);
  function update<K extends keyof WatermarkSettings>(key: K, value: WatermarkSettings[K]) {
    setSettings((current) => ({ ...current, [key]: value }));
  }
  const logoCanvas = logo.image?.canvas;
  const draw = useCallback(
    (local: LocalImage) => drawWatermark(local.canvas, settings, logoCanvas),
    [settings, logoCanvas],
  );
  const ready = settings.type === "logo" ? !!logoCanvas && !logo.opening : !!settings.text.trim();
  return (
    <ImageEditor
      state={state}
      draw={draw}
      batchSettingsKey={JSON.stringify([settings, logo.preview])}
      ready={ready}
      intro="Add a text or logo watermark, adjust its placement, or repeat it across your photo. The preview updates automatically."
      downloadLabel="Download watermarked image"
      restartLabel="Watermark another image"
    >
      {state.image && (
        <SettingsPanel title="Watermark settings">
          <div className="grid gap-5 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="watermark-type">Watermark type</Label>
              <Select
                value={settings.type}
                onValueChange={(v) => update("type", v as WatermarkSettings["type"])}
              >
                <SelectTrigger id="watermark-type" aria-label="Watermark type">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="text">Text</SelectItem>
                  <SelectItem value="logo">Logo image</SelectItem>
                </SelectContent>
              </Select>
            </div>
            {settings.type === "text" && (
              <div className="space-y-2">
                <Label htmlFor="watermark-text">Watermark text</Label>
                <Input
                  id="watermark-text"
                  value={settings.text}
                  maxLength={120}
                  onChange={(e) => update("text", e.target.value)}
                  placeholder="Enter your name or copyright"
                />
              </div>
            )}
          </div>
          {settings.type === "text" ? (
            <div className="grid gap-5 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="watermark-font">Font style</Label>
                <Select
                  value={settings.font}
                  onValueChange={(v) => update("font", v as WatermarkSettings["font"])}
                >
                  <SelectTrigger id="watermark-font" aria-label="Font style">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="sans-serif">Sans serif</SelectItem>
                    <SelectItem value="serif">Serif</SelectItem>
                    <SelectItem value="monospace">Monospace</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="watermark-color">Text color</Label>
                <div className="flex items-center gap-3">
                  <input
                    id="watermark-color"
                    type="color"
                    value={settings.color}
                    onChange={(e) => update("color", e.target.value)}
                    className="h-11 w-16 rounded-md border bg-background p-1"
                  />
                  <span className="text-sm">{settings.color.toUpperCase()}</span>
                </div>
              </div>
            </div>
          ) : (
            <section aria-label="Logo image" className="space-y-3">
              <p className="text-sm text-muted-foreground">
                A transparent PNG works best. Add a logo to prepare your result.
              </p>
              <input
                ref={logoFiles}
                type="file"
                aria-label="Pick logo from Files"
                className="sr-only"
                tabIndex={-1}
                onChange={(e) => void logo.upload(Array.from(e.target.files ?? []))}
              />
              {logo.error && (
                <div role="alert" className="space-y-2 text-sm text-destructive">
                  <p>{logo.error}</p>
                  <Button
                    variant="outline"
                    onClick={() => {
                      if (logoFiles.current) logoFiles.current.value = "";
                      logoFiles.current?.click();
                    }}
                  >
                    Pick logo from Files instead
                  </Button>
                </div>
              )}
              {logo.image ? (
                <div className="flex flex-wrap items-center gap-4">
                  <img
                    src={logo.preview}
                    alt="Watermark logo"
                    width={logo.image.canvas.width}
                    height={logo.image.canvas.height}
                    className="h-20 w-20 rounded-md border object-contain"
                  />
                  <Button variant="outline" onClick={logo.reset}>
                    Change logo
                  </Button>
                </div>
              ) : (
                <UploadArea
                  accept="image/*"
                  disabled={logo.opening}
                  onFiles={(files) => void logo.upload(files)}
                  title={logo.opening ? "Opening logo…" : "Add your watermark logo"}
                  hint="JPG, PNG or WebP · Up to 20 MB"
                />
              )}
            </section>
          )}
          <div className="grid gap-5 sm:grid-cols-2">
            {(
              [
                {
                  key: "size",
                  label: settings.type === "logo" ? "Logo width" : "Text size",
                  min: 1,
                  max: 50,
                  suffix: "% of image width",
                },
                { key: "opacity", label: "Opacity", min: 0, max: 100, suffix: "%" },
                { key: "rotation", label: "Rotation", min: -90, max: 90, suffix: "°" },
              ] as const
            ).map((item) => (
              <div key={item.key} className="space-y-3">
                <p className="text-sm font-medium">
                  {item.label}: {settings[item.key]}
                  {item.suffix}
                </p>
                <Slider
                  aria-label={item.label}
                  value={[settings[item.key]]}
                  min={item.min}
                  max={item.max}
                  step={1}
                  onValueChange={(v) => update(item.key, v[0] ?? settings[item.key])}
                />
              </div>
            ))}
            <label className="flex items-center justify-between gap-3 text-sm font-medium">
              Repeat watermark
              <Switch
                aria-label="Repeat watermark"
                checked={settings.repeat}
                onCheckedChange={(v) => update("repeat", v)}
              />
            </label>
            {settings.repeat ? (
              <div className="space-y-3">
                <p className="text-sm font-medium">Spacing: {settings.spacing}%</p>
                <Slider
                  aria-label="Spacing"
                  value={[settings.spacing]}
                  min={2}
                  max={50}
                  step={1}
                  onValueChange={(v) => update("spacing", v[0] ?? 10)}
                />
              </div>
            ) : (
              <div className="space-y-2">
                <Label htmlFor="watermark-position">Position</Label>
                <Select
                  value={settings.position}
                  onValueChange={(v) => update("position", v as WatermarkPosition)}
                >
                  <SelectTrigger id="watermark-position" aria-label="Position">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {POSITIONS.map((p) => (
                      <SelectItem key={p.value} value={p.value}>
                        {p.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}
          </div>
          <p className="text-xs text-muted-foreground">
            Settings and logo stay for the next photo while this tool is open, but are not saved
            after leaving or reloading. Long text and large logos are fitted inside the image.
            Watermarks discourage reuse but cannot prevent copying.
          </p>
        </SettingsPanel>
      )}
    </ImageEditor>
  );
}
