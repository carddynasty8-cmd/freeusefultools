import { useCallback, useState } from "react";
import type { Tool } from "@/types/tool";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { SettingsPanel } from "../workspace";
import { ImageEditor, useEditorImage } from "../workspace/ImageEditor";
import { Choice } from "../workspace/EditorControls";
import type { LocalImage } from "../workspace/image-file";
import { flipPixels, invertPixels, mapCanvas, tonePixels, type ToneStyle } from "./engine";

export function BlackAndWhite({ tool }: { tool: Tool }) {
  const state = useEditorImage();
  const [style, setStyle] = useState<ToneStyle>("grayscale"),
    [amount, setAmount] = useState(100),
    [threshold, setThreshold] = useState(128);
  const draw = useCallback(
    (image: LocalImage) =>
      mapCanvas(image.canvas, (data) => tonePixels(data, style, amount, threshold)),
    [style, amount, threshold],
  );
  return (
    <ImageEditor
      state={state}
      draw={draw}
      batchSettingsKey={JSON.stringify([style, amount, threshold])}
      intro={`Turn a color photo into black and white with the free ${tool.name}. The preview updates automatically.`}
      downloadLabel="Download black and white image"
      restartLabel="Convert another image"
    >
      <SettingsPanel title="Black and white settings">
        <div className="grid gap-5 sm:grid-cols-2">
          <Choice
            label="Style"
            value={style}
            onChange={(v) => setStyle(v as ToneStyle)}
            options={[
              { value: "grayscale", label: "Grayscale (shades of grey)" },
              { value: "sepia", label: "Sepia (warm brown)" },
              { value: "black-white", label: "Pure black and white" },
            ]}
          />
          <div className="space-y-3">
            <p className="text-sm font-medium">Strength: {amount}%</p>
            <Slider
              aria-label="Strength"
              value={[amount]}
              min={0}
              max={100}
              step={1}
              onValueChange={(v) => setAmount(v[0] ?? 100)}
            />
          </div>
          {style === "black-white" && (
            <div className="space-y-3">
              <p className="text-sm font-medium">Black and white balance: {threshold}</p>
              <Slider
                aria-label="Black and white balance"
                value={[threshold]}
                min={1}
                max={254}
                step={1}
                onValueChange={(v) => setThreshold(v[0] ?? 128)}
              />
            </div>
          )}
        </div>
        <p className="text-xs text-muted-foreground">
          Lower strength keeps some of the original color. Pure black and white suits scans,
          signatures and line drawings; move the balance to make more of the picture black or white.
          Transparent areas stay transparent.
        </p>
      </SettingsPanel>
    </ImageEditor>
  );
}

export function InvertImage({ tool }: { tool: Tool }) {
  const state = useEditorImage();
  const draw = useCallback((image: LocalImage) => mapCanvas(image.canvas, invertPixels), []);
  return (
    <ImageEditor
      state={state}
      draw={draw}
      batchSettingsKey={"invert"}
      intro={`The free ${tool.name} swaps every color for its opposite: black becomes white, blue becomes orange.`}
      downloadLabel="Download inverted image"
      restartLabel="Invert another image"
    >
      <SettingsPanel title="How it works">
        <p className="text-sm text-muted-foreground">
          Colors are inverted as soon as you add an image. There is nothing to adjust. Transparent
          areas stay transparent, so a dark logo on a clear background becomes a light logo. Choose
          PNG below to keep that transparency.
        </p>
      </SettingsPanel>
    </ImageEditor>
  );
}

export function FlipImage({ tool }: { tool: Tool }) {
  const state = useEditorImage();
  const [horizontal, setHorizontal] = useState(true),
    [vertical, setVertical] = useState(false);
  const draw = useCallback(
    (image: LocalImage) =>
      mapCanvas(image.canvas, (data, width, height) =>
        flipPixels(data, width, height, horizontal, vertical),
      ),
    [horizontal, vertical],
  );
  return (
    <ImageEditor
      state={state}
      draw={draw}
      batchSettingsKey={JSON.stringify([horizontal, vertical])}
      intro={`Mirror a picture left to right or turn it upside down with the free ${tool.name}.`}
      downloadLabel="Download flipped image"
      restartLabel="Flip another image"
    >
      <SettingsPanel title="Flip settings">
        <div className="grid gap-x-6 gap-y-2 sm:grid-cols-2">
          <label className="flex min-h-11 items-center justify-between gap-3 text-sm">
            Mirror left to right
            <Switch
              aria-label="Mirror left to right"
              checked={horizontal}
              onCheckedChange={setHorizontal}
            />
          </label>
          <label className="flex min-h-11 items-center justify-between gap-3 text-sm">
            Flip top to bottom
            <Switch
              aria-label="Flip top to bottom"
              checked={vertical}
              onCheckedChange={setVertical}
            />
          </label>
        </div>
        <p className="text-xs text-muted-foreground">
          Turn both on to rotate the picture by 180°. Mirroring also reverses any writing in the
          picture.
        </p>
      </SettingsPanel>
    </ImageEditor>
  );
}
