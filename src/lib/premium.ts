import { useSyncExternalStore } from "react";

/** Browser-side view of the signed-in account and its Premium. Never import this from server code. */
export type PremiumStatus = "idle" | "checking" | "active";

export interface Account {
  id: string;
  email: string;
}

let status: PremiumStatus = "idle";
let account: Account | null = null;
const listeners = new Set<() => void>();

function emit() {
  listeners.forEach((listener) => listener());
}

function setStatus(next: PremiumStatus) {
  if (status === next) return;
  status = next;
  emit();
}

/** The signed-in account, or null. Signing out always switches Premium off here. */
export function setAccount(next: Account | null) {
  if (account?.id === next?.id && account?.email === next?.email) return;
  account = next;
  if (!next) status = "idle";
  emit();
}

/** Call with true only after the server confirmed a paid order for this account. */
export function setPremium(active: boolean) {
  setStatus(active ? "active" : "idle");
}

export function markChecking() {
  if (status !== "active") setStatus("checking");
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** "active" only after the server confirmed a paid Premium order for the signed-in account. */
export function usePremiumStatus(): PremiumStatus {
  return useSyncExternalStore(
    subscribe,
    () => status,
    () => "idle" as PremiumStatus,
  );
}

export function useAccount(): Account | null {
  return useSyncExternalStore(
    subscribe,
    () => account,
    () => null,
  );
}
