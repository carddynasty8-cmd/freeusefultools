import { ToolStatus } from "@/components/tools/workspace/ToolStatus";
import { useEffect, useState } from "react";
import type { Tool } from "@/types/tool";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Slider } from "@/components/ui/slider";
import { DownloadButton, RestartButton, SettingsPanel, ToolWorkspace } from "../workspace";
import { PhotoCollection, usePhotoCollection } from "../workspace/PhotoCollection";
import { encodeCanvas } from "../image-compressor/engine";
import { ICON_HTML, ICON_SIZES, icoBytes, iconCanvas } from "./engine";
export function FaviconGenerator({ tool }: { tool: Tool }) {
  const collection = usePhotoCollection(1),
    source = collection.photos[0];
  const [padding, setPadding] = useState(10),
    [background, setBackground] = useState("#FFFFFF"),
    [transparent, setTransparent] = useState(true),
    [result, setResult] = useState<{
      ico: string;
      zip: string;
      icons: { size: number; href: string }[];
    }>(),
    [busy, setBusy] = useState(false),
    [error, setError] = useState(""),
    [copied, setCopied] = useState(false);
  useEffect(() => {
    let cancelled = false;
    const urls: string[] = [];
    setResult(undefined);
    setError("");
    setBusy(!!source);
    const timer = setTimeout(async () => {
      if (!source) return;
      try {
        const icons = [],
          icoEntries = [],
          entries: Record<string, Uint8Array> = {};
        for (const size of ICON_SIZES) {
          const canvas = iconCanvas(source.image, size, padding, background, transparent),
            blob = await encodeCanvas(canvas, "png", 1),
            bytes = new Uint8Array(await blob.arrayBuffer());
          if (cancelled) return;
          const href = URL.createObjectURL(blob);
          urls.push(href);
          icons.push({ size, href });
          entries[`favicon-${size}.png`] = bytes;
          if (size <= 48) icoEntries.push({ size, bytes });
        }
        const ico = icoBytes(icoEntries);
        entries["favicon.ico"] = ico;
        entries["favicon-tags.html"] = new TextEncoder().encode(ICON_HTML);
        entries["site.webmanifest"] = new TextEncoder().encode(
          JSON.stringify(
            {
              name: "My Website",
              short_name: "Website",
              icons: [192, 512].map((size) => ({
                src: `/favicon-${size}.png`,
                sizes: `${size}x${size}`,
                type: "image/png",
              })),
            },
            null,
            2,
          ),
        );
        const { zipSync } = await import("fflate");
        if (cancelled) return;
        const icoUrl = URL.createObjectURL(
            new Blob([new Uint8Array(ico)], { type: "image/x-icon" }),
          ),
          zipUrl = URL.createObjectURL(
            new Blob([new Uint8Array(zipSync(entries))], { type: "application/zip" }),
          );
        urls.push(icoUrl, zipUrl);
        setResult({ ico: icoUrl, zip: zipUrl, icons });
      } catch (e) {
        if (!cancelled) setError(e instanceof Error ? e.message : "Could not create these icons.");
      } finally {
        if (!cancelled) setBusy(false);
      }
    }, 200);
    return () => {
      cancelled = true;
      clearTimeout(timer);
      urls.forEach((url) => URL.revokeObjectURL(url));
    };
  }, [source, padding, background, transparent]);
  function reset() {
    collection.reset();
    setPadding(10);
    setBackground("#FFFFFF");
    setTransparent(true);
    setCopied(false);
    setResult(undefined);
    setError("");
  }
  return (
    <ToolWorkspace>
      <p className="rounded-xl border bg-accent p-4 text-sm text-accent-foreground">
        Create free website icons from your image. Download ICO, PNG sizes and a ZIP with
        installation tags—all on your device.
      </p>
      <PhotoCollection collection={collection} title={`Add an image to use ${tool.name}`} />
      <SettingsPanel title="Icon settings">
        <p className="text-sm font-medium">Padding: {padding}%</p>
        <Slider
          aria-label="Icon padding"
          value={[padding]}
          min={0}
          max={25}
          onValueChange={(v) => setPadding(v[0] ?? 10)}
        />
        <div className="flex flex-wrap items-center gap-5">
          <div className="flex items-center gap-2">
            <Switch id="icon-transparent" checked={transparent} onCheckedChange={setTransparent} />
            <Label htmlFor="icon-transparent">Transparent background</Label>
          </div>
          <div className="space-y-2">
            <Label htmlFor="icon-background">Background color</Label>
            <Input
              id="icon-background"
              type="color"
              disabled={transparent}
              value={background}
              className="h-10 w-20"
              onChange={(e) => setBackground(e.target.value)}
            />
          </div>
        </div>
        <p className="text-xs text-muted-foreground">
          Images keep their proportions. Transparent background does not remove a background already
          in your source image.
        </p>
      </SettingsPanel>
      <SettingsPanel title="Favicon previews">
        <ToolStatus success={!busy && !!result && !error}>
          {busy
            ? "Preparing favicons…"
            : result
              ? "Favicons ready"
              : "Add an image to see your favicons."}
        </ToolStatus>
        {error && (
          <p role="alert" className="text-sm text-destructive">
            {error}
          </p>
        )}
        {result && (
          <>
            <div className="flex items-center gap-2 rounded-t-xl border bg-muted p-3 text-sm">
              <img
                src={result.icons[0]!.href}
                alt="Browser tab icon preview"
                width={16}
                height={16}
              />
              Your website · tab preview
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {result.icons.map((icon) => (
                <div key={icon.size} className="space-y-3 rounded-xl border p-4">
                  <img
                    src={icon.href}
                    alt={`${icon.size} px favicon preview`}
                    width={icon.size}
                    height={icon.size}
                    loading="lazy"
                    className="mx-auto size-16 object-contain"
                  />
                  <p className="text-center text-xs">
                    {icon.size} × {icon.size} px
                  </p>
                  <DownloadButton
                    label={`Download ${icon.size} px PNG`}
                    href={busy ? undefined : icon.href}
                    fileName={`favicon-${icon.size}.png`}
                  />
                </div>
              ))}
            </div>
          </>
        )}
        <div className="flex flex-wrap gap-2">
          <DownloadButton
            label="Download favicon ICO"
            href={busy ? undefined : result?.ico}
            fileName="favicon.ico"
          />
          <DownloadButton
            label="Download favicon ZIP"
            href={busy ? undefined : result?.zip}
            fileName="favicons.zip"
          />
        </div>
        <RestartButton onRestart={reset} disabled={collection.opening}>
          Create another favicon
        </RestartButton>
        <pre className="overflow-x-auto rounded-xl bg-muted p-4 text-xs">{ICON_HTML}</pre>
        <Button
          variant="outline"
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(ICON_HTML);
              setCopied(true);
            } catch {
              setError("Copy was blocked. Select the HTML tags above and copy them manually.");
            }
          }}
        >
          {copied ? "HTML tags copied" : "Copy HTML tags"}
        </Button>
        <p className="text-xs text-muted-foreground">
          Put the exported files at your website root and add these tags in its head. The ZIP
          includes a sample manifest named My Website; replace that name with your own before use.
          This tool does not change The Toolbox’s icon.
        </p>
      </SettingsPanel>
    </ToolWorkspace>
  );
}
