import { useCallback, useState } from "react";
import type { Tool } from "@/types/tool";
import { Switch } from "@/components/ui/switch";
import { SettingsPanel } from "../workspace";
import { ImageEditor, useEditorImage } from "../workspace/ImageEditor";
import { Choice, ColorControl, NumberControl } from "../workspace/EditorControls";
import type { LocalImage } from "../workspace/image-file";
import { DEFAULT_MOCKUP, drawMockup, type Device, type MockupOptions } from "./engine";

export function MockupCreator({ tool }: { tool: Tool }) {
  const state = useEditorImage();
  const [options, setOptions] = useState<MockupOptions>(DEFAULT_MOCKUP),
    [background, setBackground] = useState("#e5e7eb");
  const set = (updates: Partial<MockupOptions>) =>
    setOptions((current) => ({ ...current, ...updates }));
  const draw = useCallback((image: LocalImage) => drawMockup(image.canvas, options), [options]);
  return (
    <ImageEditor
      state={{
        ...state,
        reset: () => {
          state.reset();
          setOptions(DEFAULT_MOCKUP);
          setBackground("#e5e7eb");
        },
      }}
      draw={draw}
      intro={`Place a screenshot or design inside a phone, tablet, laptop, browser window or framed poster. ${tool.name} is free.`}
      downloadLabel="Download mockup"
      restartLabel="Create another mockup"
    >
      <SettingsPanel title="Mockup settings">
        <div className="grid gap-4 sm:grid-cols-2">
          <Choice
            label="Mockup"
            value={options.device}
            onChange={(v) => set({ device: v as Device })}
            options={[
              { value: "phone", label: "Phone" },
              { value: "tablet", label: "Tablet" },
              { value: "laptop", label: "Laptop" },
              { value: "browser", label: "Browser window" },
              { value: "poster", label: "Framed poster" },
            ]}
          />
          <Choice
            label="Design placement"
            value={options.cover ? "cover" : "contain"}
            onChange={(v) => set({ cover: v === "cover" })}
            options={[
              { value: "cover", label: "Fill the screen — crops edges" },
              { value: "contain", label: "Fit inside — shows everything" },
            ]}
          />
          <ColorControl
            label={options.device === "poster" ? "Frame color" : "Device color"}
            value={options.deviceColor}
            onChange={(v) => set({ deviceColor: v })}
          />
          <NumberControl
            label="Margin around mockup (px)"
            value={options.margin}
            max={400}
            onChange={(v) => set({ margin: v })}
          />
          <label className="flex items-center justify-between gap-3 text-sm">
            Transparent background
            <Switch
              aria-label="Transparent background"
              checked={options.background === null}
              onCheckedChange={(on) => set({ background: on ? null : background })}
            />
          </label>
          {options.background !== null && (
            <ColorControl
              label="Background color"
              value={options.background}
              onChange={(v) => {
                setBackground(v);
                set({ background: v });
              }}
            />
          )}
          <label className="flex items-center justify-between gap-3 text-sm">
            Soft shadow
            <Switch
              aria-label="Soft shadow"
              checked={options.shadow}
              onCheckedChange={(on) => set({ shadow: on })}
            />
          </label>
        </div>
        <p className="text-xs text-muted-foreground">
          Mockups are simple drawn frames, not photos of real products. Screens are 720 × 1560 px
          (phone), 1200 × 1600 px (tablet) and 1600 × 1000 px (laptop and browser). The poster
          follows your design's proportions.
        </p>
      </SettingsPanel>
    </ImageEditor>
  );
}
