import { useQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { Check, Copy, Loader2, RefreshCw } from "lucide-react";
import { useState } from "react";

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
import { brand } from "@/config/brand";
import { getPremiumOrders } from "@/lib/admin.functions";

export const Route = createFileRoute("/_authenticated/admin/subscriptions")({
  component: PremiumOrders,
});

function money(cents: number, currency: string) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency }).format(cents / 100);
}

function PremiumOrders() {
  const fetchOrders = useServerFn(getPremiumOrders);
  const { data, error, isPending, isFetching, refetch } = useQuery({
    queryKey: ["admin", "premium-orders"],
    queryFn: () => fetchOrders(),
  });
  const [copied, setCopied] = useState("");

  const orders = data?.orders ?? [];
  const revenue = orders.reduce((sum, order) => sum + order.amountCents, 0);

  const copy = async (code: string) => {
    await navigator.clipboard.writeText(code);
    setCopied(code);
  };

  return (
    <>
      <AdminPageHeader
        title="Premium orders"
        description="Everyone who paid for a lifetime code. Payments come straight from your Stripe account."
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
                <TableHead>Amount</TableHead>
                <TableHead>Date bought</TableHead>
                <TableHead>Lifetime code</TableHead>
                <TableHead>Devices</TableHead>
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
                  <TableCell className="whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => void copy(order.code)}
                      aria-label={`Copy code ${order.code}`}
                      className="inline-flex min-h-9 cursor-pointer items-center gap-1.5 font-mono text-xs hover:text-primary"
                    >
                      {order.code}
                      {copied === order.code ? (
                        <Check className="size-3.5" aria-hidden="true" />
                      ) : (
                        <Copy className="size-3.5" aria-hidden="true" />
                      )}
                    </button>
                  </TableCell>
                  <TableCell className="whitespace-nowrap text-muted-foreground">
                    {order.devicesUsed} / {brand.premium.deviceLimit}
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
