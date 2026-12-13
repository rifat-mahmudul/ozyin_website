"use client";

import { useQuery } from "@tanstack/react-query";
import { Flame, ShoppingCart, Zap } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { useStore } from "@/components/providers/store-provider";
import { CountdownTimer } from "@/components/shared/countdown-timer";
import { ProductCardSkeleton } from "@/components/shared/store-skeletons";
import { StorefrontShell } from "@/components/shared/storefront-shell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatBdt } from "@/lib/utils";
import { fetchActiveFlashSales } from "@/services/checkout.service";

export function FlashSalesHub() {
  const router = useRouter();
  const { addToCart } = useStore();
  const [busyState, setBusyState] = useState<{
    id: string;
    mode: "CART" | "BUY";
  } | null>(null);

  const flashQuery = useQuery({
    queryKey: ["store", "flash-sales"],
    queryFn: fetchActiveFlashSales,
  });

  const flashSales = flashQuery.data ?? [];

  const handleDealAction = async (
    variantId: string,
    name: string,
    mode: "CART" | "BUY",
  ) => {
    setBusyState({ id: variantId, mode });
    const ok = await addToCart({
      variantId,
      quantity: 1,
      productName: name,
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
        <div className="relative overflow-hidden rounded-3xl border border-white/10 bg-carbon p-7 text-white sm:p-10">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-20 right-10 h-60 w-60 rounded-full bg-brand/30 blur-3xl"
          />
          <Badge className="bg-brand text-white">
            <Flame className="h-3.5 w-3.5" />
            Limited Time Offers
          </Badge>
          <h1 className="font-display mt-3 text-2xl font-bold tracking-tight sm:text-4xl">
            Flash Deals
          </h1>
          <p className="mt-2 max-w-2xl text-xs text-zinc-400 sm:text-sm">
            Grab short-window discounts on popular tech gear before the timer hits zero.
          </p>
        </div>

        {flashQuery.isLoading ? (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-border bg-surface p-5">
              <div className="space-y-2">
                <div className="h-6 w-48 animate-pulse rounded bg-surface-muted" />
                <div className="h-4 w-72 animate-pulse rounded bg-surface-muted" />
              </div>
              <div className="h-10 w-44 animate-pulse rounded-xl bg-surface-muted" />
            </div>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-5">
              {Array.from({ length: 10 }).map((_, i) => (
                <ProductCardSkeleton key={i} />
              ))}
            </div>
          </div>
        ) : flashSales.length === 0 ? (
          <div className="rounded-3xl border border-border bg-surface py-16 text-center">
            <Zap className="mx-auto h-10 w-10 text-zinc-300" />
            <h2 className="mt-3 text-base font-bold text-foreground">
              No flash deals running right now
            </h2>
            <p className="mt-1 text-xs text-muted-foreground">
              Check back soon or browse our regular catalog for great deals.
            </p>
            <Link href="/shop" className="mt-5 inline-block">
              <Button size="sm">Shop All Products</Button>
            </Link>
          </div>
        ) : (
          flashSales.map((sale) => (
            <section key={sale.id} className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-border bg-surface p-5">
                <div>
                  <div className="flex items-center gap-2">
                    <Badge variant="default">
                      <Flame className="h-3 w-3" />
                      {sale.runtimeStatus}
                    </Badge>
                    <h2 className="text-lg font-bold text-foreground">
                      {sale.name}
                    </h2>
                  </div>
                  {(sale.bannerText || sale.description) && (
                    <p className="mt-1 text-xs text-muted-foreground">
                      {sale.bannerText ?? sale.description}
                    </p>
                  )}
                </div>

                <div className="flex items-center gap-3">
                  <span className="text-xs font-semibold text-muted-foreground">
                    Ends in
                  </span>
                  <CountdownTimer targetIso={sale.endsAt} />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-5">
                {sale.items.map((item) => {
                  const totalCap =
                    item.stockCap ?? item.availableStock + item.soldCount;
                  const pct =
                    totalCap > 0
                      ? Math.min(
                          100,
                          Math.round((item.soldCount / totalCap) * 100),
                        )
                      : 0;
                  const isBusy = busyState?.id === item.variantId;

                  return (
                    <article
                      key={item.id}
                      className="group relative flex flex-col justify-between rounded-2xl border border-border bg-surface p-4 transition-all hover:-translate-y-0.5 hover:border-brand/40 hover:shadow-md cursor-pointer"
                    >
                      <Link
                        href={`/products/${item.product.slug}`}
                        aria-label={item.product.name}
                        className="absolute inset-0 z-0"
                      />

                      <div>
                        <div className="flex items-center justify-between">
                          <Badge variant="default" className="font-mono">
                            -{item.discountPercent}%
                          </Badge>
                          <span className="font-mono text-[11px] text-muted-foreground">
                            {item.remainingCap !== null
                              ? `${item.remainingCap} left`
                              : `${item.availableStock} left`}
                          </span>
                        </div>

                        <div className="mt-3 flex aspect-square items-center justify-center rounded-xl bg-surface-subtle p-4">
                          {item.product.image ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={item.product.image}
                              alt={item.product.name}
                              className="max-h-full w-full object-contain transition-transform duration-300 group-hover:scale-105"
                            />
                          ) : (
                            <Zap className="h-8 w-8 text-zinc-300" />
                          )}
                        </div>

                        <h3 className="mt-3 line-clamp-2 text-sm font-bold text-foreground group-hover:text-brand">
                          {item.product.name}
                        </h3>
                        <p className="mt-0.5 text-xs text-muted-foreground">
                          {item.variantName}
                        </p>
                      </div>

                      <div className="mt-4 space-y-2.5">
                        <div className="flex items-baseline gap-2">
                          <span className="font-mono text-lg font-bold text-brand">
                            {formatBdt(item.salePrice, {
                              compactDecimals: true,
                            })}
                          </span>
                          <span className="font-mono text-xs text-muted-foreground line-through">
                            {formatBdt(item.regularPrice, {
                              compactDecimals: true,
                            })}
                          </span>
                        </div>

                        <div className="h-1.5 w-full overflow-hidden rounded-full bg-surface-muted">
                          <div
                            className="h-full rounded-full bg-brand"
                            style={{ width: `${Math.max(10, pct)}%` }}
                          />
                        </div>

                        <div className="relative z-10 grid grid-cols-2 gap-2 pt-1">
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            disabled={item.availableStock <= 0 || isBusy}
                            onClick={(e) => {
                              e.preventDefault();
                              e.stopPropagation();
                              void handleDealAction(
                                item.variantId,
                                item.product.name,
                                "CART",
                              );
                            }}
                            className="bg-surface px-2 text-xs font-semibold"
                          >
                            <ShoppingCart className="h-3.5 w-3.5" />
                            {item.availableStock > 0
                              ? isBusy && busyState?.mode === "CART"
                                ? "..."
                                : "Add to Cart"
                              : "Sold Out"}
                          </Button>
                          <Button
                            type="button"
                            size="sm"
                            disabled={item.availableStock <= 0 || isBusy}
                            onClick={(e) => {
                              e.preventDefault();
                              e.stopPropagation();
                              void handleDealAction(
                                item.variantId,
                                item.product.name,
                                "BUY",
                              );
                            }}
                            className="px-2 text-xs font-semibold"
                          >
                            <Zap className="h-3.5 w-3.5" />
                            {item.availableStock > 0
                              ? isBusy && busyState?.mode === "BUY"
                                ? "..."
                                : "Buy Now"
                              : "Sold Out"}
                          </Button>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            </section>
          ))
        )}
      </div>
    </StorefrontShell>
  );
}
