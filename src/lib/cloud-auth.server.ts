import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import { cloudConnection } from "./cloud-connection";

/** Verify the bearer with Cloud, then keep database requests scoped to that user. */
export async function authenticatedCloud(authorization: string | null) {
  if (!authorization?.startsWith("Bearer ")) throw new Error("Unauthorized");
  const token = authorization.slice(7);
  if (!token || token.split(".").length !== 3) throw new Error("Unauthorized");

  const { url, key } = cloudConnection(
    { url: process.env["SUPABASE_URL"], key: process.env["SUPABASE_PUBLISHABLE_KEY"] },
    {
      url: import.meta.env["VITE_SUPABASE_URL"],
      key: import.meta.env["VITE_SUPABASE_PUBLISHABLE_KEY"],
    },
  );
  const supabase = createClient<Database>(url, key, {
    global: { headers: { Authorization: `Bearer ${token}` } },
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });
  const { data, error } = await supabase.auth.getUser(token);
  if (error || !data.user) throw new Error("Unauthorized");
  return {
    supabase,
    userId: data.user.id,
    claims: { sub: data.user.id, email: data.user.email },
  };
}