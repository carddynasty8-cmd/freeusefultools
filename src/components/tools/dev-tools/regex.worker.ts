import { runRegex } from "./engine";

/** Runs a pattern away from the page, so a slow pattern can be stopped without freezing it. */
self.onmessage = (event: MessageEvent<{ id: number; pattern: string; flags: string; text: string; replacement?: string }>) => {
  const { id, pattern, flags, text, replacement } = event.data;
  try {
    self.postMessage({ id, result: runRegex(pattern, flags, text, replacement) });
  } catch (e) {
    self.postMessage({ id, error: e instanceof Error ? e.message : "This pattern could not be run." });
  }
};
