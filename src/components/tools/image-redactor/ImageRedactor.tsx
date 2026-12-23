import { useCallback, useEffect, useState } from "react";
import { ReactCrop, type PercentCrop } from "react-image-crop";
import "react-image-crop/dist/ReactCrop.css";
import type { Tool } from "@/types/tool";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { SettingsPanel } from "../workspace";
import { Choice } from "../workspace/EditorControls";
import { ImageEditor, useEditorImage } from "../workspace/ImageEditor";
import type { LocalImage } from "../workspace/image-file";
import { mapCanvas } from "../image-adjust/engine";
import {
  clampArea,
  MAX_AREAS,
  NEW_AREA,
  nextArea,
  redactPixels,
  type Area,
  type RedactStyle,
} from "./engine";

export function ImageRedactor({ tool }: { tool: Tool }) {
  const state = useEditorImage();
  const [areas, setAreas] = useState<Area[]>([NEW_AREA]);
  const [active, setActive] = useState(0);
  const [style, setStyle] = useState<RedactStyle>("pixelate");
  const [strength, setStrength] = useState(40);
  const image = state.image;
  useEffect(() => {
    // A new picture starts again with one area in the middle.
    setAreas([NEW_AREA]);
    setActive(0);
  }, [image]);
  const draw = useCallback(
    (local: LocalImage) =>
      mapCanvas(local.canvas, (data, width, height) =>
        redactPixels(data, width, height, areas, style, strength),
      ),
    [areas, style, strength],
  );
  const selected = areas[active] ?? areas[0] ?? NEW_AREA;
  const crop: PercentCrop = {
    unit: "%",
    x: selected.x * 100,
    y: selected.y * 100,
    width: selected.width * 100,
    height: selected.height * 100,
  };
  function addArea() {
    if (areas.length >= MAX_AREAS) return;
    setAreas([...areas, nextArea(areas.length)]);
    setActive(areas.length);
  }
  function removeArea() {
    if (areas.length <= 1) return;
    setAreas(areas.filter((_, index) => index !== active));
    setActive(Math.max(0, active - 1));
  }
  return (
    <ImageEditor
      state={state}
      draw={draw}
      intro={`Cover faces, addresses, card numbers and anything else private before you share a picture with the free ${tool.name}.`}
      downloadLabel="Download redacted image"
      restartLabel="Redact another image"
    >
      {image && (
        <>
          <section aria-label="Areas to hide" className="min-w-0 rounded-2xl border bg-card p-5">
            <h2 className="font-sans text-sm font-semibold">Areas to hide</h2>
            <p className="my-3 text-xs text-muted-foreground">
              Drag the box over what you want to hide and pull its corners to resize it. Add another
              box for each extra area. The result below updates automatically.
            </p>
            <div className="flex justify-center">
              <ReactCrop
                crop={crop}
                keepSelection
                minWidth={8}
                minHeight={8}
                ariaLabels={{
                  cropArea: `Area ${active + 1} to hide. Use the arrow keys to move it`,
                  nwDragHandle: "Resize from the top left corner",
                  nDragHandle: "Resize from the top edge",
                  neDragHandle: "Resize from the top right corner",
                  eDragHandle: "Resize from the right edge",
                  seDragHandle: "Resize from the bottom right corner",
                  sDragHandle: "Resize from the bottom edge",
                  swDragHandle: "Resize from the bottom left corner",
                  wDragHandle: "Resize from the left edge",
                }}
                onChange={(_, p) => {
                  if (p.width <= 0 || p.height <= 0) return;
                  const next = clampArea({
                    x: p.x / 100,
                    y: p.y / 100,
                    width: p.width / 100,
                    height: p.height / 100,
                  });
                  setAreas((list) => list.map((area, index) => (index === active ? next : area)));
                }}
              >
                {/* The wrapper lets a finger scroll the page over the picture; only the box itself drags. */}
                <div className="relative">
                  <img
                    src={state.preview}
                    alt="Picture with the areas to hide"
                    width={image.canvas.width}
                    height={image.canvas.height}
                    className="block h-auto w-auto max-h-[32rem] max-w-full"
                  />
                  {areas.map((area, index) =>
                    index === active ? null : (
                      <button
                        key={index}
                        type="button"
                        aria-label={`Select area ${index + 1}`}
                        onPointerDown={(e) => e.stopPropagation()}
                        onClick={() => setActive(index)}
                        style={{
                          left: `${area.x * 100}%`,
                          top: `${area.y * 100}%`,
                          width: `${area.width * 100}%`,
                          height: `${area.height * 100}%`,
                        }}
                        className="absolute flex items-center justify-center border-2 border-dashed border-background bg-foreground/70 text-xs font-semibold text-background focus-visible:outline-hidden focus-visible:ring-3 focus-visible:ring-ring"
                      >
                        {index + 1}
                      </button>
                    ),
                  )}
                </div>
              </ReactCrop>
            </div>
            <div className="mt-4 grid gap-2 sm:grid-cols-2">
              <Button type="button" variant="outline" disabled={areas.length >= MAX_AREAS} onClick={addArea}>
                Add another area
              </Button>
              <Button type="button" variant="outline" disabled={areas.length <= 1} onClick={removeArea}>
                Remove this area
              </Button>
            </div>
            {areas.length > 1 && (
              <div role="group" aria-label="Choose an area to move" className="mt-3 flex flex-wrap gap-2">
                {areas.map((_, index) => (
                  <Button
                    key={index}
                    type="button"
                    size="sm"
                    variant={index === active ? "default" : "outline"}
                    aria-pressed={index === active}
                    onClick={() => setActive(index)}
                  >
                    Area {index + 1}
                  </Button>
                ))}
              </div>
            )}
            <p role="status" className="mt-3 text-xs text-muted-foreground">
              {areas.length === 1
                ? "1 area is hidden."
                : `${areas.length} areas are hidden. Area ${active + 1} is selected: choose another above, or tap its numbered box, to move that one instead.`}
              {areas.length >= MAX_AREAS && ` That is the most one picture can have (${MAX_AREAS}).`}
            </p>
          </section>
          <SettingsPanel title="How to hide it">
            <div className="grid gap-5 sm:grid-cols-2">
              <Choice
                label="Style"
                value={style}
                onChange={(v) => setStyle(v as RedactStyle)}
                options={[
                  { value: "pixelate", label: "Pixelate (squares)" },
                  { value: "blur", label: "Blur" },
                  { value: "solid", label: "Solid black bar" },
                ]}
              />
              {style !== "solid" && (
                <div className="space-y-3">
                  <p className="text-sm font-medium">Strength: {strength}</p>
                  <Slider
                    aria-label="Strength"
                    value={[strength]}
                    min={10}
                    max={100}
                    step={1}
                    onValueChange={(v) => setStrength(v[0] ?? 40)}
                  />
                </div>
              )}
            </div>
            <p className="text-xs text-muted-foreground">
              For text such as card numbers, addresses and passwords, choose the solid black bar: it
              removes the pixels completely. Pixelating and blurring suit faces and backgrounds, but
              short text can sometimes be guessed through them.
            </p>
          </SettingsPanel>
        </>
      )}
    </ImageEditor>
  );
}
