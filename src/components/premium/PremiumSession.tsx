import { useServerFn } from "@tanstack/react-start";
import { useEffect } from "react";

import {
  deviceId,
  forgetActivation,
  markChecking,
  markIdle,
  rememberActivation,
  savedCode,
} from "@/lib/premium";
import { redeemPremiumCode } from "@/lib/premium.functions";

/** Re-checks a saved Premium code once per visit. Renders nothing. */
export function PremiumSession() {
  const redeem = useServerFn(redeemPremiumCode);
  useEffect(() => {
    let code: string | null = null;
    try {
      code = savedCode();
    } catch {
      return;
    }
    if (!code) return;
    const saved = code;
    markChecking();
    redeem({ data: { code: saved, deviceId: deviceId() } })
      .then((result) => (result.ok ? rememberActivation(saved) : forgetActivation()))
      // Keep the saved code for a retry, but never grant extras without a successful check.
      .catch(() => markIdle());
  }, [redeem]);
  return null;
}
