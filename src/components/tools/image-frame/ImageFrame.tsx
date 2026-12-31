import { useCallback, useState } from "react";
import type { Tool } from "@/types/tool";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { SettingsPanel } from "../workspace";
import { ImageEditor, useEditorImage } from "../workspace/ImageEditor";
import { Choice, ColorControl, NumberControl } from "../workspace/EditorControls";
import type { LocalImage } from "../workspace/image-file";
import { FRAME_PRESETS, drawFrame, type FrameOptions, type FrameStyle } from "./engine";

export function ImageFrame({ tool }: { tool: Tool }) {
  const state = useEditorImage();
  const [options, setOptions] = useState<FrameOptions>(FRAME_PRESETS.classic);
  const set = (updates: Partial<FrameOptions>) =>
    setOptions((current) => ({ ...current, ...updates }));
  const draw = useCallback((image: LocalImage) => drawFrame(image.canvas, options), [options]);
  const instant = options.style === "instant";
  return (
    <ImageEditor
      state={{
        ...state,
        reset: () => {
          state.reset();
          setOptions(FRAME_PRESETS.classic);
        },
      }}
      draw={draw}
      batchSettingsKey={JSON.stringify(options)}
      intro={`Add a classic bevelled frame, a modern gallery frame or an instant-photo border, with an optional caption. ${tool.name} is free.`}
      downloadLabel="Download framed image"
      restartLabel="Frame another image"
    >
      <SettingsPanel title="Frame settings">
        <div className="grid gap-4 sm:grid-cols-2">
          <Choice
            label="Frame style"
            value={options.style}
            onChange={(v) =>
              setOptions((current) => ({
                ...FRAME_PRESETS[v as FrameStyle],
                caption: current.caption,
              }))
            }
            options={[
              { value: "classic", label: "Classic — bevelled frame and mat" },
              { value: "modern", label: "Modern — thin frame, wide mat" },
              { value: "instant", label: "Instant photo — deep bottom border" },
            ]}
          />
          <div className="space-y-2">
            <Label htmlFor="frame-caption">Caption (optional)</Label>
            <Input
              id="frame-caption"
              value={options.caption}
              maxLength={80}
              onChange={(e) => set({ caption: e.target.value })}
            />
          </div>
          {!instant && (
            <NumberControl
              label="Frame width (px)"
              value={options.frame}
              max={400}
              onChange={(v) => set({ frame: v })}
            />
          )}
          <NumberControl
            label={instant ? "Border width (px)" : "Mat width (px)"}
            value={options.mat}
            max={400}
            onChange={(v) => set({ mat: v })}
          />
          {!instant && (
            <ColorControl
              label="Frame color"
              value={options.frameColor}
              onChange={(v) => set({ frameColor: v })}
            />
          )}
          <ColorControl
            label={instant ? "Border color" : "Mat color"}
            value={options.matColor}
            onChange={(v) => set({ matColor: v })}
          />
        </div>
        <p className="text-xs text-muted-foreground">
          The frame is added around your photo, which keeps its working size. Maximum output: 6
          megapixels. The caption is drawn with a font already on your device, so it can look
          different on another device.
        </p>
      </SettingsPanel>
    </ImageEditor>
  );
}
