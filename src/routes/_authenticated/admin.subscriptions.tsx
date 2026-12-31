import { useQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { Loader2, RefreshCw } from "lucide-react";

import { AdminCard, AdminPageHeader, StatCard } from "@/components/admin/AdminPage";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { getPremiumOrders } from "@/lib/admin.functions";
import { formatMoney as money } from "@/lib/premium-rules";

export const Route = createFileRoute("/_authenticated/admin/subscriptions")({
  component: PremiumOrders,
});

function PremiumOrders() {
  const fetchOrders = useServerFn(getPremiumOrders);
  const { data, error, isPending, isFetching, refetch } = useQuery({
    queryKey: ["admin", "premium-orders"],
    queryFn: () => fetchOrders(),
  });

  const orders = data?.orders ?? [];
  const revenue = orders.reduce((sum, order) => sum + order.amountCents, 0);

  return (
    <>
      <AdminPageHeader
        title="Premium orders"
        description="Everyone who paid for Premium: the email used, order total, date and name. Payments come straight from your Stripe account."
      />

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-3">
        <StatCard label="Paid orders" value={isPending ? "…" : String(orders.length)} />
        <StatCard label="Total paid" value={isPending ? "…" : money(revenue, "USD")} />
        <AdminCard className="col-span-2 flex items-center lg:col-span-1">
          <Button
            type="button"
            variant="outline"
            disabled={isFetching}
            onClick={() => void refetch()}
          >
            {isFetching ? (
              <Loader2 className="size-4 animate-spin" aria-hidden="true" />
            ) : (
              <RefreshCw className="size-4" aria-hidden="true" />
            )}
            Refresh
          </Button>
        </AdminCard>
      </div>

      <AdminCard className="mt-6 p-0">
        {isPending ? (
          <p role="status" className="p-6 text-sm text-muted-foreground">
            Loading orders…
          </p>
        ) : error ? (
          <p role="alert" className="p-6 text-sm text-destructive">
            The orders could not be loaded. Try Refresh in a moment.
          </p>
        ) : orders.length === 0 ? (
          <p className="p-6 text-sm text-muted-foreground">No orders yet.</p>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Payment</TableHead>
                <TableHead>Order total</TableHead>
                <TableHead>Date bought</TableHead>
                <TableHead>Account</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {orders.map((order) => (
                <TableRow key={order.id}>
                  <TableCell className="font-medium">{order.name ?? "—"}</TableCell>
                  <TableCell className="text-muted-foreground">{order.email ?? "—"}</TableCell>
                  <TableCell className="capitalize">{order.paymentStatus}</TableCell>
                  <TableCell>{money(order.amountCents, order.currency)}</TableCell>
                  <TableCell className="whitespace-nowrap text-muted-foreground">
                    {new Date(order.purchasedAt).toLocaleString()}
                  </TableCell>
                  <TableCell className="text-muted-foreground">
                    {order.userId ? "Linked" : "No account"}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </AdminCard>
    </>
  );
}
