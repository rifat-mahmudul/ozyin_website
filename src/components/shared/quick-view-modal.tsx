"use client";

import { useQuery } from "@tanstack/react-query";
import {
  ArrowRight,
  CheckCircle2,
  Flame,
  Minus,
  Package,
  Plus,
  ShoppingCart,
  Star,
  Zap,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { useStore } from "@/components/providers/store-provider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { calculateDiscountPercent, cn, formatBdt } from "@/lib/utils";
import { fetchProductByIdentifier } from "@/services/catalog.service";

function QuickViewContent({
  slug,
  onClose,
}: {
  slug: string;
  onClose: () => void;
}) {
  const router = useRouter();
  const { addToCart, settings } = useStore();
  const [selectedVariantId, setSelectedVariantId] = useState<string | null>(
    null,
  );
  const [qty, setQty] = useState(1);
  const [busyAction, setBusyAction] = useState<"CART" | "BUY" | null>(null);

  const productQuery = useQuery({
    queryKey: ["store", "quick-view", slug],
    queryFn: () => fetchProductByIdentifier(slug),
  });

  if (productQuery.isLoading) {
    return (
      <div className="grid gap-6 sm:grid-cols-2">
        <Skeleton className="aspect-square rounded-xl" />
        <div className="space-y-3">
          <Skeleton className="h-5 w-3/4 rounded" />
          <Skeleton className="h-7 w-1/2 rounded" />
          <Skeleton className="h-20 w-full rounded" />
          <Skeleton className="h-10 w-full rounded" />
        </div>
      </div>
    );
  }

  if (productQuery.isError || !productQuery.data) {
    return (
      <div className="py-8 text-center text-sm text-muted-foreground">
        Unable to load product preview.{" "}
        <Link
          href={`/products/${slug}`}
          onClick={onClose}
          className="font-semibold text-brand hover:underline"
        >
          Open product page
        </Link>
      </div>
    );
  }

  const product = productQuery.data;
  const activeVariants = product.variants.filter((v) => v.isActive);
  const currentVariant =
    activeVariants.find((v) => v.id === selectedVariantId) ??
    activeVariants.find((v) => v.isDefault) ??
    activeVariants[0];

  const primaryImg =
    (currentVariant?.image
      ? { url: currentVariant.image, altText: product.name }
      : null) ??
    product.images.find((i) => i.isPrimary) ??
    product.images[0];

  const effectivePrice = currentVariant?.effectivePrice ?? product.minPrice;
  const compareAt = currentVariant?.flashSale
    ? currentVariant.price
    : (currentVariant?.compareAtPrice ?? null);
  const discountPct = calculateDiscountPercent(effectivePrice, compareAt);

  const availableQty = currentVariant?.inventory?.trackInventory
    ? currentVariant.inventory.allowBackorder
      ? (settings?.maxOrderQuantity ?? 10)
      : currentVariant.inventory.availableQuantity
    : (settings?.maxOrderQuantity ?? 10);

  const maxAllowed = Math.max(
    1,
    Math.min(
      availableQty,
      currentVariant?.flashSale?.maxQtyPerOrder ??
        settings?.maxOrderQuantity ??
        10,
      settings?.maxOrderQuantity ?? 10,
    ),
  );

  const handleAction = async (mode: "CART" | "BUY") => {
    if (!currentVariant || !currentVariant.inStock) return;
    setBusyAction(mode);
    const ok = await addToCart({
      variantId: currentVariant.id,
      quantity: qty,
      productName: product.name,
      openDrawer: mode === "CART",
    });
    setBusyAction(null);
    if (ok) {
      onClose();
      if (mode === "BUY") {
        router.push("/checkout");
      }
    }
  };

  return (
    <div className="grid gap-6 sm:grid-cols-2">
      <div className="flex aspect-square items-center justify-center overflow-hidden rounded-xl border border-border bg-surface-subtle p-4">
        {primaryImg ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={primaryImg.url}
            alt={primaryImg.altText ?? product.name}
            className="h-full w-full object-contain"
          />
        ) : (
          <Package className="h-12 w-12 text-zinc-300" />
        )}
      </div>

      <div className="flex flex-col justify-between space-y-4">
        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            {product.brand && (
              <Badge variant="neutral">{product.brand.name}</Badge>
            )}
            {currentVariant?.flashSale && (
              <Badge variant="default">
                <Flame className="h-3 w-3" />
                {currentVariant.flashSale.flashSaleName}
              </Badge>
            )}
            {product.reviewCount > 0 && (
              <span className="inline-flex items-center gap-1 font-mono text-xs font-semibold">
                <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                {Number(product.averageRating).toFixed(1)} ({product.reviewCount})
              </span>
            )}
          </div>

          <h3 className="text-lg font-bold tracking-tight text-foreground">
            {product.name}
          </h3>

          <div className="flex items-baseline gap-2.5">
            <span className="font-mono text-xl font-bold text-brand">
              {formatBdt(effectivePrice, { compactDecimals: true })}
            </span>
            {compareAt && Number(compareAt) > Number(effectivePrice ?? 0) && (
              <>
                <span className="font-mono text-sm text-muted-foreground line-through">
                  {formatBdt(compareAt, { compactDecimals: true })}
                </span>
                {discountPct > 0 && (
                  <Badge variant="success" className="font-mono">
                    -{discountPct}%
                  </Badge>
                )}
              </>
            )}
          </div>

          {product.shortDescription && (
            <p className="text-xs leading-relaxed text-muted-foreground">
              {product.shortDescription}
            </p>
          )}

          {activeVariants.length > 0 && (
            <div className="space-y-1.5">
              <p className="text-xs font-semibold text-foreground">
                Select Option
              </p>
              <div className="flex flex-wrap gap-2">
                {activeVariants.map((variant) => {
                  const isSelected = currentVariant?.id === variant.id;
                  return (
                    <button
                      key={variant.id}
                      type="button"
                      onClick={() => {
                        setSelectedVariantId(variant.id);
                        setQty(1);
                      }}
                      className={cn(
                        "rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors cursor-pointer",
                        isSelected
                          ? "border-brand bg-brand-soft text-brand font-semibold"
                          : "border-border bg-surface text-foreground hover:bg-surface-muted",
                        !variant.inStock && "opacity-50",
                      )}
                    >
                      {variant.name}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {currentVariant && (
            <div className="flex items-center gap-2 text-xs">
              <CheckCircle2
                className={cn(
                  "h-3.5 w-3.5",
                  currentVariant.inStock ? "text-emerald-600" : "text-red-500",
                )}
              />
              <span
                className={cn(
                  "font-semibold",
                  currentVariant.inStock ? "text-emerald-700" : "text-red-600",
                )}
              >
                {currentVariant.inStock
                  ? currentVariant.inventory?.trackInventory
                    ? `${currentVariant.inventory.availableQuantity} in stock`
                    : "In Stock"
                  : "Out of stock"}
              </span>
            </div>
          )}
        </div>

        <div className="space-y-3 border-t border-border pt-4">
          <div className="flex items-center gap-3">
            <span className="text-xs font-semibold text-muted-foreground">
              Qty:
            </span>
            <div className="inline-flex items-center rounded-xl border border-border bg-surface-subtle">
              <button
                type="button"
                onClick={() => setQty((q) => Math.max(1, q - 1))}
                aria-label="Decrease quantity"
                className="flex h-9 w-9 items-center justify-center hover:bg-surface-muted cursor-pointer"
              >
                <Minus className="h-3.5 w-3.5" />
              </button>
              <span className="w-8 text-center font-mono text-sm font-semibold">
                {qty}
              </span>
              <button
                type="button"
                onClick={() => setQty((q) => Math.min(maxAllowed, q + 1))}
                aria-label="Increase quantity"
                className="flex h-9 w-9 items-center justify-center hover:bg-surface-muted cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <Button
              type="button"
              variant="outline"
              className="h-10 font-semibold"
              disabled={!currentVariant?.inStock || busyAction !== null}
              onClick={() => void handleAction("CART")}
            >
              <ShoppingCart className="h-4 w-4" />
              {busyAction === "CART" ? "Adding..." : "Add to Cart"}
            </Button>

            <Button
              type="button"
              className="h-10 font-semibold"
              disabled={!currentVariant?.inStock || busyAction !== null}
              onClick={() => void handleAction("BUY")}
            >
              <Zap className="h-4 w-4" />
              {busyAction === "BUY" ? "Opening..." : "Buy Now"}
            </Button>
          </div>

          <Link
            href={`/products/${product.slug}`}
            onClick={onClose}
            className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg py-1.5 text-xs font-semibold text-brand hover:bg-brand-soft"
          >
            View Full Product Details
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </div>
  );
}

export function QuickViewModal() {
  const { quickViewSlug, closeQuickView } = useStore();

  return (
    <Dialog
      open={Boolean(quickViewSlug)}
      onClose={closeQuickView}
      title="Quick Preview"
      description="Pick an option and add to cart or buy immediately"
      className="max-w-2xl"
    >
      {quickViewSlug && (
        <QuickViewContent
          key={quickViewSlug}
          slug={quickViewSlug}
          onClose={closeQuickView}
        />
      )}
    </Dialog>
  );
}
