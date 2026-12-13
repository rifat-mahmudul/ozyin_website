"use client";

import { Eye, Flame, Package, ShoppingCart, Star, Zap } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";

import { useStore } from "@/components/providers/store-provider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { calculateDiscountPercent, cn, formatBdt } from "@/lib/utils";
import type { ProductSummary } from "@/types/api";

interface ProductCardProps {
  product: ProductSummary;
  className?: string;
}

export function ProductCard({ product, className }: ProductCardProps) {
  const router = useRouter();
  const { addToCart, openQuickView } = useStore();
  const [busyAction, setBusyAction] = useState<"CART" | "BUY" | null>(null);
  const [slideIdx, setSlideIdx] = useState(0);
  const [isHovered, setIsHovered] = useState(false);

  // Collect all unique uploaded product gallery images (plus variant images if distinct)
  const slideImages = useMemo(() => {
    const seen = new Set<string>();
    const list: Array<{ url: string; alt: string }> = [];

    for (const img of product.images) {
      if (img.mediaType === "VIDEO") continue;
      if (img.url && !seen.has(img.url)) {
        seen.add(img.url);
        list.push({ url: img.url, alt: img.altText ?? product.name });
      }
    }
    for (const v of product.variants) {
      if (v.isActive && v.image && !seen.has(v.image)) {
        seen.add(v.image);
        list.push({ url: v.image, alt: `${product.name} - ${v.name}` });
      }
    }
    return list;
  }, [product.images, product.variants, product.name]);

  // Smooth staggered auto-glide across multi-image cards (pauses cleanly when hovered)
  useEffect(() => {
    if (slideImages.length <= 1 || isHovered) return;
    const offsetMs = (product.id.charCodeAt(0) % 5) * 350;
    const intervalMs = 3400 + offsetMs;
    const timer = window.setInterval(() => {
      setSlideIdx((prev) => (prev + 1) % slideImages.length);
    }, intervalMs);
    return () => window.clearInterval(timer);
  }, [slideImages.length, isHovered, product.id]);

  const activeSlide =
    slideImages.length > 0 ? slideIdx % slideImages.length : 0;

  const defaultVariant =
    product.variants.find((v) => v.isDefault && v.isActive) ??
    product.variants.find((v) => v.isActive) ??
    product.variants[0];

  const effectivePrice = defaultVariant?.effectivePrice ?? product.minPrice;
  const compareAt = defaultVariant?.flashSale
    ? defaultVariant.price
    : (defaultVariant?.compareAtPrice ?? null);
  const discountPct = calculateDiscountPercent(effectivePrice, compareAt);
  const flashSale = defaultVariant?.flashSale ?? null;

  const handleAddToCart = async () => {
    if (!defaultVariant || !product.inStock) return;
    setBusyAction("CART");
    await addToCart({
      variantId: defaultVariant.id,
      quantity: 1,
      productName: product.name,
      openDrawer: true,
    });
    setBusyAction(null);
  };

  const handleBuyNow = async () => {
    if (!defaultVariant || !product.inStock) return;
    setBusyAction("BUY");
    const ok = await addToCart({
      variantId: defaultVariant.id,
      quantity: 1,
      productName: product.name,
      openDrawer: false,
    });
    setBusyAction(null);
    if (ok) {
      router.push("/checkout");
    }
  };

  return (
    <article
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className={cn(
        "group relative flex flex-col overflow-hidden rounded-2xl border border-border bg-surface transition-all duration-200 hover:-translate-y-0.5 hover:border-brand/50 hover:shadow-[0_14px_32px_-14px_rgba(250,81,0,0.28)] cursor-pointer",
        className,
      )}
    >
      {/* Full-Card Link Layer — clicking anywhere outside action buttons opens product details */}
      <Link
        href={`/products/${product.slug}`}
        aria-label={product.name}
        className="absolute inset-0 z-0"
      />

      {/* Smooth Multi-Image Sliding Stage */}
      <div className="relative aspect-square overflow-hidden bg-surface-subtle">
        {slideImages.length > 0 ? (
          <div
            className="flex h-full w-full transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform"
            style={{
              transform: `translate3d(-${activeSlide * 100}%, 0, 0)`,
            }}
          >
            {slideImages.map((img, idx) => (
              <div
                key={`${img.url}-${idx}`}
                className="flex h-full w-full shrink-0 items-center justify-center p-5"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={img.url}
                  alt={img.alt}
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-contain transition-transform duration-500 ease-out group-hover:scale-105"
                />
              </div>
            ))}
          </div>
        ) : (
          <div className="flex h-full w-full items-center justify-center text-zinc-300">
            <Package className="h-10 w-10" />
          </div>
        )}

        {/* Badges */}
        <div className="pointer-events-none absolute top-3 left-3 z-10 flex flex-wrap gap-1.5">
          {flashSale && (
            <Badge variant="default" className="bg-brand text-white">
              <Flame className="h-3 w-3" />
              Flash Deal
            </Badge>
          )}
          {discountPct > 0 && (
            <Badge className="border-transparent bg-carbon text-white font-mono">
              -{discountPct}%
            </Badge>
          )}
        </div>

        {/* Multi-image Indicator Pills */}
        {slideImages.length > 1 && (
          <div className="absolute bottom-3 left-3 z-20 flex items-center gap-1 rounded-full bg-carbon/55 px-2 py-1 backdrop-blur-xs">
            {slideImages.slice(0, 6).map((_, idx) => (
              <button
                key={idx}
                type="button"
                aria-label={`View image ${idx + 1}`}
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  setSlideIdx(idx);
                }}
                className={cn(
                  "h-1.5 rounded-full transition-all duration-300 cursor-pointer",
                  idx === activeSlide
                    ? "w-4 bg-brand"
                    : "w-1.5 bg-white/70 hover:bg-white",
                )}
              />
            ))}
          </div>
        )}

        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            openQuickView(product.slug);
          }}
          aria-label={`Quick view ${product.name}`}
          className="absolute right-3 bottom-3 z-20 inline-flex items-center gap-1 rounded-lg border border-border bg-surface/95 px-2.5 py-1.5 text-xs font-semibold text-foreground opacity-100 shadow-md backdrop-blur-xs transition-all hover:border-brand hover:bg-surface hover:text-brand sm:opacity-0 sm:group-hover:opacity-100 sm:focus-visible:opacity-100 cursor-pointer"
        >
          <Eye className="h-3.5 w-3.5" />
          Quick View
        </button>
      </div>

      {/* Product Info */}
      <div className="pointer-events-none flex flex-1 flex-col justify-between p-4">
        <div>
          <div className="flex items-center justify-between gap-2 text-xs">
            <span className="truncate font-medium text-muted-foreground">
              {product.brand?.name ?? product.category?.name ?? "OZYIN"}
            </span>
            {product.reviewCount > 0 && (
              <span className="inline-flex shrink-0 items-center gap-1 font-mono text-xs font-semibold text-foreground">
                <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                {Number(product.averageRating).toFixed(1)}
              </span>
            )}
          </div>

          <h3 className="mt-1.5 line-clamp-2 text-sm font-semibold leading-snug text-foreground transition-colors group-hover:text-brand">
            {product.name}
          </h3>
        </div>

        <div className="mt-4 space-y-3">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <div className="flex items-baseline gap-2">
              <span className="font-mono text-base font-bold text-foreground">
                {formatBdt(effectivePrice, { compactDecimals: true })}
              </span>
              {compareAt && Number(compareAt) > Number(effectivePrice ?? 0) && (
                <span className="font-mono text-xs text-muted-foreground line-through">
                  {formatBdt(compareAt, { compactDecimals: true })}
                </span>
              )}
            </div>

            {!product.inStock ? (
              <span className="text-[11px] font-semibold text-red-600">
                Out of Stock
              </span>
            ) : defaultVariant?.lowStockUrgency ? (
              <span className="text-[11px] font-semibold text-amber-600">
                Few Left
              </span>
            ) : null}
          </div>

          {/* Direct Action Row: Add to Cart + Buy Now */}
          <div className="pointer-events-auto relative z-10 grid grid-cols-2 gap-2">
            <Button
              type="button"
              size="sm"
              variant="outline"
              disabled={!product.inStock || !defaultVariant || busyAction !== null}
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                void handleAddToCart();
              }}
              className="w-full bg-surface px-2 text-xs font-semibold"
            >
              <ShoppingCart className="h-3.5 w-3.5" />
              {busyAction === "CART" ? "Adding..." : "Add to Cart"}
            </Button>
            <Button
              type="button"
              size="sm"
              variant={product.inStock ? "default" : "secondary"}
              disabled={!product.inStock || !defaultVariant || busyAction !== null}
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                void handleBuyNow();
              }}
              className="w-full px-2 text-xs font-semibold"
            >
              <Zap className="h-3.5 w-3.5" />
              {busyAction === "BUY" ? "Opening..." : "Buy Now"}
            </Button>
          </div>
        </div>
      </div>
    </article>
  );
}
