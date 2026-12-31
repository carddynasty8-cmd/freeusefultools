import { useQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";

import { AdminCard, AdminPageHeader, StatCard } from "@/components/admin/AdminPage";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { getAccounts } from "@/lib/admin.functions";

export const Route = createFileRoute("/_authenticated/admin/users")({
  component: CustomerAccounts,
});

function CustomerAccounts() {
  const fetchAccounts = useServerFn(getAccounts);
  const { data, error, isPending } = useQuery({
    queryKey: ["admin", "accounts"],
    queryFn: () => fetchAccounts(),
  });
  const accounts = data?.accounts ?? [];

  return (
    <>
      <AdminPageHeader
        title="Customer accounts"
        description="Everyone who created an account. Visitors use the free tools without one."
      />
      <div className="grid grid-cols-2 gap-4">
        <StatCard label="Accounts" value={isPending ? "…" : String(accounts.length)} />
        <StatCard
          label="With Premium"
          value={isPending ? "…" : String(accounts.filter((account) => account.premium).length)}
        />
      </div>
      <AdminCard className="mt-6 p-0">
        {isPending ? (
          <p role="status" className="p-6 text-sm text-muted-foreground">
            Loading accounts…
          </p>
        ) : error ? (
          <p role="alert" className="p-6 text-sm text-destructive">
            The accounts could not be loaded. Reload the page in a moment.
          </p>
        ) : accounts.length === 0 ? (
          <p className="p-6 text-sm text-muted-foreground">No accounts yet.</p>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Email</TableHead>
                <TableHead>Signed up</TableHead>
                <TableHead>Email confirmed</TableHead>
                <TableHead>Premium</TableHead>
                <TableHead>Last sign-in</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {accounts.map((account) => (
                <TableRow key={account.id}>
                  <TableCell className="font-medium">{account.email}</TableCell>
                  <TableCell className="whitespace-nowrap text-muted-foreground">
                    {new Date(account.createdAt).toLocaleDateString()}
                  </TableCell>
                  <TableCell>{account.confirmed ? "Yes" : "Not yet"}</TableCell>
                  <TableCell>{account.premium ? "Paid" : "—"}</TableCell>
                  <TableCell className="whitespace-nowrap text-muted-foreground">
                    {account.lastSignInAt ? new Date(account.lastSignInAt).toLocaleString() : "—"}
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
