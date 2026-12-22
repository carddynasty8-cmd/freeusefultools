import { useCallback, useState } from "react";
import type { Tool } from "@/types/tool";
import { Switch } from "@/components/ui/switch";
import { SettingsPanel } from "../workspace";
import { ImageEditor, useEditorImage } from "../workspace/ImageEditor";
import { Choice, ColorControl, NumberControl } from "../workspace/EditorControls";
import type { LocalImage } from "../workspace/image-file";
import { DEFAULT_TILING, drawTiling, type TilingMode, type TilingOptions } from "./engine";

export function ImageTiling({ tool }: { tool: Tool }) {
  const state = useEditorImage();
  const [options, setOptions] = useState<TilingOptions>(DEFAULT_TILING),
    [transparent, setTransparent] = useState(true),
    [background, setBackground] = useState("#ffffff");
  const set = (updates: Partial<TilingOptions>) =>
    setOptions((current) => ({ ...current, ...updates }));
  const draw = useCallback(
    (image: LocalImage) => drawTiling(image.canvas, options, transparent ? null : background),
    [options, transparent, background],
  );
  return (
    <ImageEditor
      state={{
        ...state,
        reset: () => {
          state.reset();
          setOptions(DEFAULT_TILING);
        },
      }}
      draw={draw}
      intro={`Repeat one image in rows and columns to make a wallpaper or repeating pattern. ${tool.name} is free.`}
      downloadLabel="Download tiled image"
      restartLabel="Tile another image"
    >
      <SettingsPanel title="Tiling settings">
        <div className="grid gap-4 sm:grid-cols-2">
          <Choice
            label="Layout"
            value={options.mode}
            onChange={(v) => set({ mode: v as TilingMode })}
            options={[
              { value: "grid", label: "Grid — straight repeat" },
              { value: "mirror", label: "Mirror — flip alternate tiles" },
              { value: "brick", label: "Brick — offset alternate rows" },
              { value: "half-drop", label: "Half drop — offset alternate columns" },
            ]}
          />
          <NumberControl
            label="Tile width (px)"
            value={options.tileWidth}
            min={16}
            max={2000}
            onChange={(v) => set({ tileWidth: v })}
          />
          <NumberControl
            label="Columns"
            value={options.columns}
            min={1}
            max={12}
            onChange={(v) => set({ columns: v })}
          />
          <NumberControl
            label="Rows"
            value={options.rows}
            min={1}
            max={12}
            onChange={(v) => set({ rows: v })}
          />
          <NumberControl
            label="Gap between tiles (px)"
            value={options.gap}
            max={200}
            onChange={(v) => set({ gap: v })}
          />
          <label className="flex items-center justify-between gap-3 text-sm">
            Transparent gaps
            <Switch
              aria-label="Transparent gaps"
              checked={transparent}
              onCheckedChange={setTransparent}
            />
          </label>
          {!transparent && (
            <ColorControl label="Gap color" value={background} onChange={setBackground} />
          )}
        </div>
        <p className="text-xs text-muted-foreground">
          Tile height follows your image's proportions. The canvas is columns × rows of tiles plus
          gaps, up to 6 megapixels. Brick and half drop wrap around the edges so the result repeats
          seamlessly.
        </p>
      </SettingsPanel>
    </ImageEditor>
  );
}
