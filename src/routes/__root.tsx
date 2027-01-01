import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useLocation,
  useRouter,
  HeadContent,
  Scripts,
  type ErrorComponentProps,
} from "@tanstack/react-router";
import { useEffect, useState, type ReactNode } from "react";

import { PageContainer } from "@/components/layout/PageContainer";
import { PremiumSession } from "@/components/premium/PremiumSession";
import { SiteLayout } from "@/components/layout/SiteLayout";
import { SearchProvider } from "@/components/search/SearchProvider";
import { SearchField } from "@/components/search/SearchTrigger";
import { Button } from "@/components/ui/button";
import { brand } from "@/config/brand";
import { shouldLoadAdSense } from "@/lib/adsense";

import appCss from "../styles.css?url";
import { shouldAutoReload } from "../lib/error-recovery";
import { reportLovableError } from "../lib/lovable-error-reporting";

function NotFoundComponent() {
  return (
    <PageContainer className="py-20 text-center sm:py-28">
      <p className="font-display text-6xl font-bold text-primary">404</p>
      <h1 className="mt-4 text-2xl font-bold text-foreground sm:text-3xl">Page not found</h1>
      <p className="mx-auto mt-2 max-w-md text-base text-muted-foreground">
        The page you're looking for doesn't exist or has been moved. Try searching for a tool
        instead.
      </p>
      <div className="mx-auto mt-6 max-w-md">
        <SearchField size="lg" />
      </div>
      <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
        <Button asChild size="lg">
          <Link to="/tools">Browse all tools</Link>
        </Button>
        <Button asChild size="lg" variant="outline">
          <Link to="/">Go home</Link>
        </Button>
      </div>
    </PageContainer>
  );
}

function ErrorComponent({ error, reset }: ErrorComponentProps) {
  console.error(error);
  const router = useRouter();
  useEffect(() => {
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);

  // Most failures are momentary, so try one fresh load before showing this screen.
  const [recovering, setRecovering] = useState(true);
  useEffect(() => {
    if (shouldAutoReload(window.sessionStorage, Date.now())) window.location.reload();
    else setRecovering(false);
  }, []);

  if (recovering) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background px-4">
        <p className="text-sm text-muted-foreground" role="status">
          Reloading…
        </p>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-xl font-semibold tracking-tight text-foreground">
          This page didn't load
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Something went wrong on our end. You can try refreshing or head back home.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Try again
          </button>
          <a
            href="/"
            className="inline-flex items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent"
          >
            Go home
          </a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: ({ matches }) => ({
    // Site-wide defaults; every page sets its own title and description.
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: `${brand.name}: ${brand.tagline}` },
      { name: "description", content: brand.description },
      { property: "og:site_name", content: brand.name },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
    links: [
      {
        rel: "stylesheet",
        href: appCss,
      },
      { rel: "icon", href: "/favicon.svg", type: "image/svg+xml" },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=Manrope:wght@600;700;800&display=swap",
      },
    ],
    scripts: [
      {
        children: `window.dataLayer = window.dataLayer || [];
window.dataLayer.push({ 'gtm.start': new Date().getTime(), event: 'gtm.js' });
function gtag(){dataLayer.push(arguments);}
gtag('js', new Date());`,
      },
      {
        async: true,
        src: "https://www.googletagmanager.com/gtm.js?id=GTM-5P5WSLMB",
      },
      ...(shouldLoadAdSense(matches)
        ? [
            {
              async: true,
              src: "https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-3291010778372783",
              crossOrigin: "anonymous" as const,
            },
          ]
        : []),
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className="dark" suppressHydrationWarning>
      <head>
        <HeadContent />
      </head>
      <body className="antialiased">
        {/* Dark is the default look; apply a saved light choice before the page paints. */}
        <script
          dangerouslySetInnerHTML={{
            __html: `try{if(localStorage.getItem("theme")==="light")document.documentElement.classList.remove("dark")}catch(e){}`,
          }}
        />
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  // The admin area brings its own layout; every other page gets the site header and footer.
  const isAdmin = useLocation({ select: (location) => location.pathname.startsWith("/admin") });

  return (
    <QueryClientProvider client={queryClient}>
      <SearchProvider>
        <PremiumSession />
        {/* Required: nested routes render here. Removing <Outlet /> breaks all child routes. */}
        {isAdmin ? (
          <Outlet />
        ) : (
          <SiteLayout>
            <Outlet />
          </SiteLayout>
        )}
      </SearchProvider>
    </QueryClientProvider>
  );
}
