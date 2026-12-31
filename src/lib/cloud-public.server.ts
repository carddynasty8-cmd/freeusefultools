import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import { cloudConnection } from "./cloud-connection";

/** Public RPC access only; Stripe verification remains the payment authority. */
export function publicCloud() {
  const { url, key } = cloudConnection(
    { url: process.env["SUPABASE_URL"], key: process.env["SUPABASE_PUBLISHABLE_KEY"] },
    { url: import.meta.env["VITE_SUPABASE_URL"], key: import.meta.env["VITE_SUPABASE_PUBLISHABLE_KEY"] },
  );
  return createClient<Database>(url, key, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    global: {
      fetch: (input, init) => {
        const headers = new Headers(input instanceof Request ? input.headers : undefined);
        new Headers(init?.headers).forEach((value, name) => headers.set(name, value));
        if (key.startsWith("sb_publishable_") && headers.get("authorization") === `Bearer ${key}`) {
          headers.delete("authorization");
        }
        headers.set("apikey", key);
        return fetch(input, { ...init, headers });
      },
    },
  });
}