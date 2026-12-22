import { useState } from "react";
import type { Tool } from "@/types/tool";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RestartButton, SettingsPanel, ToolWorkspace, UploadArea } from "../workspace";
import { ColorControl, CopyValue, ImageSample } from "../workspace/EditorControls";
import { useEditorImage } from "../workspace/ImageEditor";
import { formatColor, fromHsl, hsl, normalizeHex } from "../color-palette-generator/engine";
export function ColorPicker({ tool }: { tool: Tool }) {
  const state = useEditorImage();
  const [hex, setHex] = useState("#6366F1");
  const valid = normalizeHex(hex);
  const [h, s, l] = valid ? hsl(valid) : [0, 0, 0];
  return (
    <ToolWorkspace>
      <p className="rounded-xl border bg-accent p-4 text-sm text-accent-foreground">
        Choose a color or sample an image. Get HEX, RGB, and HSL values without uploading anything.
      </p>
      <SettingsPanel title="Choose a color">
        <div className="grid gap-4 sm:grid-cols-2">
          <ColorControl label="Color chooser" value={valid ?? "#6366f1"} onChange={setHex} />
          <Label>
            HEX color
            <Input
              aria-label="HEX color"
              value={hex}
              maxLength={7}
              onChange={(e) => setHex(e.target.value)}
            />
          </Label>
        </div>
        {!valid && (
          <p role="alert" className="text-sm text-destructive">
            Enter a 3- or 6-digit HEX color.
          </p>
        )}
      </SettingsPanel>
      {valid && (
        <section aria-label="Color values" className="rounded-2xl border bg-card p-5">
          <div
            className="mb-5 h-24 rounded-xl border"
            style={{ backgroundColor: valid }}
            aria-label={`Selected color ${valid}`}
          />
          <div className="grid gap-4 sm:grid-cols-3">
            {(["hex", "rgb", "hsl"] as const).map((f) => (
              <CopyValue key={f} label={`Copy ${f.toUpperCase()}`} value={formatColor(valid, f)} />
            ))}
          </div>
          <h2 className="mb-3 mt-5 font-sans text-sm font-semibold">Lighter and darker shades</h2>
          <div className="grid grid-cols-5 gap-2">
            {[-30, -15, 0, 15, 30].map((delta) => {
              const shade = fromHsl(h, s, Math.max(0, Math.min(100, l + delta)));
              return (
                <button
                  key={delta}
                  aria-label={`Select shade ${shade}`}
                  onClick={() => setHex(shade)}
                  className="h-14 rounded-md border focus-visible:ring-3 focus-visible:ring-ring"
                  style={{ backgroundColor: shade }}
                  title={shade}
                />
              );
            })}
          </div>
        </section>
      )}
      <div hidden={!!state.image}>
        <UploadArea
          accept="image/*"
          disabled={state.opening}
          onFiles={(files) => void state.upload(files)}
          title={state.opening ? "Opening image…" : "Or add an image to sample its colors"}
          hint="JPG, PNG or WebP · Up to 20 MB · Large photos reduced to 4 megapixels"
        />
      </div>
      {state.error && (
        <div
          role="alert"
          className="space-y-3 rounded-xl border border-destructive p-4 text-sm text-destructive"
        >
          <p>{state.error}</p>
          <Button
            variant="outline"
            onClick={() => document.getElementById("picker-files")?.click()}
          >
            Pick from Files instead
          </Button>
        </div>
      )}
      <input
        id="picker-files"
        aria-label="Pick from Files"
        type="file"
        className="sr-only"
        tabIndex={-1}
        onClick={(e) => {
          e.currentTarget.value = "";
        }}
        onChange={(e) => void state.upload(Array.from(e.target.files ?? []))}
      />
      <ImageSample state={state} onPick={setHex} />
      <RestartButton
        onRestart={() => {
          state.reset();
          setHex("#6366F1");
        }}
      >
        Pick another color
      </RestartButton>
    </ToolWorkspace>
  );
}
