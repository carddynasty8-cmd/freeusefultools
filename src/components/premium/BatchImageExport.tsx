import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { usePremiumStatus } from "@/lib/premium";
import { batchName, BATCH_MAX_FILES, imageLimits, validateBatch } from "@/lib/premium-features";
import { openLocalImage, type LocalImage } from "@/components/tools/workspace/image-file";
import { DownloadButton, RestartButton, UploadArea } from "@/components/tools/workspace";
import { PremiumExtras } from "./PremiumExtras";
export type BatchTransform = (image: LocalImage) => Promise<{ blob: Blob; name: string }>;
/** Sequential local processing bounds canvas memory; a failed batch never downloads a partial ZIP. */
export function BatchImageExport({
  transform,
  settingsKey,
  fileName = "images.zip",
  accept = "image/*",
  transformFile,
  hint = "Up to 20 images · 100 MB together",
  details,
}: {
  transform?: BatchTransform;
  transformFile?: (file: File) => Promise<{ blob: Blob; name: string }>;
  hint?: string;
  details?: string;
  settingsKey: string;
  fileName?: string;
  accept?: string;
}) {
  const status = usePremiumStatus(),
    active = status === "active";
  const [files, setFiles] = useState<File[]>([]),
    [busy, setBusy] = useState(false),
    [progress, setProgress] = useState(""),
    [error, setError] = useState(""),
    [href, setHref] = useState("");
  const token = useRef(0),
    url = useRef("");
  function clear() {
    token.current++;
    if (url.current) URL.revokeObjectURL(url.current);
    url.current = "";
    setHref("");
    setBusy(false);
    setProgress("");
    setError("");
  }
  useEffect(() => {
    clear();
    return () => {
      token.current++;
      if (url.current) URL.revokeObjectURL(url.current);
    };
  }, [settingsKey, active]);
  async function run() {
    clear();
    const current = token.current;
    try {
      validateBatch(files, active);
      setBusy(true);
      const entries: Record<string, Uint8Array> = {};
      let total = 0;
      for (const [i, file] of files.entries()) {
        setProgress(`Processing image ${i + 1} of ${files.length}…`);
        const image = transformFile ? null : await openLocalImage(file, imageLimits(active));
        try {
          if (current !== token.current) return;
          const result = transformFile
            ? await transformFile(file)
            : image && transform
              ? await transform(image)
              : null;
          if (!result) throw new Error("Batch export is not configured.");
          if (current !== token.current) return;
          total += result.blob.size;
          if (total > 100 * 1024 * 1024)
            throw new Error("The batch output exceeds 100 MB. Use fewer images.");
          entries[batchName(i, result.name)] = new Uint8Array(await result.blob.arrayBuffer());
        } finally {
          if (image) {
            image.canvas.width = 1;
            image.canvas.height = 1;
          }
        }
      }
      const { zipSync } = await import("fflate");
      if (current !== token.current) return;
      const blob = new Blob([new Uint8Array(zipSync(entries, { level: 0 }))], {
        type: "application/zip",
      });
      url.current = URL.createObjectURL(blob);
      setHref(url.current);
      setProgress(`${files.length} images ready in one ZIP.`);
    } catch (e) {
      if (current === token.current)
        setError(e instanceof Error ? e.message : "Could not export the batch.");
    } finally {
      if (current === token.current) setBusy(false);
    }
  }
  return (
    <section className="space-y-3 rounded-2xl border bg-card p-4" aria-label="Premium batch export">
      <h2 className="text-base font-semibold">Batch export · Premium</h2>
      <PremiumExtras>
        {details ??
          `Process up to ${BATCH_MAX_FILES} images using the settings above, then download one ZIP. Up to 40 MB per image and 100 MB together; processed one at a time on your device.`}
      </PremiumExtras>
      {active && (
        <>
          <UploadArea
            multiple
            accept={accept}
            title="Add images for batch export"
            hint={hint}
            disabled={busy}
            onFiles={(picked) => {
              clear();
              try {
                validateBatch(picked, active);
                setFiles(picked);
              } catch (e) {
                setFiles([]);
                setError(e instanceof Error ? e.message : "Choose fewer images.");
              }
            }}
          />
          {!!files.length && (
            <p className="break-words text-sm text-muted-foreground">
              {files.length} selected: {files.map((f) => f.name).join(", ")}
            </p>
          )}
          <p className="text-xs text-muted-foreground">
            Choose a single image above to set the tool options first. Changing settings clears the
            previous ZIP.
          </p>
          <Button disabled={busy || !files.length} onClick={() => void run()}>
            {busy ? "Processing batch…" : "Export batch"}
          </Button>
          {progress && (
            <p role="status" className="text-sm">
              {progress}
            </p>
          )}
          <DownloadButton
            href={busy ? undefined : href || undefined}
            fileName={fileName}
            label="Download batch ZIP"
          />
          <RestartButton
            disabled={busy}
            onRestart={() => {
              clear();
              setFiles([]);
            }}
          >
            Clear batch
          </RestartButton>
        </>
      )}
      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
    </section>
  );
}
