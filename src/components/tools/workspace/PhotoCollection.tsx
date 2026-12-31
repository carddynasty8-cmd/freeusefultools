import { PremiumExtras } from "@/components/premium/PremiumExtras";
import { usePremiumStatus } from "@/lib/premium";
import { collectionLimit } from "@/lib/premium-features";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { UploadArea } from "./UploadArea";
import { SettingsPanel } from "./SettingsPanel";
import { openLocalImage } from "./image-file";
export interface Photo {
  id: number;
  name: string;
  image: HTMLCanvasElement;
  preview: string;
  x: number;
  y: number;
}
export function movePhoto<T>(items: T[], index: number, direction: number): T[] {
  const target = index + direction;
  if (index < 0 || index >= items.length || target < 0 || target >= items.length) return items;
  const next = [...items],
    source = next[index]!,
    other = next[target]!;
  next[index] = other;
  next[target] = source;
  return next;
}
export function usePhotoCollection(freeMax = 12, jpegOnly = false, maxEdge = 1600) {
  const active = usePremiumStatus() === "active",
    max = collectionLimit(freeMax, active && jpegOnly);
  const [photos, setPhotos] = useState<Photo[]>([]),
    [opening, setOpening] = useState(false),
    [error, setError] = useState("");
  const token = useRef(0),
    id = useRef(0);
  useEffect(
    () => () => {
      token.current++;
    },
    [],
  );
  function reset() {
    token.current++;
    setPhotos([]);
    setOpening(false);
    setError("");
  }
  async function upload(files: File[]) {
    if (!files.length) return;
    const current = ++token.current;
    setOpening(true);
    setError("");
    const room = max - photos.length,
      added: Photo[] = [],
      errors: string[] = [];
    if (files.length > room)
      errors.push(`You can add up to ${max} images. Extra files were not added.`);
    for (const file of files.slice(0, room)) {
      try {
        const opened = await openLocalImage(file);
        if (current !== token.current) return;
        if (jpegOnly && opened.format !== "jpeg")
          throw new Error("Choose a JPG or JPEG image for this tool.");
        const scale = Math.min(1, maxEdge / Math.max(opened.canvas.width, opened.canvas.height));
        const image = document.createElement("canvas");
        image.width = Math.max(1, Math.round(opened.canvas.width * scale));
        image.height = Math.max(1, Math.round(opened.canvas.height * scale));
        const ctx = image.getContext("2d");
        if (!ctx) throw new Error("Your browser could not prepare the image.");
        ctx.drawImage(opened.canvas, 0, 0, image.width, image.height);
        const thumb = document.createElement("canvas"),
          ratio = Math.min(1, 160 / Math.max(image.width, image.height));
        thumb.width = Math.max(1, Math.round(image.width * ratio));
        thumb.height = Math.max(1, Math.round(image.height * ratio));
        thumb.getContext("2d")?.drawImage(image, 0, 0, thumb.width, thumb.height);
        added.push({
          id: ++id.current,
          name: file.name,
          image,
          preview: thumb.toDataURL("image/png"),
          x: 50,
          y: 50,
        });
      } catch (e) {
        errors.push(
          `${file.name}: ${e instanceof Error ? e.message : "Could not open this image."}`,
        );
      }
    }
    if (current === token.current) {
      setPhotos((p) => [...p, ...added]);
      setError(errors.join(" "));
      setOpening(false);
    }
  }
  return { photos, setPhotos, opening, error, reset, upload, max, freeMax, jpegOnly };
}
export function PhotoCollection({
  collection,
  title,
}: {
  collection: ReturnType<typeof usePhotoCollection>;
  title: string;
}) {
  const files = useRef<HTMLInputElement>(null),
    { photos, setPhotos, opening, error, upload, max, freeMax, jpegOnly } = collection;
  return (
    <>
      {freeMax > 1 && jpegOnly && (
        <PremiumExtras>
          Work with up to {freeMax * 2} images per collection. Your existing {freeMax}-image free
          allowance stays the same; image size and output limits are unchanged.
        </PremiumExtras>
      )}
      <UploadArea
        multiple
        accept={jpegOnly ? "image/jpeg" : "image/*"}
        title={opening ? "Opening images…" : title}
        hint={`${jpegOnly ? "JPG / JPEG" : "JPG, PNG or WebP"} · Up to ${max} images, 20 MB each`}
        disabled={opening || photos.length >= max}
        onFiles={(picked) => void upload(picked)}
      />
      <input
        ref={files}
        type="file"
        multiple
        aria-label="Pick images from Files"
        className="sr-only"
        tabIndex={-1}
        onChange={(e) => void upload(Array.from(e.target.files ?? []))}
      />
      {error && (
        <div
          role="alert"
          className="space-y-2 rounded-xl border border-destructive p-4 text-sm text-destructive"
        >
          <p>{error}</p>
          <Button
            variant="outline"
            disabled={opening}
            onClick={() => {
              if (files.current) files.current.value = "";
              files.current?.click();
            }}
          >
            Pick from Files instead
          </Button>
        </div>
      )}
      {!!photos.length && (
        <SettingsPanel title="Your images">
          <div className="grid gap-3 sm:grid-cols-2">
            {photos.map((photo, index) => (
              <div
                key={photo.id}
                className="grid grid-cols-[4rem_minmax(0,1fr)] gap-3 rounded-xl border p-3"
              >
                <img
                  src={photo.preview}
                  alt={`Photo ${index + 1}`}
                  width={64}
                  height={64}
                  loading="lazy"
                  className="size-16 rounded-md bg-muted object-contain"
                />
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium" title={photo.name}>
                    {index + 1}. {photo.name}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {photo.image.width} × {photo.image.height} px
                  </p>
                  <div className="mt-2 flex flex-wrap gap-1">
                    <Button
                      size="sm"
                      variant="outline"
                      aria-label={`Move photo ${index + 1} earlier`}
                      disabled={opening || index === 0}
                      onClick={() => setPhotos((p) => movePhoto(p, index, -1))}
                    >
                      Earlier
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      aria-label={`Move photo ${index + 1} later`}
                      disabled={opening || index === photos.length - 1}
                      onClick={() => setPhotos((p) => movePhoto(p, index, 1))}
                    >
                      Later
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      aria-label={`Remove photo ${index + 1}`}
                      disabled={opening}
                      onClick={() => setPhotos((p) => p.filter((item) => item.id !== photo.id))}
                    >
                      Remove
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
          <p className="text-xs text-muted-foreground">
            Images appear in this order. Use Earlier and Later to rearrange them.
          </p>
        </SettingsPanel>
      )}
    </>
  );
}
