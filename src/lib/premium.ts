import { useSyncExternalStore } from "react";

/** Browser-side memory of an activated Premium code. Never import this from server code. */
const DEVICE_KEY = "toolbox:device-id";
const CODE_KEY = "toolbox:premium-code";

export type PremiumStatus = "idle" | "checking" | "active";

let status: PremiumStatus = "idle";
const listeners = new Set<() => void>();

function setStatus(next: PremiumStatus) {
  if (status === next) return;
  status = next;
  listeners.forEach((listener) => listener());
}

export function deviceId(): string {
  const existing = window.localStorage.getItem(DEVICE_KEY);
  if (existing) return existing;
  const created = crypto.randomUUID();
  window.localStorage.setItem(DEVICE_KEY, created);
  return created;
}

export function savedCode(): string | null {
  return window.localStorage.getItem(CODE_KEY);
}

export function rememberActivation(code: string) {
  window.localStorage.setItem(CODE_KEY, code);
  setStatus("active");
}

export function forgetActivation() {
  window.localStorage.removeItem(CODE_KEY);
  setStatus("idle");
}

/** A network failure is not proof of a paid code. Keep the saved code for a retry. */
export function markIdle() {
  setStatus("idle");
}

export function markChecking() {
  setStatus("checking");
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** "active" only after the server confirmed the saved code for this device. */
export function usePremiumStatus(): PremiumStatus {
  return useSyncExternalStore(
    subscribe,
    () => status,
    () => "idle" as PremiumStatus,
  );
}
