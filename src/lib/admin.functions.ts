import { createServerFn } from "@tanstack/react-start";
import type { SupabaseClient } from "@supabase/supabase-js";

import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import type { Database } from "@/integrations/supabase/types";

interface Caller {
  userId: string;
  supabase: SupabaseClient<Database>;
}

async function requireAdmin(context: Caller) {
  const { data: isAdmin, error } = await context.supabase.rpc("has_role", {
    _user_id: context.userId,
    _role: "admin",
  });
  if (error || isAdmin !== true) throw new Error("Forbidden");
}

/** Premium orders for the owner. Sign-in and the admin role are both checked here, not only on the page. */
export const getPremiumOrders = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await requireAdmin(context);
    const { listPremiumOrders } = await import("./stripe.server");
    return { orders: await listPremiumOrders() };
  });

/** Customer accounts for the owner, with whether each one has a paid Premium order in Stripe. */
export const getAccounts = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await requireAdmin(context);
    const { data, error } = await context.supabase.rpc("admin_list_accounts");
    if (error) throw new Error("Could not load the accounts.");
    const { listPremiumOrders } = await import("./stripe.server");
    const owners = new Set((await listPremiumOrders()).map((order) => order.userId));
    return {
      accounts: (data ?? []).map((row) => ({
        id: row.id,
        email: row.email,
        createdAt: row.created_at,
        confirmed: row.confirmed,
        lastSignInAt: row.last_sign_in_at,
        premium: owners.has(row.id),
      })),
    };
  });
