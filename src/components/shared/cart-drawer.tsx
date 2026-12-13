"use client";

import {
  ArrowRight,
  Flame,
  Layers,
  Minus,
  Package,
  Plus,
  ShoppingBag,
  Sparkles,
  Tag,
  Trash2,
  X,
} from "lucide-react";
import Link from "next/link";
import { FormEvent, useEffect, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";

import { useStore } from "@/components/providers/store-provider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/components/ui/toast";
import { formatBdt, getErrorMessage } from "@/lib/utils";
import { validateCoupon } from "@/services/checkout.service";

export function CartDrawer() {
  const {
    cart,
    cartOpen,
    closeCart,
    isCartMutating,
    updateCartQty,
    removeItemFromCart,
    emptyCart,
    addToCart,
  } = useStore();
  const toast = useToast();

  const [couponInput, setCouponInput] = useState("");
  const [couponLoading, setCouponLoading] = useState(false);
  const [validatedCoupon, setValidatedCoupon] = useState<{
    code: string;
    discountAmount: string;
  } | null>(null);

  const isClient = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );

  useEffect(() => {
    if (!cartOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeCart();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [cartOpen, closeCart]);

  if (!cartOpen || !isClient) return null;

  const items = cart?.items ?? [];
  const subtotalNum = Number(cart?.subtotal ?? 0);

  const handleTestCoupon = async (e: FormEvent) => {
    e.preventDefault();
    const code = couponInput.trim().toUpperCase();
    if (code.length < 3) return;
    setCouponLoading(true);
    try {
      const res = await validateCoupon({ code, subtotal: subtotalNum });
      setValidatedCoupon({
        code: res.coupon.code,
        discountAmount: res.discountAmount,
      });
      toast.success(
        `Promo code ${res.coupon.code} applied`,
        `You save ${formatBdt(res.discountAmount)}`,
      );
    } catch (err) {
      setValidatedCoupon(null);
      toast.error("Invalid promo code", getErrorMessage(err));
    } finally {
      setCouponLoading(false);
    }
  };

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label="Shopping Cart"
    >
      <div
        className="fixed inset-0 bg-carbon/60 backdrop-blur-xs"
        onClick={closeCart}
      />

      <aside className="animate-drawer-in relative z-10 flex h-full w-full max-w-md flex-col border-l border-border bg-surface shadow-2xl">
        {/* Drawer Header */}
        <div className="flex items-center justify-between border-b border-border px-5 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-soft text-brand">
              <ShoppingBag className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-foreground">
                Shopping Cart ({cart?.itemCount ?? 0})
              </h2>
              <p className="text-[11px] text-muted-foreground">
                Ready for fast checkout
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {items.length > 0 && (
              <button
                type="button"
                disabled={isCartMutating}
                onClick={() => void emptyCart()}
                className="rounded-lg px-2 py-1 text-[11px] font-medium text-muted-foreground hover:bg-red-50 hover:text-red-600 cursor-pointer"
              >
                Clear Cart
              </button>
            )}
            <button
              type="button"
              onClick={closeCart}
              aria-label="Close cart"
              className="rounded-lg p-1.5 text-zinc-400 hover:bg-surface-muted hover:text-foreground cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Items */}
        <div className="flex-1 space-y-4 overflow-y-auto px-5 py-4">
          {items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center py-12 text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-surface-muted text-zinc-400">
                <ShoppingBag className="h-6 w-6" />
              </div>
              <p className="mt-4 text-sm font-semibold text-foreground">
                Your cart is empty
              </p>
              <p className="mt-1 max-w-xs text-xs text-muted-foreground">
                Browse phones, laptops, watches, audio gear, and deals.
              </p>
              <Link href="/shop" onClick={closeCart} className="mt-5">
                <Button size="sm">
                  Start Shopping
                  <ArrowRight className="h-3.5 w-3.5" />
                </Button>
              </Link>
            </div>
          ) : (
            <>
              {cart?.appliedBundle && (
                <div className="flex items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs">
                  <div className="flex items-center gap-2 text-emerald-800">
                    <Layers className="h-4 w-4 text-emerald-600" />
                    <div>
                      <p className="font-semibold">{cart.appliedBundle.name}</p>
                      <p className="text-[11px] text-emerald-700">
                        Combo savings applied
                      </p>
                    </div>
                  </div>
                  <span className="font-mono font-bold text-emerald-700">
                    -{formatBdt(cart.appliedBundle.discountAmount, { compactDecimals: true })}
                  </span>
                </div>
              )}

              <div className="divide-y divide-border rounded-xl border border-border bg-surface">
                {items.map((item) => (
                  <div key={item.id} className="flex gap-3 p-3.5">
                    <Link
                      href={`/products/${item.product.slug}`}
                      onClick={closeCart}
                      className="h-18 w-18 shrink-0 overflow-hidden rounded-xl border border-border bg-surface-muted"
                    >
                      {item.image ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={item.image}
                          alt={item.product.name}
                          className="h-full w-full object-contain p-1"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center text-zinc-400">
                          <Package className="h-5 w-5" />
                        </div>
                      )}
                    </Link>

                    <div className="flex min-w-0 flex-1 flex-col justify-between">
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <Link
                            href={`/products/${item.product.slug}`}
                            onClick={closeCart}
                            className="line-clamp-1 text-xs font-semibold text-foreground hover:text-brand"
                          >
                            {item.product.name}
                          </Link>
                          <button
                            type="button"
                            disabled={isCartMutating}
                            onClick={() => void removeItemFromCart(item.variantId)}
                            aria-label="Remove item"
                            className="shrink-0 text-zinc-400 hover:text-red-600 cursor-pointer"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                        <p className="text-[11px] text-muted-foreground">
                          {item.variantName}
                        </p>
                        {item.flashSaleName && (
                          <Badge variant="default" className="mt-1 px-1.5 py-0 text-[10px]">
                            <Flame className="h-2.5 w-2.5" />
                            Flash Deal
                          </Badge>
                        )}
                        {!item.isAvailable && (
                          <p className="mt-1 text-[11px] font-semibold text-red-600">
                            Only {item.availableQuantity} left in stock
                          </p>
                        )}
                      </div>

                      <div className="mt-2 flex items-center justify-between">
                        <div className="inline-flex items-center rounded-lg border border-border bg-surface-subtle">
                          <button
                            type="button"
                            disabled={isCartMutating}
                            onClick={() =>
                              void updateCartQty(item.variantId, item.quantity - 1)
                            }
                            aria-label="Decrease quantity"
                            className="flex h-7 w-7 items-center justify-center text-foreground hover:bg-surface-muted cursor-pointer"
                          >
                            <Minus className="h-3 w-3" />
                          </button>
                          <span className="w-7 text-center font-mono text-xs font-semibold">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            disabled={isCartMutating || item.quantity >= 50}
                            onClick={() =>
                              void updateCartQty(item.variantId, item.quantity + 1)
                            }
                            aria-label="Increase quantity"
                            className="flex h-7 w-7 items-center justify-center text-foreground hover:bg-surface-muted cursor-pointer"
                          >
                            <Plus className="h-3 w-3" />
                          </button>
                        </div>

                        <div className="text-right">
                          <p className="font-mono text-xs font-bold text-foreground">
                            {formatBdt(item.lineTotal, { compactDecimals: true })}
                          </p>
                          {Number(item.regularUnitPrice) > Number(item.unitPrice) && (
                            <p className="font-mono text-[10px] text-muted-foreground line-through">
                              {formatBdt(
                                Number(item.regularUnitPrice) * item.quantity,
                                { compactDecimals: true },
                              )}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {(cart?.upsellSuggestions?.length ?? 0) > 0 && (
                <div className="space-y-2 rounded-xl border border-brand/25 bg-brand-soft/60 p-3.5">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-brand">
                    <Sparkles className="h-3.5 w-3.5" />
                    Add to Unlock Bundle Discount
                  </div>
                  {cart!.upsellSuggestions.slice(0, 2).map((suggestion) => (
                    <div
                      key={suggestion.bundleId}
                      className="rounded-lg border border-border bg-surface p-2.5 text-xs"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold text-foreground">
                          {suggestion.name}
                        </span>
                        <Badge variant="success" className="text-[10px]">
                          Save {formatBdt(suggestion.estimatedSavings, { compactDecimals: true })}
                        </Badge>
                      </div>
                      <div className="mt-2 space-y-1.5">
                        {suggestion.missingItems.map((miss) => (
                          <div
                            key={miss.variantId}
                            className="flex items-center justify-between gap-2 text-[11px]"
                          >
                            <span className="truncate text-muted-foreground">
                              {miss.neededQuantity}x {miss.productName}
                            </span>
                            <Button
                              type="button"
                              size="sm"
                              variant="outline"
                              className="h-6 px-2 text-[11px]"
                              onClick={() =>
                                void addToCart({
                                  variantId: miss.variantId,
                                  quantity: miss.neededQuantity,
                                  productName: miss.productName,
                                  openDrawer: true,
                                })
                              }
                            >
                              + Add ({formatBdt(miss.unitPrice, { compactDecimals: true })})
                            </Button>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <form onSubmit={handleTestCoupon} className="space-y-2">
                <label className="flex items-center gap-1.5 text-xs font-semibold text-foreground">
                  <Tag className="h-3.5 w-3.5 text-brand" />
                  Have a Promo Code?
                </label>
                <div className="flex gap-2">
                  <Input
                    value={couponInput}
                    onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                    placeholder="Enter promo code"
                    className="h-8 font-mono text-xs uppercase"
                  />
                  <Button
                    type="submit"
                    variant="secondary"
                    size="sm"
                    disabled={couponLoading || couponInput.trim().length < 3}
                  >
                    {couponLoading ? "Checking..." : "Apply"}
                  </Button>
                </div>
                {validatedCoupon && (
                  <p className="text-[11px] font-medium text-emerald-700">
                    Code <span className="font-mono font-bold">{validatedCoupon.code}</span> saves{" "}
                    {formatBdt(validatedCoupon.discountAmount)} at checkout!
                  </p>
                )}
              </form>
            </>
          )}
        </div>

        {/* Footer */}
        {items.length > 0 && (
          <div className="border-t border-border bg-surface px-5 py-4">
            <div className="space-y-1.5 text-xs">
              <div className="flex justify-between text-muted-foreground">
                <span>Subtotal</span>
                <span className="font-mono font-medium text-foreground">
                  {formatBdt(cart?.subtotal, { compactDecimals: true })}
                </span>
              </div>
              {Number(cart?.bundleDiscount ?? 0) > 0 && (
                <div className="flex justify-between text-emerald-700">
                  <span>Combo Savings</span>
                  <span className="font-mono font-semibold">
                    -{formatBdt(cart?.bundleDiscount, { compactDecimals: true })}
                  </span>
                </div>
              )}
              <div className="flex justify-between border-t border-border pt-2 text-sm font-bold text-foreground">
                <span>Total</span>
                <span className="font-mono text-brand">
                  {formatBdt(cart?.estimatedTotal, { compactDecimals: true })}
                </span>
              </div>
            </div>

            <Link
              href={
                validatedCoupon
                  ? `/checkout?coupon=${encodeURIComponent(validatedCoupon.code)}`
                  : "/checkout"
              }
              onClick={closeCart}
              className="mt-4 block"
            >
              <Button className="w-full h-11 text-sm font-semibold">
                Buy Now / Checkout
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>
        )}
      </aside>
    </div>,
    document.body,
  );
}
