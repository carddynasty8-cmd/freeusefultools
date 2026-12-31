import { createFileRoute, Outlet, redirect, useRouter } from "@tanstack/react-router";
import { useEffect } from "react";

import { supabase } from "@/integrations/supabase/client";

/** Everything under this folder needs a signed-in account. The session lives in the browser, so no SSR. */
export const Route = createFileRoute("/_authenticated")({
  ssr: false,
  beforeLoad: async ({ location }) => {
    const { data } = await supabase.auth.getUser();
    if (!data.user) {
      throw redirect({
        to: "/auth",
        search: { redirect: location.pathname.startsWith("/admin") ? "/admin" : "/account" },
      });
    }
    return { user: { id: data.user.id, email: data.user.email ?? "" } };
  },
  component: AuthenticatedLayout,
});

function AuthenticatedLayout() {
  const router = useRouter();

  // Only signed-in pages listen for session changes, so the free tools never touch the backend.
  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((event) => {
      if (event !== "SIGNED_IN" && event !== "SIGNED_OUT" && event !== "USER_UPDATED") return;
      void router.invalidate();
    });
    return () => data.subscription.unsubscribe();
  }, [router]);

  return <Outlet />;
}
