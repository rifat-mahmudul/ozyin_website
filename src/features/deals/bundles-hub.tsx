"use client";

import { useQuery } from "@tanstack/react-query";
import {
  CheckCircle2,
  Layers,
  Package,
  Plus,
  ShoppingCart,
  Sparkles,
  Zap,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Fragment, useState } from "react";

import { useStore } from "@/components/providers/store-provider";
import { StorefrontShell } from "@/components/shared/storefront-shell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { formatBdt } from "@/lib/utils";
import { fetchActiveBundles } from "@/services/checkout.service";
import type { ActiveBundle } from "@/types/api";

export function BundlesHub() {
  const router = useRouter();
  const { addBundleToCart } = useStore();
  const [busyState, setBusyState] = useState<{
    id: string;
    mode: "CART" | "BUY";
  } | null>(null);

  const bundlesQuery = useQuery({
    queryKey: ["store", "bundles"],
    queryFn: fetchActiveBundles,
  });

  const bundles = bundlesQuery.data ?? [];

  const handleBundleAction = async (
    bundle: ActiveBundle,
    mode: "CART" | "BUY",
  ) => {
    setBusyState({ id: bundle.id, mode });
    const ok = await addBundleToCart(bundle, {
      openDrawer: mode === "CART",
    });
    setBusyState(null);
    if (ok && mode === "BUY") {
      router.push("/checkout");
    }
  };

  return (
    <StorefrontShell>
      <div className="mx-auto max-w-[1440px] space-y-8 px-4 py-8 sm:px-6 lg:px-8">
        {/* Friendly Clear Hero Banner */}
        <div className="rounded-3xl border border-emerald-200/80 bg-gradient-to-br from-emerald-50 via-surface to-brand-soft/40 p-6 shadow-xs sm:p-10">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
            <div className="max-w-2xl space-y-3">
              <Badge variant="success" className="text-xs font-semibold">
                <Sparkles className="h-3.5 w-3.5" />
                Save More Together
              </Badge>
              <h1 className="font-display text-2xl font-bold tracking-tight text-foreground sm:text-4xl">
                Tech Combo Bundles
              </h1>
              <p className="text-sm leading-relaxed text-muted-foreground">
                Pair essential tech gear together in one bundle and unlock instant combo savings at checkout.
              </p>
            </div>

            {/* 3 Simple Steps Strip */}
            <div className="grid grid-cols-3 gap-3 rounded-2xl border border-border bg-surface p-4 text-center text-xs shadow-2xs sm:min-w-[380px]">
              <div className="space-y-1">
                <span className="mx-auto flex h-7 w-7 items-center justify-center rounded-full bg-brand-soft font-mono font-bold text-brand">
                  1
                </span>
                <p className="font-semibold text-foreground">Pick a Combo</p>
              </div>
              <div className="space-y-1">
                <span className="mx-auto flex h-7 w-7 items-center justify-center rounded-full bg-emerald-50 font-mono font-bold text-emerald-700">
                  2
                </span>
                <p className="font-semibold text-foreground">Auto Discount</p>
              </div>
              <div className="space-y-1">
                <span className="mx-auto flex h-7 w-7 items-center justify-center rounded-full bg-sky-50 font-mono font-bold text-sky-700">
                  3
                </span>
                <p className="font-semibold text-foreground">Fast Checkout</p>
              </div>
            </div>
          </div>
        </div>

        {/* Bundles List */}
        {bundlesQuery.isLoading ? (
          <div className="grid gap-6 xl:grid-cols-2">
            {Array.from({ length: 2 }).map((_, i) => (
              <div
                key={i}
                className="flex flex-col justify-between rounded-3xl border border-border bg-surface p-6"
              >
                <div className="space-y-4">
                  <div className="flex items-start justify-between gap-4">
                    <div className="space-y-2">
                      <Skeleton className="h-5 w-24 rounded-full" />
                      <Skeleton className="h-7 w-56 rounded" />
                    </div>
                    <Skeleton className="h-9 w-28 rounded-xl" />
                  </div>
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                    {Array.from({ length: 3 }).map((_, j) => (
                      <Skeleton key={j} className="h-32 rounded-2xl" />
                    ))}
                  </div>
                </div>
                <div className="mt-6 grid grid-cols-2 gap-3 border-t border-border pt-4">
                  <Skeleton className="h-10 rounded-xl" />
                  <Skeleton className="h-10 rounded-xl" />
                </div>
              </div>
            ))}
          </div>
        ) : bundles.length === 0 ? (
          <div className="rounded-3xl border border-border bg-surface py-16 text-center">
            <Layers className="mx-auto h-10 w-10 text-zinc-300" />
            <h2 className="mt-3 text-base font-bold text-foreground">
              No active combo bundles right now
            </h2>
            <p className="mt-1 text-xs text-muted-foreground">
              Browse our regular catalog for today&apos;s best products.
            </p>
            <Link href="/shop" className="mt-5 inline-block">
              <Button size="sm">Shop All Products</Button>
            </Link>
          </div>
        ) : (
          <div className="grid gap-6 xl:grid-cols-2">
            {bundles.map((bundle) => {
              const isBusy = busyState?.id === bundle.id;

              return (
                <article
                  key={bundle.id}
                  className="flex flex-col justify-between overflow-hidden rounded-3xl border border-border bg-surface shadow-xs transition-all hover:border-emerald-300 hover:shadow-md"
                >
                  {/* Bundle Card Header */}
                  <div className="border-b border-border bg-surface-subtle/60 px-6 py-5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <Badge variant="success" className="text-xs font-semibold">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        {bundle.badgeText ?? "Combo Offer"}
                      </Badge>
                      <span className="rounded-full bg-emerald-600 px-3 py-1 font-mono text-xs font-bold text-white">
                        Save{" "}
                        {formatBdt(bundle.estimatedSavings, {
                          compactDecimals: true,
                        })}
                      </span>
                    </div>

                    <h2 className="mt-3 text-xl font-bold text-foreground">
                      {bundle.name}
                    </h2>
                    {bundle.description && (
                      <p className="mt-1 text-xs text-muted-foreground sm:text-sm">
                        {bundle.description}
                      </p>
                    )}
                  </div>

                  {/* Visual Items Showcase with '+' Connectors */}
                  <div className="p-6">
                    <p className="mb-3 text-xs font-bold tracking-wide text-muted-foreground uppercase">
                      What&apos;s Included ({bundle.items.length} Items)
                    </p>

                    <div className="flex flex-col items-stretch gap-3 sm:flex-row sm:items-center">
                      {bundle.items.map((item, idx) => (
                        <Fragment key={item.variantId}>
                          <Link
                            href={
                              item.product?.slug
                                ? `/products/${item.product.slug}`
                                : "/shop"
                            }
                            className="group flex flex-1 items-center gap-3 rounded-2xl border border-border bg-surface-subtle p-3 transition-colors hover:border-brand/50 hover:bg-surface sm:flex-col sm:text-center"
                          >
                            <div className="relative flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-white p-2 sm:h-28 sm:w-full">
                              {item.product?.image ? (
                                // eslint-disable-next-line @next/next/no-img-element
                                <img
                                  src={item.product.image}
                                  alt={item.product.name}
                                  className="h-full w-full object-contain transition-transform duration-300 group-hover:scale-105"
                                />
                              ) : (
                                <Package className="h-7 w-7 text-zinc-300" />
                              )}
                              <span className="absolute top-1.5 left-1.5 rounded-md bg-carbon px-1.5 py-0.5 font-mono text-[10px] font-bold text-white">
                                {item.quantity}x
                              </span>
                            </div>

                            <div className="min-w-0 flex-1 sm:w-full">
                              <p className="line-clamp-2 text-xs font-semibold text-foreground group-hover:text-brand sm:text-sm">
                                {item.product?.name ?? "Item"}
                              </p>
                              {item.variantName && (
                                <p className="mt-0.5 text-[11px] text-muted-foreground">
                                  {item.variantName}
                                </p>
                              )}
                              <p className="mt-1 font-mono text-xs font-semibold text-zinc-600">
                                Regular:{" "}
                                {formatBdt(item.unitPrice, {
                                  compactDecimals: true,
                                })}
                              </p>
                            </div>
                          </Link>

                          {idx < bundle.items.length - 1 && (
                            <div className="flex shrink-0 items-center justify-center">
                              <span className="flex h-7 w-7 items-center justify-center rounded-full border border-border bg-surface text-brand shadow-2xs">
                                <Plus className="h-4 w-4" />
                              </span>
                            </div>
                          )}
                        </Fragment>
                      ))}
                    </div>
                  </div>

                  {/* Clear Price Comparison & Action Footer */}
                  <div className="flex flex-col justify-between gap-4 border-t border-border bg-surface-subtle/60 px-6 py-5 sm:flex-row sm:items-center">
                    <div>
                      <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        <span>Regular Total:</span>
                        <span className="font-mono line-through">
                          {formatBdt(bundle.originalTotal, {
                            compactDecimals: true,
                          })}
                        </span>
                      </div>
                      <div className="mt-0.5 flex items-baseline gap-2">
                        <span className="text-xs font-semibold text-foreground">
                          Combo Price:
                        </span>
                        <span className="font-mono text-2xl font-bold text-emerald-700">
                          {formatBdt(bundle.bundlePrice, {
                            compactDecimals: true,
                          })}
                        </span>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2.5 sm:w-auto">
                      <Button
                        type="button"
                        variant="outline"
                        disabled={isBusy}
                        onClick={() => void handleBundleAction(bundle, "CART")}
                        className="bg-surface font-semibold"
                      >
                        <ShoppingCart className="h-4 w-4" />
                        {isBusy && busyState?.mode === "CART"
                          ? "Adding..."
                          : "Add to Cart"}
                      </Button>

                      <Button
                        type="button"
                        disabled={isBusy}
                        onClick={() => void handleBundleAction(bundle, "BUY")}
                        className="font-semibold"
                      >
                        <Zap className="h-4 w-4" />
                        {isBusy && busyState?.mode === "BUY"
                          ? "Opening..."
                          : "Buy Now"}
                      </Button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </StorefrontShell>
  );
}
