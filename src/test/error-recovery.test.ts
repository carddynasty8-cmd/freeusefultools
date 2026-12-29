import { describe, expect, it } from "vitest";

import { shouldAutoReload } from "@/lib/error-recovery";

function memoryStorage() {
  const data = new Map<string, string>();
  return {
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => void data.set(key, value),
  };
}

describe("shouldAutoReload", () => {
  it("reloads once, then shows the error screen for a repeat failure", () => {
    const storage = memoryStorage();
    expect(shouldAutoReload(storage, 1_000_000)).toBe(true);
    expect(shouldAutoReload(storage, 1_005_000)).toBe(false);
  });

  it("allows another reload after the window has passed", () => {
    const storage = memoryStorage();
    expect(shouldAutoReload(storage, 1_000_000)).toBe(true);
    expect(shouldAutoReload(storage, 1_031_000)).toBe(true);
  });

  it("never reloads when storage is blocked", () => {
    const blocked = {
      getItem: () => {
        throw new Error("blocked");
      },
      setItem: () => {},
    };
    expect(shouldAutoReload(blocked, 1_000_000)).toBe(false);
  });
});
