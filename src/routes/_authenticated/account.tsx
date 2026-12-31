import { useQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { Check, Crown, Loader2 } from "lucide-react";
import { useEffect } from "react";
import { z } from "zod";

import { PageContainer } from "@/components/layout/PageContainer";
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
import { useSignOut } from "@/hooks/use-sign-out";
import { supabase } from "@/integrations/supabase/client";
import { setPremium } from "@/lib/premium";
import { getMyPremium } from "@/lib/premium.functions";
import { formatMoney } from "@/lib/premium-rules";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/_authenticated/account")({
  validateSearch: z.object({ session_id: z.string().optional() }),
  head: () => ({
    meta: seo({
      title: "Your account",
      description: "Your account and Premium purchase.",
      noindex: true,
    }),
  }),
  component: AccountPage,
});

function AccountPage() {
  const { user } = Route.useRouteContext();
  const { session_id: sessionId } = Route.useSearch();
  const signOut = useSignOut();
  const fetchPremium = useServerFn(getMyPremium);

  const { data, error, isPending, refetch, isFetching } = useQuery({
    queryKey: ["account", "premium", user.id, sessionId ?? ""],
    queryFn: () => fetchPremium({ data: sessionId ? { sessionId } : {} }),
  });
  const { data: isAdmin } = useQuery({
    queryKey: ["account", "is-admin", user.id],
    queryFn: async () => {
      const { data: role } = await supabase.rpc("has_role", { _user_id: user.id, _role: "admin" });
      return role === true;
    },
  });

  // The tools read Premium from the shared status; keep it in step with what was just loaded.
  useEffect(() => {
    if (data) setPremium(data.active);
  }, [data]);

  const orders = data?.orders ?? [];

  return (
    <PageContainer className="py-12 sm:py-16">
      <div className="mx-auto max-w-3xl">
        <h1 className="text-3xl font-bold text-foreground">Your account</h1>
        <p className="mt-2 break-all text-muted-foreground">Signed in as {user.email}</p>

        <section
          aria-label="Premium"
          className="mt-8 rounded-2xl border bg-card p-6 shadow-card sm:p-8"
        >
          <h2 className="flex items-center gap-2 text-xl font-bold text-foreground">
            <Crown className="size-5 text-primary" aria-hidden="true" />
            Premium
          </h2>
          {isPending ? (
            <p role="status" className="mt-4 flex items-center gap-2 text-sm text-muted-foreground">
              <Loader2 className="size-4 animate-spin" aria-hidden="true" />
              {sessionId ? "Confirming your payment…" : "Checking your purchase…"}
            </p>
          ) : error ? (
            <div className="mt-4">
              <p role="alert" className="text-sm text-destructive">
                Your purchase could not be checked. Try again in a moment.
              </p>
              <Button
                type="button"
                variant="outline"
                className="mt-3"
                disabled={isFetching}
                onClick={() => void refetch()}
              >
                Try again
              </Button>
            </div>
          ) : data.active ? (
            <p
              role="status"
              className="mt-4 flex items-center gap-2 rounded-xl border border-primary/40 bg-primary/10 p-4 font-semibold text-foreground"
            >
              <Check className="size-5 shrink-0 text-primary" aria-hidden="true" />
              {sessionId
                ? "Thank you. Premium is now active on your account."
                : "Premium is active on your account."}
            </p>
          ) : (
            <div className="mt-4">
              <p className="text-sm text-muted-foreground">
                {sessionId
                  ? "That payment has not been completed, so nothing was added to your account."
                  : `You have not bought Premium yet. It is ${brand.premium.priceLabel} once, with no subscription.`}
              </p>
              <Button asChild size="lg" className="mt-4">
                <Link to="/premium">See Premium</Link>
              </Button>
            </div>
          )}
        </section>

        <section
          aria-label="Your purchases"
          className="mt-6 rounded-2xl border bg-card shadow-card"
        >
          <h2 className="p-6 pb-0 text-xl font-bold text-foreground">Your purchases</h2>
          {orders.length === 0 ? (
            <p className="p-6 text-sm text-muted-foreground">
              {isPending ? "Loading…" : "No purchases yet."}
            </p>
          ) : (
            <div className="mt-4 overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Item</TableHead>
                    <TableHead>Order total</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>Name</TableHead>
                    <TableHead>Email used</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {orders.map((order) => (
                    <TableRow key={order.id}>
                      <TableCell className="whitespace-nowrap font-medium">
                        Premium lifetime
                      </TableCell>
                      <TableCell>{formatMoney(order.amountCents, order.currency)}</TableCell>
                      <TableCell className="whitespace-nowrap text-muted-foreground">
                        {new Date(order.purchasedAt).toLocaleDateString()}
                      </TableCell>
                      <TableCell>{order.name ?? "—"}</TableCell>
                      <TableCell className="text-muted-foreground">{order.email ?? "—"}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </section>

        <div className="mt-8 flex flex-wrap gap-3">
          <Button asChild variant="outline">
            <Link to="/tools">Back to The Toolbox</Link>
          </Button>
          {isAdmin ? (
            <Button asChild variant="outline">
              <Link to="/admin">Admin area</Link>
            </Button>
          ) : null}
          <Button type="button" variant="outline" onClick={() => void signOut()}>
            Sign out
          </Button>
        </div>
      </div>
    </PageContainer>
  );
}
