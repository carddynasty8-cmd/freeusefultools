/** Local, client-safe limits. Existing free allowances never shrink. */
export const FREE_IMAGE_LIMITS = { maxBytes: 20 * 1024 * 1024, maxPixels: 4_000_000 };
export const PREMIUM_IMAGE_LIMITS = { maxBytes: 40 * 1024 * 1024, maxPixels: 12_000_000 };
export const FREE_PDF_LIMITS = { maxBytes: 30 * 1024 * 1024, maxPages: 100, conversionPages: 20 };
export const PREMIUM_PDF_LIMITS = {
  maxBytes: 60 * 1024 * 1024,
  maxPages: 300,
  conversionPages: 60,
};
export const FREE_MERGE_LIMITS = {
  maxFiles: 20,
  maxBytes: 60 * 1024 * 1024,
  maxPages: 500,
  fileBytes: 30 * 1024 * 1024,
};
export const PREMIUM_MERGE_LIMITS = {
  maxFiles: 40,
  maxBytes: 120 * 1024 * 1024,
  maxPages: 1000,
  fileBytes: 60 * 1024 * 1024,
};
export const BATCH_MAX_FILES = 20;
export const BATCH_MAX_BYTES = 100 * 1024 * 1024;
export function imageLimits(active: boolean) {
  return active ? PREMIUM_IMAGE_LIMITS : FREE_IMAGE_LIMITS;
}
export function pdfLimits(active: boolean) {
  return active ? PREMIUM_PDF_LIMITS : FREE_PDF_LIMITS;
}
export function mergeLimits(active: boolean) {
  return active ? PREMIUM_MERGE_LIMITS : FREE_MERGE_LIMITS;
}
export function collectionLimit(free: number, active: boolean) {
  return active && free > 1 ? free * 2 : free;
}
export function validateBatch(files: { size: number }[], active: boolean) {
  if (!active) throw new Error("Activate Premium to export a batch. Single-file tools stay free.");
  if (!files.length || files.length > BATCH_MAX_FILES)
    throw new Error(`Choose 1–${BATCH_MAX_FILES} images for a batch.`);
  if (files.reduce((sum, file) => sum + file.size, 0) > BATCH_MAX_BYTES)
    throw new Error("Choose images smaller than 100 MB together.");
}
/** Numbering avoids duplicate names and prevents filenames becoming archive paths. */
export function batchName(index: number, name: string) {
  return `${index + 1}-${name.replace(/[^a-zA-Z0-9._-]/g, "_")}`;
}
