import { BatchImageExport } from "@/components/premium/BatchImageExport";
import { ToolStatus } from "@/components/tools/workspace/ToolStatus";
import { useEffect, useState } from "react";
import type { Tool } from "@/types/tool";
import { DownloadButton, RestartButton, SettingsPanel, ToolWorkspace } from "../workspace";
import { PhotoCollection, usePhotoCollection } from "../workspace/PhotoCollection";
import { encodeCanvas, sizeLabel } from "../image-compressor/engine";
export function JpgToPng({ tool }: { tool: Tool }) {
  const collection = usePhotoCollection(12, true, 8192),
    { photos, opening } = collection;
  const [results, setResults] = useState<
      { id: number; name: string; href: string; size: number; width: number; height: number }[]
    >([]),
    [busy, setBusy] = useState(false),
    [error, setError] = useState("");
  useEffect(() => {
    let cancelled = false;
    const urls: string[] = [];
    setResults([]);
    setError("");
    setBusy(photos.length > 0);
    const timer = setTimeout(async () => {
      try {
        const next = [];
        for (const photo of photos) {
          const blob = await encodeCanvas(photo.image, "png", 1);
          if (cancelled) return;
          const href = URL.createObjectURL(blob);
          urls.push(href);
          next.push({
            id: photo.id,
            name: photo.name.replace(/\.[^.]+$/, "") + ".png",
            href,
            size: blob.size,
            width: photo.image.width,
            height: photo.image.height,
          });
        }
        if (!cancelled) setResults(next);
      } catch (e) {
        if (!cancelled)
          setError(e instanceof Error ? e.message : "Could not convert these images.");
      } finally {
        if (!cancelled) setBusy(false);
      }
    }, 150);
    return () => {
      cancelled = true;
      clearTimeout(timer);
      urls.forEach((url) => URL.revokeObjectURL(url));
    };
  }, [photos]);
  return (
    <ToolWorkspace>
      <p className="rounded-xl border bg-accent p-4 text-sm text-accent-foreground">
        Convert JPG and JPEG photos to PNG automatically, for free. PNG encoding is lossless, but
        does not restore detail lost in the original JPG. Images over 4 megapixels are reduced for
        phone performance; PNG files may be larger.
      </p>
      <PhotoCollection collection={collection} title={`Add JPG images to use ${tool.name}`} />
      <SettingsPanel title="PNG results">
        <ToolStatus success={!busy && results.length > 0 && !error}>
          {busy
            ? "Converting JPG images…"
            : results.length
              ? `${results.length} PNG ${results.length === 1 ? "image" : "images"} ready`
              : "Add JPG images to convert them automatically."}
        </ToolStatus>
        {error && (
          <p role="alert" className="text-sm text-destructive">
            {error}
          </p>
        )}
        <div className="grid gap-4 sm:grid-cols-2">
          {results.map((result, i) => (
            <section key={result.id} className="min-w-0 space-y-3 rounded-xl border p-4">
              <p className="truncate text-sm font-medium">{result.name}</p>
              <img
                src={result.href}
                alt={`PNG result ${i + 1}`}
                width={result.width}
                height={result.height}
                loading="lazy"
                className="h-auto max-h-72 w-full rounded-lg object-contain"
              />
              <p className="text-xs text-muted-foreground">
                {result.width} × {result.height} px · {sizeLabel(result.size)}
              </p>
              <DownloadButton
                label={`Download PNG ${i + 1}`}
                href={busy || opening ? undefined : result.href}
                fileName={result.name}
              />
            </section>
          ))}
        </div>
        <RestartButton
          disabled={opening}
          onRestart={() => {
            collection.reset();
            setResults([]);
            setError("");
          }}
        >
          Convert more JPG images
        </RestartButton>
      </SettingsPanel>
      <BatchImageExport
        accept="image/jpeg"
        fileName="png-images.zip"
        settingsKey="png"
        transform={async (item) => {
          if (item.format !== "jpeg") throw new Error("Choose JPG or JPEG images for this batch.");
          return { blob: await encodeCanvas(item.canvas, "png", 1), name: `${item.name}.png` };
        }}
      />
    </ToolWorkspace>
  );
}
