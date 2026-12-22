export const SIZE_UNITS = [
  { id: "B", label: "Bytes (B)", bytes: 1 },
  { id: "KB", label: "Kilobytes (KB)", bytes: 1e3 },
  { id: "MB", label: "Megabytes (MB)", bytes: 1e6 },
  { id: "GB", label: "Gigabytes (GB)", bytes: 1e9 },
  { id: "TB", label: "Terabytes (TB)", bytes: 1e12 },
  { id: "KiB", label: "Kibibytes (KiB)", bytes: 1024 },
  { id: "MiB", label: "Mebibytes (MiB)", bytes: 1024 ** 2 },
  { id: "GiB", label: "Gibibytes (GiB)", bytes: 1024 ** 3 },
  { id: "TiB", label: "Tebibytes (TiB)", bytes: 1024 ** 4 },
] as const;
export type SizeUnit = (typeof SIZE_UNITS)[number]["id"];
export const SPEED_UNITS = [
  { id: "Kbps", bits: 1e3 },
  { id: "Mbps", bits: 1e6 },
  { id: "Gbps", bits: 1e9 },
  { id: "MB/s", bits: 8e6 },
] as const;
export type SpeedUnit = (typeof SPEED_UNITS)[number]["id"];
function nonnegative(value: number, label: string) {
  if (!Number.isFinite(value) || value < 0)
    throw new Error(`${label} must be a finite number of zero or more.`);
}
function finiteResult(value: number) {
  if (!Number.isFinite(value)) throw new Error("The result is too large. Use smaller values.");
  return value;
}
export function sizeInBytes(value: number, unit: SizeUnit) {
  nonnegative(value, "File size");
  return finiteResult(value * SIZE_UNITS.find((u) => u.id === unit)!.bytes);
}
export function convertSize(value: number, from: SizeUnit, to: SizeUnit) {
  return sizeInBytes(value, from) / SIZE_UNITS.find((u) => u.id === to)!.bytes;
}
export function rawImageBytes(width: number, height: number, bitsPerPixel: number) {
  for (const [label, value] of [
    ["Width", width],
    ["Height", height],
    ["Bits per pixel", bitsPerPixel],
  ] as const) {
    if (!Number.isSafeInteger(value) || value <= 0)
      throw new Error(`${label} must be a positive whole number.`);
  }
  return finiteResult(Math.ceil((width * height * bitsPerPixel) / 8));
}
export function transferSeconds(bytes: number, speed: number, unit: SpeedUnit) {
  nonnegative(bytes, "File size");
  if (!Number.isFinite(speed) || speed <= 0)
    throw new Error("Transfer speed must be greater than zero.");
  return finiteResult(((bytes / speed) * 8) / SPEED_UNITS.find((u) => u.id === unit)!.bits);
}
export function formatNumber(value: number) {
  return new Intl.NumberFormat("en-US", { maximumSignificantDigits: 10 }).format(value);
}
export function formatDuration(seconds: number) {
  if (seconds === 0) return "0 seconds";
  if (seconds < 60) return `${formatNumber(seconds)} ${seconds === 1 ? "second" : "seconds"}`;
  const total = Math.ceil(seconds);
  const days = Math.floor(total / 86400),
    hours = Math.floor((total % 86400) / 3600),
    minutes = Math.floor((total % 3600) / 60),
    rest = total % 60;
  return [
    [days, "day"],
    [hours, "hour"],
    [minutes, "minute"],
    [rest, "second"],
  ]
    .filter(([n]) => Number(n) > 0)
    .map(([n, label]) => `${n} ${label}${n === 1 ? "" : "s"}`)
    .join(" ");
}
