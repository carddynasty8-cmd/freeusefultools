import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { Check, Copy, Crown, KeyRound, Loader2 } from "lucide-react";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { z } from "zod";

import { PageContainer } from "@/components/layout/PageContainer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { brand } from "@/config/brand";
import { deviceId, rememberActivation, usePremiumStatus } from "@/lib/premium";
import {
  confirmPremiumPurchase,
  createPremiumCheckout,
  redeemPremiumCode,
} from "@/lib/premium.functions";
import { seo } from "@/lib/seo";

const search = z.object({
  session_id: z.string().optional(),
  cancelled: z.coerce.string().optional(),
});

export const Route = createFileRoute("/premium")({
  validateSearch: search,
  head: () => ({
    links: [{ rel: "canonical", href: `${brand.siteUrl}/premium` }],
    meta: seo({
      title: "Premium lifetime code",
      description: `Unlock ${brand.name} Premium with a one-time ${brand.premium.priceLabel} lifetime code. No subscription and no account.`,
      // Hidden from search engines until Premium is on sale.
      noindex: !brand.premium.onSale,
    }),
  }),
  component: PremiumPage,
});

const INCLUDED = [
  "Image Compressor, Resizer and Converter: up to 40 MB and 12 megapixels",
  "Batch ZIP export: image compression, resizing, conversion, social images and JPG to PNG",
  "Batch ZIP export: image adjustments, rounded corners, borders, color replacement, metadata removal, circle crops, frames, blur, watermarks, background removal and SVG to PNG",
  "PDF Compressor and PDF to JPG: 60 MB and 300 pages; convert 60 pages per run",
  "PDF Merger: 40 files, 60 MB each, 120 MB and 1,000 pages together",
  "JPG to PNG: up to 24 images in the collection",
  "Every existing tool and free download stays available",
  `One code works on up to ${brand.premium.deviceLimit} of your devices`,
  "Pay once, no subscription and no account",
];

type Notice = { tone: "ok" | "error"; text: string };

function PremiumPage() {
  const { session_id: sessionId, cancelled } = Route.useSearch();
  const navigate = Route.useNavigate();
  const status = usePremiumStatus();
  const checkout = useServerFn(createPremiumCheckout);
  const confirm = useServerFn(confirmPremiumPurchase);
  const redeem = useServerFn(redeemPremiumCode);

  const [buying, setBuying] = useState(false);
  const [buyError, setBuyError] = useState("");
  const [purchasedCode, setPurchasedCode] = useState("");
  const [confirming, setConfirming] = useState(false);
  const [copied, setCopied] = useState(false);
  const [code, setCode] = useState("");
  const [redeeming, setRedeeming] = useState(false);
  const [notice, setNotice] = useState<Notice | null>(null);
  const handled = useRef("");

  const activate = async (value: string) => {
    setRedeeming(true);
    setNotice(null);
    try {
      const result = await redeem({ data: { code: value, deviceId: deviceId() } });
      if (result.ok) rememberActivation(value.trim().toUpperCase());
      setNotice({ tone: result.ok ? "ok" : "error", text: result.message });
    } catch {
      setNotice({ tone: "error", text: "The code could not be checked. Try again in a moment." });
    } finally {
      setRedeeming(false);
    }
  };

  // Returning from Stripe: confirm the payment, show the code and switch Premium on here.
  useEffect(() => {
    if (!sessionId || handled.current === sessionId) return;
    handled.current = sessionId;
    setConfirming(true);
    confirm({ data: { sessionId } })
      .then(async (result) => {
        if (!result.ok) {
          setNotice({ tone: "error", text: result.message });
          return;
        }
        setPurchasedCode(result.code);
        await activate(result.code);
      })
      .catch(() =>
        setNotice({
          tone: "error",
          text: "The payment could not be confirmed. Reload this page to try again.",
        }),
      )
      .finally(() => setConfirming(false));
    // activate is recreated each render; the session id is the only real trigger.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sessionId, confirm]);

  const buy = async () => {
    setBuying(true);
    setBuyError("");
    try {
      const { url } = await checkout({ data: { origin: window.location.origin } });
      window.location.assign(url);
    } catch {
      setBuyError("Checkout could not be opened. Try again in a moment.");
      setBuying(false);
    }
  };

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (code.trim()) void activate(code);
  };

  const copy = async () => {
    await navigator.clipboard.writeText(purchasedCode);
    setCopied(true);
  };

  return (
    <PageContainer className="py-12 sm:py-16">
      <div className="mx-auto max-w-2xl text-center">
        <p className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-3 py-1 text-sm font-semibold text-primary">
          <Crown className="size-4" aria-hidden="true" />
          Premium
        </p>
        <h1 className="mt-4 text-3xl font-bold text-foreground sm:text-5xl">
          One code. Yours for life.
        </h1>
        <p className="mt-4 text-lg text-muted-foreground">
          Pay {brand.premium.priceLabel} once and unlock every Premium extra in The Toolbox. Every
          free tool stays free.
        </p>
      </div>

      {status === "active" ? (
        <p
          role="status"
          className="mx-auto mt-8 flex max-w-xl items-center justify-center gap-2 rounded-2xl border border-primary/40 bg-primary/10 p-4 text-center font-semibold text-foreground"
        >
          <Check className="size-5 shrink-0 text-primary" aria-hidden="true" />
          Premium is active on this device.
        </p>
      ) : null}

      {confirming ? (
        <p
          role="status"
          className="mx-auto mt-8 flex max-w-xl items-center justify-center gap-2 text-muted-foreground"
        >
          <Loader2 className="size-4 animate-spin" aria-hidden="true" />
          Confirming your payment…
        </p>
      ) : null}

      {purchasedCode ? (
        <section
          aria-label="Your lifetime code"
          className="mx-auto mt-8 max-w-xl rounded-2xl border border-primary bg-card p-6 text-center shadow-card-hover"
        >
          <h2 className="text-xl font-bold text-foreground">
            Thank you. This is your lifetime code
          </h2>
          <p className="mt-4 break-all rounded-xl bg-muted px-4 py-3 font-mono text-xl font-bold tracking-wider text-foreground">
            {purchasedCode}
          </p>
          <Button type="button" variant="outline" size="lg" className="mt-4" onClick={copy}>
            <Copy className="size-4" aria-hidden="true" />
            {copied ? "Copied" : "Copy code"}
          </Button>
          <Button
            type="button"
            size="lg"
            className="mt-4 sm:ml-3"
            disabled={redeeming || status === "active"}
            onClick={() => void activate(purchasedCode)}
          >
            {redeeming ? (
              <Loader2 className="size-4 animate-spin" aria-hidden="true" />
            ) : (
              <Check className="size-4" aria-hidden="true" />
            )}
            {status === "active" ? "Active on this device" : "Activate on this device"}
          </Button>
          <p className="mt-4 text-sm text-muted-foreground">
            Save it somewhere safe. Enter it on this page on your other devices, up to{" "}
            {brand.premium.deviceLimit} in total.
          </p>
        </section>
      ) : null}

      {cancelled && !purchasedCode ? (
        <p role="status" className="mx-auto mt-8 max-w-xl text-center text-muted-foreground">
          Checkout was cancelled. Nothing was charged.
        </p>
      ) : null}

      <div className="mx-auto mt-10 grid max-w-4xl gap-6 md:grid-cols-2">
        <section
          aria-label="Buy Premium"
          className="flex flex-col rounded-2xl border bg-card p-6 shadow-card sm:p-8"
        >
          <h2 className="text-xl font-bold text-foreground">Lifetime code</h2>
          <p className="mt-3">
            <span className="text-4xl font-bold text-foreground">{brand.premium.priceLabel}</span>
            <span className="ml-2 text-muted-foreground">one-time</span>
          </p>
          <ul className="mt-5 grid gap-2.5 text-sm text-muted-foreground">
            {INCLUDED.map((item) => (
              <li key={item} className="grid grid-cols-[auto_minmax(0,1fr)] gap-2.5">
                <Check className="mt-0.5 size-4 text-primary" aria-hidden="true" />
                {item}
              </li>
            ))}
          </ul>
          <Button type="button" size="lg" className="mt-6 w-full" disabled={buying} onClick={buy}>
            {buying ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : null}
            {buying ? "Opening checkout…" : `Unlock Lifetime for ${brand.premium.priceLabel}`}
          </Button>
          {buyError ? (
            <p role="alert" className="mt-3 text-sm text-destructive">
              {buyError}
            </p>
          ) : null}
          <p className="mt-3 text-xs text-muted-foreground">
            Secure payment by Stripe. Your code appears on screen right after you pay.
          </p>
        </section>

        <section
          aria-label="Enter a code"
          className="flex flex-col rounded-2xl border bg-card p-6 shadow-card sm:p-8"
        >
          <h2 className="flex items-center gap-2 text-xl font-bold text-foreground">
            <KeyRound className="size-5 text-primary" aria-hidden="true" />
            Already have a code?
          </h2>
          <p className="mt-3 text-sm text-muted-foreground">
            Enter it to switch Premium on for this device.
          </p>
          <form onSubmit={submit} className="mt-5 grid gap-3">
            <Label htmlFor="premium-code">Lifetime code</Label>
            <Input
              id="premium-code"
              value={code}
              onChange={(event) => setCode(event.target.value)}
              placeholder={`${brand.premium.codePrefix}-XXXX-XXXX-XXXX`}
              autoComplete="off"
              autoCapitalize="characters"
              spellCheck={false}
              className="h-11 font-mono uppercase"
            />
            <Button type="submit" size="lg" variant="outline" disabled={redeeming || !code.trim()}>
              {redeeming ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : null}
              {redeeming ? "Checking…" : "Activate on this device"}
            </Button>
          </form>
          {notice ? (
            <p
              role={notice.tone === "error" ? "alert" : "status"}
              className={`mt-3 text-sm ${notice.tone === "error" ? "text-destructive" : "text-foreground"}`}
            >
              {notice.text}
            </p>
          ) : null}
        </section>
      </div>

      <p className="mx-auto mt-8 max-w-2xl text-center text-sm text-muted-foreground">
        Your files still never leave your device. Only the code itself is checked online.{" "}
        <Link to="/tools" className="font-medium text-primary underline-offset-4 hover:underline">
          Back to The Toolbox
        </Link>
        {sessionId ? (
          <>
            {" · "}
            <button
              type="button"
              className="font-medium text-primary underline-offset-4 hover:underline"
              onClick={() => void navigate({ to: ".", search: {}, replace: true })}
            >
              Clear this receipt from the address
            </button>
          </>
        ) : null}
      </p>
    </PageContainer>
  );
}
