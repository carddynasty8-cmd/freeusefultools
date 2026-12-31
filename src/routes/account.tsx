import { createFileRoute, redirect } from "@tanstack/react-router";

/** Keep the retired purchase-account address usable without requiring sign-in. */
export const Route = createFileRoute("/account")({
  beforeLoad: () => { throw redirect({ to: "/premium", statusCode: 301 }); },
});