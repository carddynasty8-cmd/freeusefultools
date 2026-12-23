import { useCallback, useEffect, useState } from "react";
import type { Tool } from "@/types/tool";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { SettingsPanel } from "../workspace";
import { Choice, ColorControl } from "../workspace/EditorControls";
import { ImageEditor, useEditorImage } from "../workspace/ImageEditor";
import type { LocalImage } from "../workspace/image-file";
import { DEFAULT_MEME, drawMeme, MEME_FONTS, type MemeFont, type MemeSettings } from "./engine";

/** Registers the bundled caption fonts so the canvas can draw with them. */
async function loadCaptionFonts() {
  const files = await Promise.all([
    import("@fontsource/bebas-neue/files/bebas-neue-latin-400-normal.woff?url"),
    import("@fontsource/inter/files/inter-latin-700-normal.woff?url"),
  ]);
  const families = [MEME_FONTS.classic.family, MEME_FONTS.bold.family];
  await Promise.all(
    files.map(async (file, index) => {
      const face = new FontFace(families[index] ?? "", `url(${file.default})`);
      document.fonts.add(await face.load());
    }),
  );
}

export function MemeGenerator({ tool }: { tool: Tool }) {
  const state = useEditorImage();
  const [settings, setSettings] = useState<MemeSettings>(DEFAULT_MEME);
  const [fontsReady, setFontsReady] = useState(false);
  const set = <K extends keyof MemeSettings>(key: K, value: MemeSettings[K]) =>
    setSettings((current) => ({ ...current, [key]: value }));
  useEffect(() => {
    let current = true;
    // If a font cannot load, captions still draw with the device's own bold font.
    loadCaptionFonts()
      .catch(() => undefined)
      .then(() => current && setFontsReady(true));
    return () => {
      current = false;
    };
  }, []);
  const image = state.image;
  useEffect(() => {
    if (!image) setSettings(DEFAULT_MEME);
  }, [image]);
  const draw = useCallback((local: LocalImage) => drawMeme(local.canvas, settings), [settings]);
  return (
    <ImageEditor
      state={state}
      draw={draw}
      ready={fontsReady}
      intro={`Add a picture, type a caption for the top and the bottom, and the free ${tool.name} draws it in classic meme lettering.`}
      downloadLabel="Download meme"
      restartLabel="Make another meme"
    >
      <SettingsPanel title="Captions">
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="meme-top">Top text</Label>
            <Textarea
              id="meme-top"
              rows={2}
              maxLength={200}
              value={settings.top}
              placeholder="Type the top caption here"
              onChange={(e) => set("top", e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="meme-bottom">Bottom text</Label>
            <Textarea
              id="meme-bottom"
              rows={2}
              maxLength={200}
              value={settings.bottom}
              placeholder="Type the bottom caption here"
              onChange={(e) => set("bottom", e.target.value)}
            />
          </div>
        </div>
        <p className="text-xs text-muted-foreground">
          Long captions wrap onto extra lines and shrink to fit. Press Enter to start a new line
          yourself. Leave a box empty if you only want one caption.
        </p>
      </SettingsPanel>
      <SettingsPanel title="Lettering">
        <div className="grid gap-5 sm:grid-cols-2">
          <Choice
            label="Style"
            value={settings.font}
            onChange={(v) => set("font", v as MemeFont)}
            options={[
              { value: "classic", label: "Classic meme capitals" },
              { value: "bold", label: "Bold, keeps small letters" },
            ]}
          />
          <div className="space-y-3">
            <p className="text-sm font-medium">Text size: {settings.size}</p>
            <Slider
              aria-label="Text size"
              value={[settings.size]}
              min={4}
              max={20}
              step={1}
              onValueChange={(v) => set("size", v[0] ?? DEFAULT_MEME.size)}
            />
          </div>
          <ColorControl label="Text color" value={settings.color} onChange={(v) => set("color", v)} />
          <label className="flex min-h-11 items-center justify-between gap-3 text-sm">
            Outline around the letters
            <Switch
              aria-label="Outline around the letters"
              checked={settings.outline}
              onCheckedChange={(v) => set("outline", v)}
            />
          </label>
        </div>
        <p className="text-xs text-muted-foreground">
          The outline is black for light text and white for dark text, so the caption stays readable
          on any picture.
        </p>
      </SettingsPanel>
    </ImageEditor>
  );
}
