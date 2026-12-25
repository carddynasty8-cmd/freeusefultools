import { secureIndex } from "../password-generator/engine";

export const MAX_RANDOM_COUNT = 1000;
export interface RandomOptions {
  min: number;
  max: number;
  count: number;
  /** No number appears twice. */
  unique?: boolean;
  sort?: "none" | "asc" | "desc";
}
/** Whole numbers from min to max, both included. `pick(n)` returns 0 to n-1. */
export function randomNumbers(o: RandomOptions, pick: (max: number) => number = secureIndex): number[] {
  const { min, max, count, unique = false, sort = "none" } = o;
  const limit = 1_000_000_000;
  if (!Number.isInteger(min) || !Number.isInteger(max) || Math.abs(min) > limit || Math.abs(max) > limit)
    throw new Error("Enter whole numbers between -1,000,000,000 and 1,000,000,000.");
  if (max < min) throw new Error("The highest number must not be lower than the lowest number.");
  if (!Number.isInteger(count) || count < 1 || count > MAX_RANDOM_COUNT)
    throw new Error(`Choose how many numbers to make, from 1 to ${MAX_RANDOM_COUNT}.`);
  const range = max - min + 1;
  if (unique && count > range)
    throw new Error(
      `There are only ${range.toLocaleString("en-US")} different numbers in this range. Ask for fewer, or allow repeats.`,
    );
  const out: number[] = [];
  if (unique) {
    const seen = new Set<number>();
    if (count * 2 > range) {
      // Most of the range is wanted: shuffle it and take the first ones.
      const all = Array.from({ length: range }, (_, i) => min + i);
      for (let i = 0; i < count; i++) {
        const j = i + pick(range - i);
        const a = all[i] ?? 0,
          b = all[j] ?? 0;
        all[i] = b;
        all[j] = a;
        out.push(b);
      }
    } else {
      while (out.length < count) {
        const value = min + pick(range);
        if (seen.has(value)) continue;
        seen.add(value);
        out.push(value);
      }
    }
  } else for (let i = 0; i < count; i++) out.push(min + pick(range));
  if (sort === "asc") out.sort((a, b) => a - b);
  if (sort === "desc") out.sort((a, b) => b - a);
  return out;
}
