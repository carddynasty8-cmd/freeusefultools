import { createServerFn } from "@tanstack/react-start";

import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

/** Premium orders for the owner. Signed-in and admin role are both checked here, not only on the page. */
export const getPremiumOrders = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data: isAdmin, error: roleError } = await context.supabase.rpc("has_role", {
      _user_id: context.userId,
      _role: "admin",
    });
    if (roleError || isAdmin !== true) throw new Error("Forbidden");

    const { listPremiumOrders, registerCode } = await import("./stripe.server");
    const orders = await listPremiumOrders();

    const { data: rows, error } = await context.supabase
      .from("lifetime_codes")
      .select("code, lifetime_devices(id)")
      .order("created_at", { ascending: false })
      .limit(1000);
    if (error) throw new Error("Could not load the stored codes.");
    const devices = new Map(
      (rows ?? []).map((row) => [
        row.code,
        Array.isArray(row.lifetime_devices) ? row.lifetime_devices.length : 0,
      ]),
    );

    // A buyer who closed the tab before returning has a paid checkout but no stored code yet.
    for (const order of orders) {
      if (devices.has(order.code)) continue;
      try {
        await registerCode(order.code, order.id, order.email);
      } catch (registerError) {
        console.error("Could not store a paid Premium code", registerError);
      }
    }

    return {
      orders: orders.map((order) => ({ ...order, devicesUsed: devices.get(order.code) ?? 0 })),
    };
  });
