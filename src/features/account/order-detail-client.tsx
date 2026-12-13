"use client";

import { useQuery } from "@tanstack/react-query";
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  MapPin,
  Package,
  Printer,
  RotateCcw,
} from "lucide-react";
import Link from "next/link";
import { useState } from "react";

import { useStore } from "@/components/providers/store-provider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/components/ui/toast";
import { AccountShell } from "@/features/account/account-shell";
import { formatBdt, formatDateTime, getErrorMessage } from "@/lib/utils";
import { fetchMyOrderDetail } from "@/services/account.service";
import { createBkashPayment } from "@/services/checkout.service";

export function OrderDetailClient({ identifier }: { identifier: string }) {
  const { isAuthenticated, settings, addToCart, openCart } = useStore();
  const toast = useToast();
  const [copied, setCopied] = useState(false);
  const [payingBkash, setPayingBkash] = useState(false);
  const [reordering, setReordering] = useState(false);

  const orderQuery = useQuery({
    queryKey: ["account", "order-detail", identifier],
    queryFn: () => fetchMyOrderDetail(identifier),
    enabled: isAuthenticated,
  });

  const order = orderQuery.data;

  const handlePayBkash = async () => {
    if (!order) return;
    setPayingBkash(true);
    try {
      const res = await createBkashPayment({ orderNumber: order.orderNumber });
      window.location.assign(res.bkashURL);
    } catch (err) {
      toast.error("Unable to open bKash", getErrorMessage(err));
      setPayingBkash(false);
    }
  };

  const handleReorder = async () => {
    if (!order || order.items.length === 0) return;
    setReordering(true);
    let added = 0;
    let skipped = 0;
    for (const item of order.items) {
      if (!item.variantId) {
        skipped++;
        continue;
      }
      const ok = await addToCart({
        variantId: item.variantId,
        quantity: item.quantity,
        productName: item.productName,
        openDrawer: false,
        silent: true,
      });
      if (ok) {
        added++;
      } else {
        skipped++;
      }
    }
    setReordering(false);
    if (added > 0) {
      openCart();
      toast.success(
        "Added order items to cart",
        skipped > 0
          ? `${added} item(s) added; ${skipped} could not be added (out of stock or unavailable).`
          : `${added} item(s) ready for checkout`,
      );
    } else {
      toast.error(
        "Could not reorder items",
        "The items from this order are currently unavailable.",
      );
    }
  };

  const canPayBkashNow =
    Boolean(order) &&
    order!.status !== "CANCELLED" &&
    order!.status !== "RETURNED" &&
    order!.status !== "REFUNDED" &&
    order!.payment?.status !== "PAID" &&
    !order!.payment?.gatewayTransactionId &&
    order!.payment?.method === "BKASH" &&
    Boolean(settings?.bkashGatewayEnabled);

  return (
    <AccountShell>
      <div className="space-y-6 rounded-3xl border border-border bg-surface p-6 shadow-xs">
        <Link
          href="/account/orders"
          className="print:hidden inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to My Orders
        </Link>

        {orderQuery.isLoading ? (
          <Skeleton className="h-72 rounded-2xl" />
        ) : !order ? (
          <p className="text-sm text-red-600">Order could not be loaded.</p>
        ) : (
          <>
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="font-mono text-xl font-bold text-foreground">
                    {order.orderNumber}
                  </h1>
                  <button
                    type="button"
                    onClick={() => {
                      void navigator.clipboard?.writeText(order.orderNumber);
                      setCopied(true);
                      setTimeout(() => setCopied(false), 1800);
                    }}
                    className="print:hidden inline-flex items-center gap-1 rounded-md border border-border bg-surface-subtle px-2 py-0.5 font-mono text-[11px] font-semibold text-muted-foreground hover:border-brand hover:text-foreground cursor-pointer"
                  >
                    {copied ? (
                      <>
                        <Check className="h-3 w-3 text-emerald-600" />
                        Copied
                      </>
                    ) : (
                      <>
                        <Copy className="h-3 w-3" />
                        Copy
                      </>
                    )}
                  </button>
                </div>
                <p className="text-xs text-muted-foreground">
                  Placed {formatDateTime(order.createdAt)} • {order.deliveryZone}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="default" className="text-xs">
                  {order.status}
                </Badge>
                {canPayBkashNow && (
                  <Button
                    type="button"
                    size="sm"
                    disabled={payingBkash}
                    onClick={() => void handlePayBkash()}
                    className="print:hidden bg-[#e2136e] text-white hover:bg-[#c70f5f]"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                    {payingBkash ? "Opening bKash..." : "Pay with bKash"}
                  </Button>
                )}
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  disabled={reordering}
                  onClick={() => void handleReorder()}
                  className="print:hidden"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  {reordering ? "Adding..." : "Buy Again"}
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  onClick={() => window.print()}
                  className="print:hidden"
                >
                  <Printer className="h-3.5 w-3.5" />
                  Print
                </Button>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 text-xs">
              <div className="rounded-2xl border border-border bg-surface-subtle p-4">
                <p className="flex items-center gap-1.5 font-bold text-foreground">
                  <MapPin className="h-3.5 w-3.5 text-brand" />
                  Shipping Destination
                </p>
                <p className="mt-2 font-semibold">
                  {order.shippingAddress.fullName}
                </p>
                <p className="text-muted-foreground">
                  {order.shippingAddress.street}, {order.shippingAddress.district},{" "}
                  {order.shippingAddress.division}
                </p>
                <p className="mt-1 font-mono text-muted-foreground">
                  {order.shippingAddress.phone}
                </p>
              </div>

              <div className="rounded-2xl border border-border bg-surface-subtle p-4 space-y-1">
                <p className="font-bold text-foreground">Payment Breakdown</p>
                {order.payment && (
                  <div className="flex justify-between pt-1">
                    <span className="text-muted-foreground">Method / Status</span>
                    <span className="font-mono font-semibold text-foreground">
                      {order.payment.method} • {order.payment.status}
                    </span>
                  </div>
                )}
                {order.payment?.gatewayTransactionId && (
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">bKash TrxID</span>
                    <span className="font-mono font-semibold text-emerald-700">
                      {order.payment.gatewayTransactionId}
                    </span>
                  </div>
                )}
                <div className="flex justify-between pt-1">
                  <span className="text-muted-foreground">Subtotal</span>
                  <span className="font-mono">{formatBdt(order.subtotalAmount)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Delivery</span>
                  <span className="font-mono">{formatBdt(order.deliveryCharge)}</span>
                </div>
                {Number(order.discountAmount) > 0 && (
                  <div className="flex justify-between text-emerald-700">
                    <span>Discount</span>
                    <span className="font-mono">
                      -{formatBdt(order.discountAmount)}
                    </span>
                  </div>
                )}
                <div className="flex justify-between border-t border-border pt-2 font-bold text-foreground">
                  <span>Total</span>
                  <span className="font-mono text-brand">
                    {formatBdt(order.totalAmount)}
                  </span>
                </div>
              </div>
            </div>

            <div>
              <h2 className="mb-3 flex items-center gap-2 text-sm font-bold text-foreground">
                <Package className="h-4 w-4 text-brand" />
                Items ({order.items.length})
              </h2>
              <div className="divide-y divide-border rounded-2xl border border-border">
                {order.items.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between px-4 py-3 text-xs"
                  >
                    <div>
                      <p className="font-semibold text-foreground">
                        {item.quantity}x {item.productName}
                      </p>
                      <p className="font-mono text-[11px] text-muted-foreground">
                        {item.variantName} • {item.sku}
                      </p>
                    </div>
                    <span className="font-mono font-bold">
                      {formatBdt(item.lineTotal)}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h2 className="mb-3 text-sm font-bold text-foreground">
                Order Timeline
              </h2>
              <div className="space-y-3 rounded-2xl border border-border bg-surface-subtle p-4">
                {order.statusHistory.map((hist, idx) => (
                  <div key={idx} className="flex items-start gap-3 text-xs">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                    <div>
                      <p className="font-bold text-foreground">
                        {hist.toStatus}
                      </p>
                      {hist.note && (
                        <p className="text-muted-foreground">{hist.note}</p>
                      )}
                      <p className="font-mono text-[10px] text-muted-foreground">
                        {formatDateTime(hist.createdAt)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </>
        )}
      </div>
    </AccountShell>
  );
}
