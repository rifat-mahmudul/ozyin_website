"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  ArrowRight,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Flame,
  Layers,
  Minus,
  Package,
  Play,
  Plus,
  ShieldCheck,
  ShoppingCart,
  Star,
  Truck,
  ZoomIn,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useEffect, useMemo, useRef, useState } from "react";

import { useStore } from "@/components/providers/store-provider";
import { CountdownTimer } from "@/components/shared/countdown-timer";
import { ProductCard } from "@/components/shared/product-card";
import { StorefrontShell } from "@/components/shared/storefront-shell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ProductDetailSkeleton } from "@/components/shared/store-skeletons";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/components/ui/toast";
import {
  calculateDiscountPercent,
  cn,
  formatBdt,
  formatDateShort,
  getErrorMessage,
} from "@/lib/utils";
import {
  checkProductReviewEligibility,
  fetchProductReviews,
  submitProductReview,
} from "@/services/account.service";
import {
  fetchProductByIdentifier,
  fetchProductRecommendations,
  trackProductView,
} from "@/services/catalog.service";
import { fetchActiveBundles } from "@/services/checkout.service";

const SAFE_HTML_TAGS = new Set([
  "P",
  "BR",
  "STRONG",
  "B",
  "EM",
  "I",
  "U",
  "S",
  "UL",
  "OL",
  "LI",
  "H2",
  "H3",
  "H4",
  "BLOCKQUOTE",
  "CODE",
  "PRE",
  "A",
  "SPAN",
  "DIV",
  "TABLE",
  "THEAD",
  "TBODY",
  "TR",
  "TH",
  "TD",
]);

function isSafeHrefUrl(rawHref: string): boolean {
  const trimmed = rawHref.trim().toLowerCase();
  return (
    trimmed.startsWith("https://") ||
    trimmed.startsWith("http://") ||
    trimmed.startsWith("mailto:") ||
    trimmed.startsWith("/") ||
    trimmed.startsWith("#")
  );
}

function sanitizeRichDescription(raw: string): string {
  if (!raw) return "";
  if (typeof DOMParser === "undefined") {
    return raw.replace(/<[^>]*>/g, "");
  }
  const doc = new DOMParser().parseFromString(raw, "text/html");
  const cleanNode = (node: Node): void => {
    const children = Array.from(node.childNodes);
    for (const child of children) {
      if (child.nodeType === Node.ELEMENT_NODE) {
        const el = child as HTMLElement;
        if (!SAFE_HTML_TAGS.has(el.tagName)) {
          if (
            el.tagName === "SCRIPT" ||
            el.tagName === "IFRAME" ||
            el.tagName === "STYLE" ||
            el.tagName === "SVG" ||
            el.tagName === "OBJECT" ||
            el.tagName === "EMBED"
          ) {
            el.remove();
            continue;
          }
          cleanNode(el);
          el.replaceWith(...Array.from(el.childNodes));
          continue;
        }
        for (const attr of Array.from(el.attributes)) {
          const name = attr.name.toLowerCase();
          if (el.tagName === "A" && name === "href" && isSafeHrefUrl(attr.value)) {
            continue;
          }
          if (el.tagName === "A" && name === "target" && attr.value === "_blank") {
            continue;
          }
          el.removeAttribute(attr.name);
        }
        if (el.tagName === "A" && el.getAttribute("target") === "_blank") {
          el.setAttribute("rel", "noopener noreferrer");
        }
        cleanNode(el);
      } else if (child.nodeType !== Node.TEXT_NODE) {
        child.remove();
      }
    }
  };
  cleanNode(doc.body);
  return doc.body.innerHTML;
}

export function ProductDetailView({ slug }: { slug: string }) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const toast = useToast();
  const {
    isAuthenticated,
    settings,
    addToCart,
    addBundleToCart,
    recordLocalRecentSlug,
  } = useStore();

  const [selectedVariantId, setSelectedVariantId] = useState<string | null>(
    null,
  );
  const [selectedMediaIdx, setSelectedMediaIdx] = useState(0);
  const [isZoomed, setIsZoomed] = useState(false);
  const [zoomOrigin, setZoomOrigin] = useState({ x: 50, y: 50 });
  const [qty, setQty] = useState(1);
  const [reviewPage, setReviewPage] = useState(1);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewTitle, setReviewTitle] = useState("");
  const [reviewComment, setReviewComment] = useState("");
  const trackedRef = useRef<string | null>(null);

  const productQuery = useQuery({
    queryKey: ["store", "product", slug],
    queryFn: () => fetchProductByIdentifier(slug),
  });

  const product = productQuery.data ?? null;

  const recsQuery = useQuery({
    queryKey: ["store", "product-recs", slug],
    queryFn: () => fetchProductRecommendations(slug, 10),
    enabled: Boolean(product),
  });

  const bundlesQuery = useQuery({
    queryKey: ["store", "bundles"],
    queryFn: fetchActiveBundles,
    enabled: Boolean(product),
  });

  const reviewsQuery = useQuery({
    queryKey: ["store", "product-reviews", product?.id, reviewPage],
    queryFn: () =>
      fetchProductReviews(product!.id, { page: reviewPage, limit: 6 }),
    enabled: Boolean(product?.id),
  });

  const eligibilityQuery = useQuery({
    queryKey: ["store", "review-eligibility", product?.id],
    queryFn: () => checkProductReviewEligibility(product!.id),
    enabled: isAuthenticated && Boolean(product?.id),
  });

  useEffect(() => {
    if (!product || trackedRef.current === product.id) return;
    trackedRef.current = product.id;
    recordLocalRecentSlug(product.slug);
    const defaultVar =
      product.variants.find((v) => v.isDefault && v.isActive) ??
      product.variants[0];
    void trackProductView(product.id, {
      variantId: defaultVar?.id,
      source: "pdp",
    }).catch(() => undefined);
  }, [product, recordLocalRecentSlug]);

  const activeVariants = useMemo(
    () => (product?.variants ?? []).filter((v) => v.isActive),
    [product],
  );

  const currentVariant =
    activeVariants.find((v) => v.id === selectedVariantId) ??
    activeVariants.find((v) => v.isDefault) ??
    activeVariants[0] ??
    null;

  const reviewMutation = useMutation({
    mutationFn: submitProductReview,
    onSuccess: () => {
      setReviewTitle("");
      setReviewComment("");
      setReviewRating(5);
      toast.success(
        "Review Submitted",
        "Your verified review is recorded and queued for moderation.",
      );
      void queryClient.invalidateQueries({
        queryKey: ["store", "product-reviews", product?.id],
      });
      void queryClient.invalidateQueries({
        queryKey: ["store", "review-eligibility", product?.id],
      });
    },
    onError: (err) => {
      toast.error("Unable to submit review", getErrorMessage(err));
    },
  });

  if (productQuery.isLoading) {
    return (
      <StorefrontShell>
        <ProductDetailSkeleton />
      </StorefrontShell>
    );
  }

  if (productQuery.isError || !product) {
    return (
      <StorefrontShell>
        <div className="mx-auto max-w-2xl px-4 py-20 text-center">
          <Package className="mx-auto h-12 w-12 text-zinc-300" />
          <h1 className="mt-4 text-xl font-bold text-foreground">
            Product Not Found
          </h1>
          <p className="mt-2 text-xs text-muted-foreground">
            This product may have been archived or removed from the catalog.
          </p>
          <Link href="/shop" className="mt-6 inline-block">
            <Button>Back to Shop</Button>
          </Link>
        </div>
      </StorefrontShell>
    );
  }

  const gallery = product.images;
  const activeMedia = (() => {
    if (selectedVariantId && currentVariant?.image && selectedMediaIdx === 0) {
      return {
        id: `var-${currentVariant.id}`,
        url: currentVariant.image,
        mediaType: "IMAGE" as const,
        altText: `${product.name} - ${currentVariant.name}`,
      };
    }
    return (
      gallery[selectedMediaIdx] ??
      (currentVariant?.image
        ? {
            id: "var-img",
            url: currentVariant.image,
            mediaType: "IMAGE" as const,
            altText: product.name,
          }
        : gallery[0])
    );
  })();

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

  const matchingBundles = (bundlesQuery.data ?? []).filter((b) =>
    b.items.some((item) =>
      product.variants.some((v) => v.id === item.variantId),
    ),
  );

  const handleAddToCart = async (redirectCheckout = false) => {
    if (!currentVariant || !currentVariant.inStock) return;
    const ok = await addToCart({
      variantId: currentVariant.id,
      quantity: qty,
      productName: product.name,
      openDrawer: !redirectCheckout,
    });
    if (ok && redirectCheckout) {
      router.push("/checkout");
    }
  };

  const handleReviewSubmit = (e: FormEvent) => {
    e.preventDefault();
    reviewMutation.mutate({
      productId: product.id,
      rating: reviewRating,
      title: reviewTitle.trim() || undefined,
      comment: reviewComment.trim(),
    });
  };

  const attrEntries = Object.entries(currentVariant?.attributes ?? {});

  return (
    <StorefrontShell
      showExploreProducts={(recsQuery.data?.similarProducts.length ?? 0) === 0}
    >
      <div className="mx-auto max-w-[1440px] space-y-10 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
        {/* Breadcrumbs */}
        <nav className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
          <Link href="/" className="hover:text-foreground">
            Home
          </Link>
          <span>/</span>
          {product.category && (
            <>
              <Link
                href={`/shop?category=${encodeURIComponent(product.category.slug)}`}
                className="hover:text-foreground"
              >
                {product.category.name}
              </Link>
              <span>/</span>
            </>
          )}
          <span className="truncate font-semibold text-foreground">
            {product.name}
          </span>
        </nav>

        {/* Top Product Stage */}
        <div className="grid gap-8 lg:grid-cols-12">
          {/* Media Gallery */}
          <div className="space-y-3 lg:col-span-6">
            <div
              onMouseEnter={() => {
                if (activeMedia?.mediaType !== "VIDEO") setIsZoomed(true);
              }}
              onMouseLeave={() => setIsZoomed(false)}
              onMouseMove={(e) => {
                if (activeMedia?.mediaType === "VIDEO") return;
                const rect = e.currentTarget.getBoundingClientRect();
                const x = Math.min(
                  100,
                  Math.max(0, ((e.clientX - rect.left) / rect.width) * 100),
                );
                const y = Math.min(
                  100,
                  Math.max(0, ((e.clientY - rect.top) / rect.height) * 100),
                );
                setZoomOrigin({ x, y });
              }}
              className={cn(
                "group/zoom relative flex aspect-square items-center justify-center overflow-hidden rounded-3xl border border-border bg-surface p-6",
                activeMedia && activeMedia.mediaType !== "VIDEO" && "cursor-zoom-in",
              )}
            >
              {activeMedia ? (
                activeMedia.mediaType === "VIDEO" ? (
                  <video
                    src={activeMedia.url}
                    controls
                    className="h-full w-full rounded-2xl object-contain"
                  />
                ) : (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={activeMedia.url}
                    alt={activeMedia.altText ?? product.name}
                    style={{
                      transformOrigin: `${zoomOrigin.x}% ${zoomOrigin.y}%`,
                    }}
                    className={cn(
                      "max-h-full w-full object-contain transition-transform duration-200 ease-out will-change-transform",
                      isZoomed ? "scale-[1.75]" : "scale-100",
                    )}
                  />
                )
              ) : (
                <Package className="h-16 w-16 text-zinc-300" />
              )}

              {discountPct > 0 && (
                <Badge className="pointer-events-none absolute top-4 left-4 bg-brand text-white font-mono">
                  -{discountPct}% OFF
                </Badge>
              )}

              {activeMedia && activeMedia.mediaType !== "VIDEO" && (
                <span className="pointer-events-none absolute right-4 bottom-4 inline-flex items-center gap-1.5 rounded-full border border-border/80 bg-surface/90 px-2.5 py-1 text-[11px] font-medium text-muted-foreground shadow-xs backdrop-blur-xs transition-opacity duration-200">
                  <ZoomIn className="h-3.5 w-3.5 text-brand" />
                  {isZoomed ? "Zoomed" : "Hover to zoom"}
                </span>
              )}
            </div>

            {gallery.length > 1 && (
              <div className="grid grid-cols-5 gap-2.5 sm:grid-cols-6">
                {gallery.map((media, idx) => (
                  <button
                    key={media.id}
                    type="button"
                    onClick={() => setSelectedMediaIdx(idx)}
                    className={cn(
                      "relative aspect-square overflow-hidden rounded-xl border bg-surface p-1.5 transition-all cursor-pointer",
                      selectedMediaIdx === idx
                        ? "border-brand ring-2 ring-brand/25"
                        : "border-border hover:border-zinc-400",
                    )}
                  >
                    {media.mediaType === "VIDEO" ? (
                      <div className="flex h-full w-full items-center justify-center bg-carbon text-white">
                        <Play className="h-5 w-5" />
                      </div>
                    ) : (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={media.url}
                        alt={media.altText ?? product.name}
                        className="h-full w-full object-contain"
                      />
                    )}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Purchase & Variant Panel */}
          <div className="space-y-5 lg:col-span-6">
            <div className="rounded-3xl border border-border bg-surface p-6 shadow-xs sm:p-7">
              <div className="flex flex-wrap items-center gap-2">
                {product.brand && (
                  <Link
                    href={`/shop?brand=${encodeURIComponent(product.brand.slug)}`}
                  >
                    <Badge variant="neutral" className="hover:border-brand">
                      {product.brand.name}
                    </Badge>
                  </Link>
                )}
                {product.category && (
                  <Badge variant="neutral">{product.category.name}</Badge>
                )}
                {product.reviewCount > 0 && (
                  <span className="inline-flex items-center gap-1 font-mono text-xs font-semibold">
                    <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                    {Number(product.averageRating).toFixed(1)} (
                    {product.reviewCount} reviews)
                  </span>
                )}
              </div>

              <h1 className="font-display mt-3 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                {product.name}
              </h1>

              {product.shortDescription && (
                <p className="mt-2 text-xs leading-relaxed text-muted-foreground sm:text-sm">
                  {product.shortDescription}
                </p>
              )}

              {/* Flash Sale Strip */}
              {currentVariant?.flashSale && (
                <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-brand/30 bg-carbon px-4 py-3 text-white">
                  <div className="flex items-center gap-2">
                    <Flame className="h-4 w-4 text-brand animate-pulse" />
                    <div>
                      <p className="text-xs font-bold">
                        {currentVariant.flashSale.flashSaleName}
                      </p>
                      <p className="text-[11px] text-zinc-400">
                        {currentVariant.flashSale.remainingCap !== null
                          ? `${currentVariant.flashSale.remainingCap} units left at flash price`
                          : "Limited flash deal active"}
                      </p>
                    </div>
                  </div>
                  <CountdownTimer
                    targetIso={currentVariant.flashSale.endsAt}
                    compact
                  />
                </div>
              )}

              {/* Price Display */}
              <div className="mt-5 flex flex-wrap items-baseline gap-3 border-y border-border py-4">
                <span className="font-mono text-3xl font-bold text-foreground">
                  {formatBdt(effectivePrice, { compactDecimals: true })}
                </span>
                {compareAt && Number(compareAt) > Number(effectivePrice ?? 0) && (
                  <span className="font-mono text-base text-muted-foreground line-through">
                    {formatBdt(compareAt, { compactDecimals: true })}
                  </span>
                )}
                {currentVariant && (
                  <span
                    className={cn(
                      "ml-auto inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold",
                      currentVariant.inStock
                        ? "bg-emerald-50 text-emerald-700"
                        : "bg-red-50 text-red-700",
                    )}
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    {currentVariant.inStock
                      ? currentVariant.inventory?.trackInventory
                        ? `${currentVariant.inventory.availableQuantity} in stock`
                        : "In Stock"
                      : "Out of Stock"}
                  </span>
                )}
              </div>

              {/* Variants */}
              {activeVariants.length > 0 && (
                <div className="mt-5 space-y-2.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-foreground">
                      Configuration / Variant
                    </span>
                    {currentVariant && (
                      <span className="font-mono text-[11px] text-muted-foreground">
                        SKU: {currentVariant.sku}
                      </span>
                    )}
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {activeVariants.map((variant) => {
                      const active = currentVariant?.id === variant.id;
                      return (
                        <button
                          key={variant.id}
                          type="button"
                          onClick={() => {
                            setSelectedVariantId(variant.id);
                            setSelectedMediaIdx(0);
                            setQty(1);
                          }}
                          className={cn(
                            "rounded-xl border px-3.5 py-2 text-xs font-semibold transition-all cursor-pointer",
                            active
                              ? "border-brand bg-brand-soft text-brand ring-1 ring-brand/30"
                              : "border-border bg-surface-subtle text-foreground hover:border-zinc-400",
                            !variant.inStock && "opacity-50",
                          )}
                        >
                          <span>{variant.name}</span>
                          <span className="ml-2 font-mono text-[11px] opacity-80">
                            {formatBdt(variant.effectivePrice, {
                              compactDecimals: true,
                            })}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Quantity & CTA Buttons */}
              <div className="mt-6 space-y-3">
                <div className="flex flex-wrap items-center gap-3">
                  <div className="inline-flex items-center rounded-xl border border-border bg-surface-subtle">
                    <button
                      type="button"
                      onClick={() => setQty((q) => Math.max(1, q - 1))}
                      aria-label="Decrease quantity"
                      className="flex h-11 w-11 items-center justify-center hover:bg-surface-muted cursor-pointer"
                    >
                      <Minus className="h-4 w-4" />
                    </button>
                    <span className="w-10 text-center font-mono text-sm font-bold">
                      {qty}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setQty((q) => Math.min(maxAllowed, q + 1))
                      }
                      aria-label="Increase quantity"
                      className="flex h-11 w-11 items-center justify-center hover:bg-surface-muted cursor-pointer"
                    >
                      <Plus className="h-4 w-4" />
                    </button>
                  </div>

                  <Button
                    type="button"
                    size="lg"
                    className="h-11 flex-1"
                    disabled={!currentVariant?.inStock}
                    onClick={() => void handleAddToCart(false)}
                  >
                    <ShoppingCart className="h-4 w-4" />
                    Add to Cart
                  </Button>

                  <Button
                    type="button"
                    size="lg"
                    variant="secondary"
                    className="h-11 bg-carbon text-white hover:bg-carbon-elevated"
                    disabled={!currentVariant?.inStock}
                    onClick={() => void handleAddToCart(true)}
                  >
                    Buy Now
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </div>

                {currentVariant?.lowStockUrgency && currentVariant.inStock && (
                  <p className="text-xs font-semibold text-amber-700">
                    High demand — limited units remaining in stock!
                  </p>
                )}
              </div>

              {/* Trust Badges */}
              <div className="mt-6 grid grid-cols-2 gap-3 border-t border-border pt-5 text-xs">
                <div className="flex items-start gap-2.5">
                  <Truck className="mt-0.5 h-4 w-4 shrink-0 text-brand" />
                  <div>
                    <p className="font-semibold text-foreground">
                      Fast Bangladesh Delivery
                    </p>
                    <p className="text-[11px] text-muted-foreground">
                      Inside Dhaka{" "}
                      {formatBdt(settings?.insideDhakaDeliveryCharge ?? 60, {
                        compactDecimals: true,
                      })}{" "}
                      • Outside{" "}
                      {formatBdt(settings?.outsideDhakaDeliveryCharge ?? 120, {
                        compactDecimals: true,
                      })}
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-2.5">
                  <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                  <div>
                    <p className="font-semibold text-foreground">
                      Safe OTP Checkout
                    </p>
                    <p className="text-[11px] text-muted-foreground">
                      bKash, Nagad &amp; Cash on Delivery
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Active Bundles Containing This Product */}
            {matchingBundles.length > 0 && (
              <div className="space-y-3 rounded-3xl border border-emerald-200 bg-emerald-50/60 p-5">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-800">
                    <Layers className="h-4 w-4 text-emerald-600" />
                    Save More With a Bundle
                  </span>
                </div>
                {matchingBundles.map((bundle) => (
                  <div
                    key={bundle.id}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-emerald-200 bg-surface p-4"
                  >
                    <div>
                      <p className="text-sm font-bold text-foreground">
                        {bundle.name}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        Bundle price{" "}
                        <span className="font-mono font-bold text-emerald-700">
                          {formatBdt(bundle.bundlePrice, {
                            compactDecimals: true,
                          })}
                        </span>{" "}
                        (Save{" "}
                        {formatBdt(bundle.estimatedSavings, {
                          compactDecimals: true,
                        })}
                        )
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={() => void addBundleToCart(bundle)}
                      >
                        Add to Cart
                      </Button>
                      <Button
                        type="button"
                        size="sm"
                        onClick={async () => {
                          const ok = await addBundleToCart(bundle, {
                            openDrawer: false,
                          });
                          if (ok) router.push("/checkout");
                        }}
                      >
                        Buy Now
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Specifications + Description */}
        {(product.description || attrEntries.length > 0) && (
          <section className="grid gap-6 rounded-3xl border border-border bg-surface p-6 sm:p-8 lg:grid-cols-12">
            {product.description && (
              <div
                className={cn(
                  "space-y-3",
                  attrEntries.length > 0 ? "lg:col-span-7" : "lg:col-span-12",
                )}
              >
                <h2 className="text-lg font-bold text-foreground">
                  Product Overview &amp; Highlights
                </h2>
                <div
                  className="prose prose-sm max-w-none text-xs leading-relaxed text-zinc-700 sm:text-sm"
                  dangerouslySetInnerHTML={{
                    __html: sanitizeRichDescription(product.description),
                  }}
                />
              </div>
            )}

            {attrEntries.length > 0 && (
              <div className="space-y-3 lg:col-span-5">
                <h2 className="text-lg font-bold text-foreground">
                  Technical Specifications
                </h2>
                <div className="divide-y divide-border overflow-hidden rounded-2xl border border-border bg-surface-subtle text-xs">
                  {attrEntries.map(([k, v]) => (
                    <div
                      key={k}
                      className="flex items-center justify-between px-4 py-2.5"
                    >
                      <span className="font-medium capitalize text-muted-foreground">
                        {k}
                      </span>
                      <span className="font-mono font-semibold text-foreground">
                        {String(v)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </section>
        )}

        {/* Related Products & Frequently Bought Together (Merchandising Algorithm) */}
        {(recsQuery.data?.similarProducts.length ?? 0) > 0 && (
          <section className="space-y-4">
            <div className="flex items-center justify-between gap-4">
              <h2 className="text-xl font-bold text-foreground">
                Related Products
              </h2>
              {product.category && (
                <Link
                  href={`/shop?category=${encodeURIComponent(product.category.slug)}`}
                  className="text-xs font-semibold text-brand hover:underline"
                >
                  More in {product.category.name} →
                </Link>
              )}
            </div>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-5">
              {recsQuery.data!.similarProducts.slice(0, 10).map((item) => (
                <ProductCard key={item.id} product={item} />
              ))}
            </div>
          </section>
        )}

        {(recsQuery.data?.frequentlyBoughtTogether.length ?? 0) > 0 && (
          <section className="space-y-4">
            <h2 className="text-xl font-bold text-foreground">
              Frequently Bought Together
            </h2>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-5">
              {recsQuery.data!.frequentlyBoughtTogether
                .slice(0, 5)
                .map((item) => (
                  <ProductCard key={item.id} product={item} />
                ))}
            </div>
          </section>
        )}

        {/* Verified Reviews Section — hidden until approved reviews exist or current buyer is eligible to review */}
        {((reviewsQuery.data?.reviews.length ?? 0) > 0 ||
          Boolean(isAuthenticated && eligibilityQuery.data?.eligible)) && (
          <section
            id="reviews"
            className="grid gap-6 rounded-3xl border border-border bg-surface p-6 sm:p-8 lg:grid-cols-12"
          >
            <div
              className={cn(
                "space-y-5",
                (reviewsQuery.data?.reviews.length ?? 0) > 0
                  ? "lg:col-span-4"
                  : "lg:col-span-12 lg:max-w-xl",
              )}
            >
              <div>
                <h2 className="text-xl font-bold text-foreground">
                  Verified Customer Reviews
                </h2>
                <p className="mt-1 text-xs text-muted-foreground">
                  Only customers with delivered orders can leave reviews.
                </p>
              </div>

              {(reviewsQuery.data?.reviews.length ?? 0) > 0 &&
                reviewsQuery.data && (
                  <div className="rounded-2xl border border-border bg-surface-subtle p-4">
                    <div className="flex items-baseline gap-2">
                      <span className="font-mono text-3xl font-bold text-foreground">
                        {reviewsQuery.data.summary.averageRating.toFixed(1)}
                      </span>
                      <span className="text-xs text-muted-foreground">
                        / 5.0 ({reviewsQuery.data.summary.reviewCount} reviews)
                      </span>
                    </div>

                    <div className="mt-3 space-y-1.5">
                      {([5, 4, 3, 2, 1] as const).map((star) => {
                        const count =
                          reviewsQuery.data!.summary.breakdown[star] ?? 0;
                        const pct =
                          reviewsQuery.data!.summary.reviewCount > 0
                            ? Math.round(
                                (count /
                                  reviewsQuery.data!.summary.reviewCount) *
                                  100,
                              )
                            : 0;
                        return (
                          <div
                            key={star}
                            className="flex items-center gap-2 text-xs"
                          >
                            <span className="w-6 font-mono font-semibold">
                              {star}★
                            </span>
                            <div className="h-2 flex-1 overflow-hidden rounded-full bg-surface-muted">
                              <div
                                className="h-full rounded-full bg-amber-400"
                                style={{ width: `${pct}%` }}
                              />
                            </div>
                            <span className="w-7 text-right font-mono text-[11px] text-muted-foreground">
                              {count}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

              {/* Write Review Box — visible only when authenticated with a delivered, unreviewed order */}
              {isAuthenticated && eligibilityQuery.data?.eligible ? (
                <form
                  onSubmit={handleReviewSubmit}
                  className="space-y-3 rounded-2xl border border-border bg-surface-subtle p-4"
                >
                  <p className="text-xs font-bold text-foreground">
                    Write a Verified Review
                  </p>
                  <div className="flex items-center gap-1.5">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setReviewRating(star)}
                        className="cursor-pointer p-0.5"
                        aria-label={`Rate ${star} stars`}
                      >
                        <Star
                          className={cn(
                            "h-5 w-5",
                            star <= reviewRating
                              ? "fill-amber-400 text-amber-400"
                              : "text-zinc-300",
                          )}
                        />
                      </button>
                    ))}
                  </div>
                  <Input
                    placeholder="Headline (optional)"
                    value={reviewTitle}
                    onChange={(e) => setReviewTitle(e.target.value)}
                  />
                  <Textarea
                    required
                    minLength={4}
                    rows={3}
                    placeholder="Share build quality, delivery experience, and real-world performance..."
                    value={reviewComment}
                    onChange={(e) => setReviewComment(e.target.value)}
                  />
                  <Button
                    type="submit"
                    size="sm"
                    className="w-full"
                    disabled={reviewMutation.isPending}
                  >
                    {reviewMutation.isPending ? "Submitting..." : "Post Review"}
                  </Button>
                </form>
              ) : isAuthenticated && eligibilityQuery.data?.alreadyReviewed ? (
                <div className="flex items-start gap-2.5 rounded-2xl border border-emerald-500/25 bg-emerald-500/5 p-4 text-xs text-emerald-700 dark:text-emerald-300">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>
                    Thank you! You have already submitted a verified review for
                    this product.
                  </span>
                </div>
              ) : null}
            </div>

            {(reviewsQuery.data?.reviews.length ?? 0) > 0 && (
              <div className="space-y-4 lg:col-span-8">
                <div className="space-y-3">
                  {reviewsQuery.data!.reviews.map((rev) => (
                    <article
                      key={rev.id}
                      className="rounded-2xl border border-border bg-surface-subtle p-4"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold text-foreground">
                            {rev.user.name}
                          </span>
                          {rev.isVerifiedPurchase && (
                            <Badge variant="success" className="text-[10px]">
                              <CheckCircle2 className="h-3 w-3" />
                              Verified Purchase
                            </Badge>
                          )}
                        </div>
                        <span className="text-[11px] text-muted-foreground">
                          {formatDateShort(rev.createdAt)}
                        </span>
                      </div>

                      <div className="mt-1.5 flex items-center gap-1">
                        {Array.from({ length: rev.rating }).map((_, idx) => (
                          <Star
                            key={idx}
                            className="h-3.5 w-3.5 fill-amber-400 text-amber-400"
                          />
                        ))}
                      </div>

                      {rev.title && (
                        <p className="mt-2 text-xs font-bold text-foreground">
                          {rev.title}
                        </p>
                      )}
                      <p className="mt-1 text-xs leading-relaxed text-zinc-700">
                        {rev.comment}
                      </p>

                      {rev.adminReply && (
                        <div className="mt-3 rounded-xl border border-border bg-surface p-3 text-xs">
                          <p className="font-bold text-brand">
                            OZYIN Official Response
                          </p>
                          <p className="mt-0.5 text-zinc-700">
                            {rev.adminReply}
                          </p>
                        </div>
                      )}
                    </article>
                  ))}
                </div>

                {reviewsQuery.data!.meta.totalPages > 1 && (
                  <div className="flex items-center justify-end gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      disabled={reviewPage <= 1}
                      onClick={() => setReviewPage((p) => p - 1)}
                    >
                      <ChevronLeft className="h-4 w-4" />
                    </Button>
                    <span className="font-mono text-xs">
                      {reviewPage} / {reviewsQuery.data!.meta.totalPages}
                    </span>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      disabled={
                        reviewPage >= reviewsQuery.data!.meta.totalPages
                      }
                      onClick={() => setReviewPage((p) => p + 1)}
                    >
                      <ChevronRight className="h-4 w-4" />
                    </Button>
                  </div>
                )}
              </div>
            )}
          </section>
        )}
      </div>
    </StorefrontShell>
  );
}
