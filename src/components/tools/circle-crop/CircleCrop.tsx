import { useCallback, useEffect, useState } from "react";
import { ReactCrop, type PercentCrop } from "react-image-crop";
import "react-image-crop/dist/ReactCrop.css";
import type { Tool } from "@/types/tool";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { SettingsPanel } from "../workspace";
import { Choice, ColorControl } from "../workspace/EditorControls";
import { ImageEditor, useEditorImage } from "../workspace/ImageEditor";
import type { LocalImage } from "../workspace/image-file";
import {
  centeredCircle,
  CIRCLE_SIZES,
  clampCircle,
  drawCircle,
  outputSize,
  type Circle,
} from "./engine";

export function CircleCrop({ tool }: { tool: Tool }) {
  const state = useEditorImage();
  const image = state.image;
  const [circle, setCircle] = useState<Circle | null>(null),
    [size, setSize] = useState("0"),
    [solid, setSolid] = useState(false),
    [fill, setFill] = useState("#ffffff");
  useEffect(() => {
    // A new picture starts with the largest circle in the middle.
    setCircle(image ? centeredCircle(image.canvas.width, image.canvas.height) : null);
  }, [image]);
  const draw = useCallback(
    (local: LocalImage) => {
      const area = clampCircle(
        circle ?? centeredCircle(local.canvas.width, local.canvas.height),
        local.canvas.width,
        local.canvas.height,
      );
      return drawCircle(
        local.canvas,
        area,
        outputSize(area, Number(size)),
        solid ? fill : undefined,
      );
    },
    [circle, size, solid, fill],
  );
  const width = image?.canvas.width ?? 1,
    height = image?.canvas.height ?? 1;
  const crop: PercentCrop | undefined = circle
    ? {
        unit: "%",
        x: (circle.x / width) * 100,
        y: (circle.y / height) * 100,
        width: (circle.size / width) * 100,
        height: (circle.size / height) * 100,
      }
    : undefined;
  return (
    <ImageEditor
      state={state}
      draw={draw}
      batchSettingsKey={JSON.stringify([circle, width, height, size, solid, fill])}
      batchDraw={(local) => {
        const area = clampCircle(
          circle
            ? {
                x: (circle.x / width) * local.canvas.width,
                y: (circle.y / height) * local.canvas.height,
                size:
                  (circle.size / Math.min(width, height)) *
                  Math.min(local.canvas.width, local.canvas.height),
              }
            : centeredCircle(local.canvas.width, local.canvas.height),
          local.canvas.width,
          local.canvas.height,
        );
        return drawCircle(
          local.canvas,
          area,
          outputSize(area, Number(size)),
          solid ? fill : undefined,
        );
      }}
      ready={!!circle}
      intro={`Cut a photo into a perfect circle for a profile picture, avatar or logo with the free ${tool.name}.`}
      downloadLabel="Download circle image"
      restartLabel="Crop another image"
    >
      {image && (
        <>
          <section
            aria-label="Choose the circle"
            className="min-w-0 rounded-2xl border bg-card p-5"
          >
            <h2 className="font-sans text-sm font-semibold">Choose the circle</h2>
            <p className="my-3 text-xs text-muted-foreground">
              Drag the circle over the part you want to keep and pull its handles to make it bigger
              or smaller. The result below updates automatically.
            </p>
            <div className="flex justify-center">
              <ReactCrop
                {...(crop ? { crop } : {})}
                aspect={1}
                circularCrop
                keepSelection
                minWidth={24}
                minHeight={24}
                ariaLabels={{
                  cropArea: "Circle to keep. Use the arrow keys to move it",
                  nwDragHandle: "Resize from the top left",
                  nDragHandle: "Resize from the top",
                  neDragHandle: "Resize from the top right",
                  eDragHandle: "Resize from the right",
                  seDragHandle: "Resize from the bottom right",
                  sDragHandle: "Resize from the bottom",
                  swDragHandle: "Resize from the bottom left",
                  wDragHandle: "Resize from the left",
                }}
                onChange={(_, p) => {
                  if (p.width <= 0 || p.height <= 0) return;
                  setCircle(
                    clampCircle(
                      {
                        x: (p.x / 100) * width,
                        y: (p.y / 100) * height,
                        size: Math.min((p.width / 100) * width, (p.height / 100) * height),
                      },
                      width,
                      height,
                    ),
                  );
                }}
              >
                {/* The wrapper lets a finger scroll the page over the picture; only the circle drags. */}
                <div className="relative">
                  <img
                    src={state.preview}
                    alt="Picture with the circle to keep"
                    width={width}
                    height={height}
                    className="block h-auto w-auto max-h-[32rem] max-w-full"
                  />
                </div>
              </ReactCrop>
            </div>
            <Button
              type="button"
              variant="outline"
              className="mt-4"
              onClick={() => setCircle(centeredCircle(width, height, 1))}
            >
              Use the largest centered circle
            </Button>
          </section>
          <SettingsPanel title="Circle settings">
            <div className="grid gap-5 sm:grid-cols-2">
              <Choice
                label="Saved size"
                value={size}
                onChange={setSize}
                options={CIRCLE_SIZES.map((value) => ({
                  value: String(value),
                  label:
                    value === 0
                      ? `Same as the circle (${circle?.size ?? 0} px)`
                      : `${value} × ${value} px`,
                }))}
              />
              <label className="flex min-h-11 items-center justify-between gap-3 text-sm">
                Fill the corners with a color
                <Switch
                  aria-label="Fill the corners with a color"
                  checked={solid}
                  onCheckedChange={setSolid}
                />
              </label>
              {solid && <ColorControl label="Corner color" value={fill} onChange={setFill} />}
            </div>
            <p className="text-xs text-muted-foreground">
              Batch exports use the same relative circle position and size on each photo. Leave the
              corners unfilled and download as PNG or WebP to keep them transparent. JPG cannot be
              transparent, so its corners are white unless you choose a color.
            </p>
          </SettingsPanel>
        </>
      )}
    </ImageEditor>
  );
}
