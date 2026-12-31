import { useServerFn } from "@tanstack/react-start";
import { useEffect } from "react";

import {
  deviceId,
  forgetActivation,
  markChecking,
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
      // A dropped connection is not a refusal: keep Premium on for this visit.
      .catch(() => rememberActivation(saved));
  }, [redeem]);
  return null;
}
