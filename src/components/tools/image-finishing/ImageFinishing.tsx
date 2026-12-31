import { useCallback, useState } from "react";
import type { Tool } from "@/types/tool";
import { Switch } from "@/components/ui/switch";
import { SettingsPanel } from "../workspace";
import { ImageEditor, useEditorImage } from "../workspace/ImageEditor";
import { Choice, ColorControl, ImageSample, NumberControl } from "../workspace/EditorControls";
import type { LocalImage } from "../workspace/image-file";
import { drawBorder, drawReplacement, drawRounded, type Corners } from "./engine";
export function RoundedCorners({ tool }: { tool: Tool }) {
  const state = useEditorImage();
  const [radius, setRadius] = useState(40),
    [individual, setIndividual] = useState(false),
    [corners, setCorners] = useState<Corners>([40, 40, 40, 40]),
    [circle, setCircle] = useState(false),
    [transparent, setTransparent] = useState(true),
    [fill, setFill] = useState("#ffffff");
  const draw = useCallback(
    (image: LocalImage) =>
      drawRounded(
        image.canvas,
        individual ? corners : [radius, radius, radius, radius],
        transparent ? null : fill,
        circle,
      ),
    [radius, individual, corners, transparent, fill, circle],
  );
  return (
    <ImageEditor
      state={state}
      draw={draw}
      batchSettingsKey={JSON.stringify([radius, individual, corners, circle, transparent, fill])}
      intro="Round every corner or adjust each one separately. The preview updates automatically."
      downloadLabel="Download rounded image"
      restartLabel="Round another image"
    >
      <SettingsPanel title="Corner settings">
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="flex items-center justify-between gap-3 text-sm">
            Circle mask
            <Switch aria-label="Circle mask" checked={circle} onCheckedChange={setCircle} />
          </label>
          <label className="flex items-center justify-between gap-3 text-sm">
            Transparent corners
            <Switch
              aria-label="Transparent corners"
              checked={transparent}
              onCheckedChange={setTransparent}
            />
          </label>
          {!circle && (
            <>
              <label className="flex items-center justify-between gap-3 text-sm">
                Individual corners
                <Switch
                  aria-label="Individual corners"
                  checked={individual}
                  onCheckedChange={setIndividual}
                />
              </label>
              {individual ? (
                (["Top left", "Top right", "Bottom right", "Bottom left"] as const).map(
                  (label, i) => (
                    <NumberControl
                      key={label}
                      label={`${label} radius (px)`}
                      value={corners[i] ?? 40}
                      max={2000}
                      onChange={(v) =>
                        setCorners((current) => current.map((c, n) => (n === i ? v : c)) as Corners)
                      }
                    />
                  ),
                )
              ) : (
                <NumberControl
                  label="Corner radius (px)"
                  value={radius}
                  max={2000}
                  onChange={setRadius}
                />
              )}
            </>
          )}
          {!transparent && <ColorControl label="Corner fill" value={fill} onChange={setFill} />}
        </div>
        <p className="text-xs text-muted-foreground">
          Radius is limited to half the shorter side. Circle mask is centered and crops the longer
          side without changing the canvas size. PNG keeps transparent corners; JPG fills them
          white.
        </p>
      </SettingsPanel>
    </ImageEditor>
  );
}
export function ColorReplacement({ tool }: { tool: Tool }) {
  const state = useEditorImage();
  const [from, setFrom] = useState("#ff0000"),
    [to, setTo] = useState("#0000ff"),
    [tolerance, setTolerance] = useState(15),
    [shading, setShading] = useState(true);
  const draw = useCallback(
    (image: LocalImage) => drawReplacement(image.canvas, from, to, tolerance, shading),
    [from, to, tolerance, shading],
  );
  return (
    <ImageEditor
      state={state}
      draw={draw}
      batchSettingsKey={JSON.stringify([from, to, tolerance, shading])}
      intro="Pick a color in your image and replace it. Adjust tolerance to include similar shades."
      downloadLabel="Download recolored image"
      restartLabel="Recolor another image"
    >
      <SettingsPanel title="Replacement settings">
        <div className="grid gap-4 sm:grid-cols-2">
          <ColorControl label="Color to replace" value={from} onChange={setFrom} />
          <ColorControl label="Replacement color" value={to} onChange={setTo} />
          <NumberControl
            label="Tolerance (%)"
            value={tolerance}
            max={100}
            onChange={setTolerance}
          />
          <label className="flex items-center justify-between gap-3 text-sm">
            Preserve shading
            <Switch aria-label="Preserve shading" checked={shading} onCheckedChange={setShading} />
          </label>
        </div>
        <p className="text-xs text-muted-foreground">
          Tolerance 0 replaces exact RGB matches. Higher values include more colors. Preserve
          shading retains relative channel differences; very bright or dark colors can clip.
          Transparency is unchanged.
        </p>
      </SettingsPanel>
      <ImageSample state={state} onPick={setFrom} />
    </ImageEditor>
  );
}
export function ImageBorder({ tool }: { tool: Tool }) {
  const state = useEditorImage();
  const [border, setBorder] = useState(20),
    [padding, setPadding] = useState(0),
    [mode, setMode] = useState("outer"),
    [color, setColor] = useState("#000000"),
    [matte, setMatte] = useState("#ffffff"),
    [radius, setRadius] = useState(0);
  const draw = useCallback(
    (image: LocalImage) =>
      drawBorder(image.canvas, border, padding, mode === "outer", color, matte, radius),
    [border, padding, mode, color, matte, radius],
  );
  return (
    <ImageEditor
      state={state}
      draw={draw}
      batchSettingsKey={JSON.stringify([border, padding, mode, color, matte, radius])}
      intro="Add a colored frame with optional mat padding and rounded outer corners."
      downloadLabel="Download bordered image"
      restartLabel="Border another image"
    >
      <SettingsPanel title="Border settings">
        <div className="grid gap-4 sm:grid-cols-2">
          <Choice
            label="Border placement"
            value={mode}
            onChange={setMode}
            options={[
              { value: "outer", label: "Outer — expand canvas" },
              { value: "inner", label: "Inner — fit image inside" },
            ]}
          />
          <NumberControl label="Border width (px)" value={border} onChange={setBorder} />
          <NumberControl label="Mat padding (px)" value={padding} onChange={setPadding} />
          <NumberControl
            label="Outer corner radius (px)"
            value={radius}
            max={2000}
            onChange={setRadius}
          />
          <ColorControl label="Border color" value={color} onChange={setColor} />
          <ColorControl label="Mat color" value={matte} onChange={setMatte} />
        </div>
        <p className="text-xs text-muted-foreground">
          Outer adds pixels without resizing the image. Inner keeps output dimensions and fits the
          image into the remaining area, which may slightly change its proportions. Maximum output:
          6 megapixels and 8192 px per side.
        </p>
      </SettingsPanel>
    </ImageEditor>
  );
}
