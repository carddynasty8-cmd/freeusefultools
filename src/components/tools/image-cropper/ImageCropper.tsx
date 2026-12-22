import { useCallback, useEffect, useState } from "react";
import { ReactCrop, type PercentCrop } from "react-image-crop";
import "react-image-crop/dist/ReactCrop.css";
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
import { SettingsPanel } from "../workspace";
import { ImageEditor, useEditorImage } from "../workspace/ImageEditor";
import type { LocalImage } from "../workspace/image-file";
import {
  centeredCrop,
  clampCrop,
  drawCrop,
  resizeCrop,
  transformImage,
  type CropRect,
} from "./engine";

const RATIOS = [
  { value: "free", label: "Freeform" },
  { value: "1", label: "1:1 Square" },
  { value: String(16 / 9), label: "16:9 Landscape" },
  { value: String(4 / 3), label: "4:3 Photo" },
  { value: String(9 / 16), label: "9:16 Story / Reels" },
  { value: "1.5", label: "3:2 Photo" },
];
export function ImageCropper({ tool }: { tool: Tool }) {
  const state = useEditorImage();
  const [ratioKey, setRatioKey] = useState("free");
  const [rotation, setRotation] = useState(0);
  const [flipX, setFlipX] = useState(false);
  const [flipY, setFlipY] = useState(false);
  const [crop, setCrop] = useState<CropRect>({ x: 0, y: 0, width: 1, height: 1 });
  const [sourceUrl, setSourceUrl] = useState("");
  const ratio = ratioKey === "free" ? undefined : Number(ratioKey);
  const image = state.image;
  const width = image ? (rotation % 180 ? image.canvas.height : image.canvas.width) : 1;
  const height = image ? (rotation % 180 ? image.canvas.width : image.canvas.height) : 1;
  useEffect(() => {
    if (image) {
      setRotation(0);
      setFlipX(false);
      setFlipY(false);
      setRatioKey("free");
      setCrop(centeredCrop(image.canvas.width, image.canvas.height));
    }
  }, [image]);
  useEffect(() => {
    if (!image) {
      setSourceUrl("");
      return;
    }
    const canvas = transformImage(image.canvas, rotation, flipX, flipY);
    setSourceUrl(canvas.toDataURL("image/png"));
  }, [image, rotation, flipX, flipY]);
  const draw = useCallback(
    (local: LocalImage) => drawCrop(transformImage(local.canvas, rotation, flipX, flipY), crop),
    [rotation, flipX, flipY, crop],
  );
  const validCrop = clampCrop(crop, width, height);
  const percent: PercentCrop = {
    unit: "%",
    x: (validCrop.x / width) * 100,
    y: (validCrop.y / height) * 100,
    width: (validCrop.width / width) * 100,
    height: (validCrop.height / height) * 100,
  };
  function changeRatio(value: string) {
    setRatioKey(value);
    setCrop(centeredCrop(width, height, value === "free" ? undefined : Number(value)));
  }
  function rotate() {
    const next = (rotation + 90) % 360;
    setRotation(next);
    setCrop(centeredCrop(height, width, ratio));
  }
  return (
    <ImageEditor
      state={state}
      draw={draw}
      intro="Drag the selection or its handles to crop. Choose a ratio or enter exact pixels; the result updates automatically."
      downloadLabel="Download cropped image"
      restartLabel="Crop another image"
    >
      {image && (
        <>
          <SettingsPanel title="Crop settings">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="crop-ratio">Aspect ratio</Label>
                <Select value={ratioKey} onValueChange={changeRatio}>
                  <SelectTrigger id="crop-ratio" aria-label="Aspect ratio">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {RATIOS.map((r) => (
                      <SelectItem key={r.value} value={r.value}>
                        {r.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="flex flex-wrap items-end gap-2">
                <Button variant="outline" onClick={rotate}>
                  Rotate 90°
                </Button>
                <Button variant="outline" aria-pressed={flipX} onClick={() => setFlipX(!flipX)}>
                  Flip horizontal
                </Button>
                <Button variant="outline" aria-pressed={flipY} onClick={() => setFlipY(!flipY)}>
                  Flip vertical
                </Button>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
              {(["x", "y", "width", "height"] as const).map((key) => (
                <div key={key} className="space-y-2">
                  <Label htmlFor={`crop-${key}`}>
                    {key === "x"
                      ? "Left (px)"
                      : key === "y"
                        ? "Top (px)"
                        : key === "width"
                          ? "Crop width (px)"
                          : "Crop height (px)"}
                  </Label>
                  <Input
                    id={`crop-${key}`}
                    type="number"
                    min={key === "x" || key === "y" ? 0 : 1}
                    max={
                      key === "x"
                        ? width - validCrop.width
                        : key === "y"
                          ? height - validCrop.height
                          : key === "width"
                            ? width
                            : height
                    }
                    value={validCrop[key]}
                    onChange={(e) => {
                      if (!e.target.value) return;
                      const value = Number(e.target.value);
                      setCrop(
                        key === "width" || key === "height"
                          ? resizeCrop(validCrop, key, value, width, height, ratio)
                          : clampCrop({ ...validCrop, [key]: value }, width, height),
                      );
                    }}
                  />
                </div>
              ))}
            </div>
            <p className="text-xs text-muted-foreground">
              Working image: {width} × {height} px. Drag to move or resize; keyboard arrow keys also
              move the selection. Cropping does not enlarge your image.
            </p>
          </SettingsPanel>
          <section aria-label="Crop selection" className="min-w-0 rounded-2xl border bg-card p-5">
            <h2 className="mb-4 font-sans text-sm font-semibold">Crop selection</h2>
            <div className="flex justify-center">
              {sourceUrl && (
                <ReactCrop
                  crop={percent}
                  {...(ratio ? { aspect: ratio } : {})}
                  keepSelection
                  ruleOfThirds
                  onChange={(_, p) => {
                    if (p.width > 0 && p.height > 0)
                      setCrop(
                        clampCrop(
                          {
                            x: (p.x * width) / 100,
                            y: (p.y * height) / 100,
                            width: (p.width * width) / 100,
                            height: (p.height * height) / 100,
                          },
                          width,
                          height,
                        ),
                      );
                  }}
                >
                  <img
                    src={sourceUrl}
                    alt="Image to crop"
                    width={width}
                    height={height}
                    className="block h-auto w-auto max-h-[32rem] max-w-full"
                  />
                </ReactCrop>
              )}
            </div>
          </section>
        </>
      )}
    </ImageEditor>
  );
}
