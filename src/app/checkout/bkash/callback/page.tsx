"use client";

import { useQueryClient } from "@tanstack/react-query";
import {
  CheckCircle2,
  Loader2,
  RefreshCw,
  ShoppingBag,
  XCircle,
} from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useRef, useState } from "react";

import { HeaderSpacerSkeleton } from "@/components/shared/store-skeletons";
import { StorefrontShell } from "@/components/shared/storefront-shell";
import { useStore } from "@/components/providers/store-provider";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { formatBdt, getErrorMessage } from "@/lib/utils";
import {
  cancelBkashPayment,
  createBkashPayment,
  executeBkashPayment,
} from "@/services/checkout.service";
import type { BkashExecuteResponse } from "@/types/api";

function BkashCallbackInner() {
  const searchParams = useSearchParams();
  const queryClient = useQueryClient();
  const { isAuthenticated, openAuthModal } = useStore();

  const statusParam = (searchParams.get("status") ?? "").toLowerCase();
  const paymentID = searchParams.get("paymentID") ?? "";
  const orderNumber = searchParams.get("order") ?? "";
  const token = searchParams.get("token") ?? undefined;

  const [state, setState] = useState<"PROCESSING" | "SUCCESS" | "FAILED">(
    "PROCESSING",
  );
  const [result, setResult] = useState<BkashExecuteResponse | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [retrying, setRetrying] = useState(false);

  const startedRef = useRef(false);

  useEffect(() => {
    if (startedRef.current) return;
    startedRef.current = true;

    const process = async () => {
      if (!orderNumber) {
        setState("FAILED");
        setErrorMessage("Missing order reference in bKash callback URL.");
        return;
      }

      if (statusParam === "cancel" || statusParam === "failure") {
        await cancelBkashPayment({
          paymentID: paymentID || undefined,
          orderNumber,
          status: statusParam === "cancel" ? "cancel" : "failure",
          token,
        }).catch(() => undefined);

        setState("FAILED");
        setErrorMessage(
          statusParam === "cancel"
            ? "You cancelled the bKash payment window before authorization."
            : "bKash could not complete your payment. Please retry.",
        );
        return;
      }

      if (!paymentID) {
        setState("FAILED");
        setErrorMessage("Missing paymentID returned from bKash.");
        return;
      }

      try {
        const res = await executeBkashPayment({
          paymentID,
          orderNumber,
          token,
        });
        setResult(res);
        setState("SUCCESS");
        await Promise.all([
          queryClient.invalidateQueries({ queryKey: ["store", "cart"] }),
          queryClient.invalidateQueries({ queryKey: ["account", "orders"] }),
        ]);
      } catch (err) {
        setState("FAILED");
        setErrorMessage(getErrorMessage(err));
      }
    };

    void process();
  }, [orderNumber, paymentID, queryClient, statusParam, token]);

  const handleRetry = async () => {
    if (!orderNumber) return;
    setRetrying(true);
    try {
      const next = await createBkashPayment({ orderNumber, token });
      window.location.assign(next.bkashURL);
    } catch (err) {
      setErrorMessage(getErrorMessage(err));
      setRetrying(false);
    }
  };

  return (
    <StorefrontShell showExploreProducts={false}>
      <div className="mx-auto max-w-xl px-4 py-14 sm:px-6">
        {state === "PROCESSING" ? (
          <div className="rounded-3xl border border-border bg-surface p-10 text-center shadow-sm">
            <Loader2 className="mx-auto h-10 w-10 animate-spin text-[#e2136e]" />
            <h1 className="font-display mt-4 text-xl font-bold text-foreground">
              Verifying your bKash payment...
            </h1>
            <p className="mt-2 text-xs text-muted-foreground">
              Please wait while we securely confirm your transaction with bKash. Do not close this tab.
            </p>
          </div>
        ) : state === "SUCCESS" && result ? (
          <div className="rounded-3xl border border-emerald-200 bg-surface p-8 text-center shadow-sm">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
              <CheckCircle2 className="h-8 w-8" />
            </div>
            <p className="mt-4 font-mono text-xs font-bold tracking-wider text-emerald-700 uppercase">
              bKash Payment Verified
            </p>
            <h1 className="font-display mt-1 text-2xl font-bold text-foreground">
              Payment Complete!
            </h1>
            <p className="mt-1 text-xs text-muted-foreground">
              Order{" "}
              <span className="font-mono font-bold text-foreground">
                {result.orderNumber}
              </span>{" "}
              is confirmed and entering dispatch preparation.
            </p>

            <div className="mt-6 space-y-2 rounded-2xl border border-border bg-surface-subtle p-4 text-left text-xs">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Order Number</span>
                <span className="font-mono font-bold text-foreground">
                  {result.orderNumber}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">bKash TrxID</span>
                <span className="font-mono font-bold text-foreground">
                  {result.trxID}
                </span>
              </div>
              <div className="flex justify-between border-t border-border pt-2">
                <span className="text-muted-foreground">Amount Paid</span>
                <span className="font-mono font-bold text-brand">
                  {formatBdt(result.amount)}
                </span>
              </div>
            </div>

            <div className="mt-7 flex flex-wrap justify-center gap-3">
              {isAuthenticated ? (
                <Link
                  href={`/account/orders/${encodeURIComponent(result.orderNumber)}`}
                >
                  <Button>Track Order</Button>
                </Link>
              ) : (
                <Button type="button" onClick={() => openAuthModal("LOGIN")}>
                  Sign In to Track Order
                </Button>
              )}
              <Link href="/shop">
                <Button variant="outline">
                  <ShoppingBag className="h-4 w-4" />
                  Continue Shopping
                </Button>
              </Link>
            </div>
            {!isAuthenticated && (
              <p className="mt-4 text-[11px] text-muted-foreground">
                Save your order reference{" "}
                <span className="font-mono font-semibold text-foreground">
                  {result.orderNumber}
                </span>
                . Sign in with the email or phone used at checkout anytime to view live dispatch updates.
              </p>
            )}
          </div>
        ) : (
          <div className="rounded-3xl border border-red-200 bg-surface p-8 text-center shadow-sm">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-red-50 text-red-600">
              <XCircle className="h-8 w-8" />
            </div>
            <h1 className="font-display mt-4 text-xl font-bold text-foreground">
              Payment Not Completed
            </h1>
            <p className="mt-2 text-xs leading-relaxed text-muted-foreground sm:text-sm">
              {errorMessage ?? "Unable to confirm your bKash payment."}
            </p>

            <div className="mt-7 flex flex-wrap justify-center gap-3">
              {orderNumber && (
                <Button
                  type="button"
                  disabled={retrying}
                  onClick={() => void handleRetry()}
                  className="bg-[#e2136e] text-white hover:bg-[#c70f5f]"
                >
                  <RefreshCw className="h-4 w-4" />
                  {retrying ? "Opening bKash..." : "Retry bKash Payment"}
                </Button>
              )}
              {isAuthenticated ? (
                <Link href="/account/orders">
                  <Button variant="outline">View My Orders</Button>
                </Link>
              ) : (
                <Link href="/checkout">
                  <Button variant="outline">Return to Checkout</Button>
                </Link>
              )}
            </div>
          </div>
        )}
      </div>
    </StorefrontShell>
  );
}

export default function BkashCallbackPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-background">
          <HeaderSpacerSkeleton />
          <div className="mx-auto max-w-xl px-4 py-14 sm:px-6">
            <Skeleton className="h-72 rounded-3xl" />
          </div>
        </div>
      }
    >
      <BkashCallbackInner />
    </Suspense>
  );
}
