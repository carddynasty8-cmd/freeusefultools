export type OutputFormat = "jpeg" | "webp" | "png";
export const extension = (format: OutputFormat) => (format === "jpeg" ? "jpg" : format);
export function sizeLabel(bytes: number): string {
  return bytes < 1024
    ? `${bytes} B`
    : bytes < 1_048_576
      ? `${(bytes / 1024).toFixed(1)} KB`
      : `${(bytes / 1_048_576).toFixed(2)} MB`;
}
export function savingsPercent(original: number, result: number): number {
  return original > 0 ? Math.max(0, Math.round((1 - result / original) * 100)) : 0;
}
/** Keep the original if re-encoding the same format and dimensions would enlarge it. */
export function smallerFile(original: Blob, encoded: Blob, canKeepOriginal: boolean): Blob {
  return canKeepOriginal && original.size <= encoded.size ? original : encoded;
}
/** Find the highest quality tested within a target; never claim an unreachable target was met. */
export async function encodeForTarget(
  encode: (quality: number) => Promise<Blob>,
  targetBytes: number,
): Promise<Blob> {
  let best = await encode(0.05);
  if (best.size > targetBytes) return best;
  const highest = await encode(1);
  if (highest.size <= targetBytes) return highest;
  let low = 0.05,
    high = 1;
  for (let i = 0; i < 7; i++) {
    const quality = (low + high) / 2;
    const candidate = await encode(quality);
    if (candidate.size <= targetBytes) {
      best = candidate;
      low = quality;
    } else high = quality;
  }
  return best;
}
export function encodeCanvas(
  canvas: HTMLCanvasElement,
  format: OutputFormat,
  quality: number,
): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (!blob) reject(new Error("Your browser could not compress this image."));
        else if (blob.type !== `image/${format}`)
          reject(
            new Error(
              "Your browser does not support this output format. Choose JPG or PNG instead.",
            ),
          );
        else resolve(blob);
      },
      `image/${format}`,
      Math.max(0.05, Math.min(1, quality)),
    );
  });
}
