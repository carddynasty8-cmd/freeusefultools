import { useServerFn } from "@tanstack/react-start";
import { useEffect } from "react";

import { supabase } from "@/integrations/supabase/client";
import { markChecking, setAccount, setPremium } from "@/lib/premium";
import { getMyPremium } from "@/lib/premium.functions";

/**
 * Follows the signed-in account and checks its Premium once per sign-in. Renders nothing.
 * Signed-out visitors have no saved session, so this makes no request for them.
 */
export function PremiumSession() {
  const check = useServerFn(getMyPremium);
  useEffect(() => {
    let current: string | null = null;
    const { data } = supabase.auth.onAuthStateChange((event, session) => {
      if (event !== "INITIAL_SESSION" && event !== "SIGNED_IN" && event !== "SIGNED_OUT") return;
      const user = session?.user;
      if (!user) {
        current = null;
        setAccount(null);
        return;
      }
      if (current === user.id) return;
      const id = user.id;
      current = id;
      setAccount({ id, email: user.email ?? "" });
      markChecking();
      // Run after this callback returns: the server call reads the session itself.
      setTimeout(() => {
        check({ data: {} })
          .then((result) => {
            if (current === id) setPremium(result.active);
          })
          // A failed check never grants extras.
          .catch(() => {
            if (current === id) setPremium(false);
          });
      }, 0);
    });
    return () => data.subscription.unsubscribe();
  }, [check]);
  return null;
}
