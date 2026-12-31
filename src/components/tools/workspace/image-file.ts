import { fitWithinLimit, MAX_BYTES, sniffFormat } from "../background-remover/engine";

/** Read locally; retain alternate reading paths for phone file providers. */
export async function readImageBytes(file: File): Promise<ArrayBuffer> {
  const reader = () =>
    new Promise<ArrayBuffer>((resolve, reject) => {
      const input = new FileReader();
      input.onload = () => resolve(input.result as ArrayBuffer);
      input.onerror = () => reject(input.error ?? new Error("Could not read photo"));
      input.readAsArrayBuffer(file);
    });
  const fetchBlob = async () => {
    const url = URL.createObjectURL(file);
    try {
      return await (await fetch(url)).arrayBuffer();
    } finally {
      URL.revokeObjectURL(url);
    }
  };
  let firstError: unknown;
  for (const delay of [0, 300, 700]) {
    if (delay) await new Promise((resolve) => setTimeout(resolve, delay));
    for (const read of [() => file.arrayBuffer(), reader, fetchBlob]) {
      try {
        const bytes = await read();
        if (bytes.byteLength) return bytes;
        firstError ??= new Error("Empty file");
      } catch (error) {
        firstError ??= error;
      }
    }
  }
  throw firstError;
}

export interface LocalImage {
  canvas: HTMLCanvasElement;
  original: Blob;
  originalWidth: number;
  originalHeight: number;
  format: "jpeg" | "png" | "webp";
  name: string;
}

export async function openLocalImage(
  file: File,
  limits = { maxBytes: MAX_BYTES, maxPixels: 4_000_000 },
): Promise<LocalImage> {
  if (file.size > limits.maxBytes)
    throw new Error(`Choose an image smaller than ${limits.maxBytes / 1024 / 1024} MB.`);
  let bytes: ArrayBuffer;
  try {
    bytes = await readImageBytes(file);
  } catch {
    throw new Error(
      "Your phone did not hand over this photo. Pick it again, or try Pick from Files instead.",
    );
  }
  const format = sniffFormat(new Uint8Array(bytes.slice(0, 16)));
  if (format === "heic")
    throw new Error("This is an HEIC photo. Save or share it as a JPG, then try again.");
  if (format === "unknown") throw new Error("Choose a JPG, PNG, or WebP image.");
  const original = new Blob([bytes], { type: `image/${format}` });
  let picture: ImageBitmap | HTMLImageElement;
  let source: string | undefined;
  try {
    try {
      picture = await createImageBitmap(original, { imageOrientation: "from-image" });
    } catch {
      source = URL.createObjectURL(original);
      const image = new Image();
      await new Promise<void>((resolve, reject) => {
        image.onload = () => resolve();
        image.onerror = () =>
          reject(new Error("This image could not be opened. Try another JPG, PNG, or WebP."));
        image.src = source!;
      });
      picture = image;
    }
    const width = "naturalWidth" in picture ? picture.naturalWidth : picture.width;
    const height = "naturalHeight" in picture ? picture.naturalHeight : picture.height;
    if (!width || !height) throw new Error("This image is empty.");
    const fitted = fitWithinLimit(width, height, limits.maxPixels);
    const canvas = document.createElement("canvas");
    canvas.width = fitted.width;
    canvas.height = fitted.height;
    const context = canvas.getContext("2d");
    if (!context) throw new Error("Your browser could not prepare the image.");
    try {
      context.imageSmoothingQuality = "high";
      context.drawImage(picture, 0, 0, canvas.width, canvas.height);
    } finally {
      if ("close" in picture) picture.close();
    }
    return {
      canvas,
      original,
      originalWidth: width,
      originalHeight: height,
      format,
      name: file.name.replace(/\.[^.]+$/, "") || "image",
    };
  } finally {
    if (source) URL.revokeObjectURL(source);
  }
}
