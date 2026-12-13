"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  Copy,
  CreditCard,
  ExternalLink,
  KeyRound,
  Lock,
  MapPin,
  Package,
  RefreshCw,
  ShieldCheck,
  Tag,
  Truck,
} from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { FormEvent, useEffect, useMemo, useRef, useState } from "react";

import { useStore } from "@/components/providers/store-provider";
import { StorefrontShell } from "@/components/shared/storefront-shell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/components/ui/toast";
import {
  BD_DIVISIONS,
  cn,
  formatBdt,
  getErrorMessage,
  normalizeBdPhoneInput,
} from "@/lib/utils";
import { fetchAddresses } from "@/services/account.service";
import {
  confirmCheckout,
  createBkashPayment,
  evaluateOffer,
  initiateCheckout,
  resendCheckoutOtp,
  validateCoupon,
} from "@/services/checkout.service";
import type {
  CheckoutInitiateResponse,
  CustomerOrder,
  DeliveryZone,
  PaymentMethod,
} from "@/types/api";

export function CheckoutWorkspace() {
  const searchParams = useSearchParams();
  const queryClient = useQueryClient();
  const toast = useToast();
  const {
    user,
    isAuthenticated,
    cart,
    isCartLoading,
    settings,
    openAuthModal,
  } = useStore();

  const initialCoupon = (searchParams.get("coupon") ?? "").toUpperCase();

  const [step, setStep] = useState<"DETAILS" | "OTP" | "CONFIRMED">("DETAILS");
  const [selectedAddressOverride, setSelectedAddressOverride] = useState<
    string | null
  >(null);
  const [saveAddress, setSaveAddress] = useState(true);

  const [customerName, setCustomerName] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");

  const [fullNameDraft, setFullNameDraft] = useState<string | null>(null);
  const [phoneDraft, setPhoneDraft] = useState<string | null>(null);
  const [division, setDivision] = useState("Dhaka");
  const [district, setDistrict] = useState("Dhaka");
  const [upazila, setUpazila] = useState("");
  const [area, setArea] = useState("");
  const [street, setStreet] = useState("");
  const [postalCode, setPostalCode] = useState("");

  const [deliveryZoneOverride, setDeliveryZoneOverride] =
    useState<DeliveryZone | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("COD");
  const [customerNote, setCustomerNote] = useState("");
  const [redirectingBkash, setRedirectingBkash] = useState(false);
  const [copiedOrderNo, setCopiedOrderNo] = useState(false);

  const [couponDraft, setCouponDraft] = useState(initialCoupon);
  const [appliedCoupon, setAppliedCoupon] = useState<{
    code: string;
    discountAmount: string;
  } | null>(null);
  const [couponChecking, setCouponChecking] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [sessionData, setSessionData] =
    useState<CheckoutInitiateResponse | null>(null);
  const [challengeId, setChallengeId] = useState<string | null>(null);
  const [otpInput, setOtpInput] = useState("");
  const [resendsRemaining, setResendsRemaining] = useState(3);
  const [resendCooldown, setResendCooldown] = useState(0);
  const [confirmedOrder, setConfirmedOrder] = useState<CustomerOrder | null>(
    null,
  );

  const addressesQuery = useQuery({
    queryKey: ["account", "addresses"],
    queryFn: fetchAddresses,
    enabled: isAuthenticated,
  });

  const savedAddresses = useMemo(
    () => addressesQuery.data ?? [],
    [addressesQuery.data],
  );

  const defaultSavedAddress =
    savedAddresses.find((a) => a.isDefault) ?? savedAddresses[0] ?? null;
  const selectedAddressId =
    selectedAddressOverride ??
    (isAuthenticated && defaultSavedAddress ? defaultSavedAddress.id : "NEW");
  const selectedSavedAddress =
    savedAddresses.find((a) => a.id === selectedAddressId) ?? null;

  const deliveryZone: DeliveryZone =
    deliveryZoneOverride ??
    (selectedSavedAddress
      ? selectedSavedAddress.division.toLowerCase() === "dhaka" &&
        selectedSavedAddress.district.toLowerCase() === "dhaka"
        ? "INSIDE_DHAKA"
        : "OUTSIDE_DHAKA"
      : division.toLowerCase() === "dhaka" &&
          district.toLowerCase() === "dhaka"
        ? "INSIDE_DHAKA"
        : "OUTSIDE_DHAKA");

  const resolvedFullName = fullNameDraft ?? user?.name ?? "";
  const resolvedPhone = phoneDraft ?? user?.phone ?? "";

  useEffect(() => {
    if (resendCooldown <= 0) return;
    const id = window.setInterval(() => {
      setResendCooldown((c) => Math.max(0, c - 1));
    }, 1000);
    return () => window.clearInterval(id);
  }, [resendCooldown]);

  const autoCouponCheckedRef = useRef(false);

  const subtotalAfterBundle = Number(cart?.estimatedTotal ?? 0);

  useEffect(() => {
    if (
      !initialCoupon ||
      autoCouponCheckedRef.current ||
      subtotalAfterBundle <= 0 ||
      appliedCoupon
    ) {
      return;
    }
    autoCouponCheckedRef.current = true;
    let active = true;
    void validateCoupon({
      code: initialCoupon,
      subtotal: subtotalAfterBundle,
    })
      .then((res) => {
        if (!active) return;
        setAppliedCoupon({
          code: res.coupon.code,
          discountAmount: res.discountAmount,
        });
      })
      .catch(() => {
        // Ignore invalid prefilled URL coupon; user can review or apply manually.
      });
    return () => {
      active = false;
    };
  }, [initialCoupon, subtotalAfterBundle, appliedCoupon]);

  const offerQuery = useQuery({
    queryKey: [
      "store",
      "checkout-offer-eval",
      subtotalAfterBundle,
      deliveryZone,
    ],
    queryFn: () =>
      evaluateOffer({ subtotal: subtotalAfterBundle, deliveryZone }),
    enabled: subtotalAfterBundle > 0,
  });

  const rawDeliveryCharge =
    deliveryZone === "INSIDE_DHAKA"
      ? Number(settings?.insideDhakaDeliveryCharge ?? 60)
      : Number(settings?.outsideDhakaDeliveryCharge ?? 120);

  const effectiveDelivery =
    cart?.freeDeliveryUnlocked || offerQuery.data?.freeDelivery
      ? 0
      : rawDeliveryCharge;

  const couponDiscNum = Number(appliedCoupon?.discountAmount ?? 0);
  const autoOfferDiscNum = Number(offerQuery.data?.discountAmount ?? 0);
  const bestExtraDiscount = Math.max(couponDiscNum, autoOfferDiscNum);
  const grandTotal = Math.max(
    0,
    subtotalAfterBundle - bestExtraDiscount + effectiveDelivery,
  );

  const codMax = settings?.maxCodOrderAmount
    ? Number(settings.maxCodOrderAmount)
    : null;
  const codAllowedBySettings = settings?.codEnabled !== false;
  const codAllowedByLimit = codMax === null || grandTotal <= codMax;
  const isCodAvailable = codAllowedBySettings && codAllowedByLimit;
  const bkashAvailable = Boolean(settings?.bkashGatewayEnabled);

  const effectivePaymentMethod: PaymentMethod =
    paymentMethod === "COD" && !isCodAvailable && bkashAvailable
      ? "BKASH"
      : paymentMethod;

  const handleApplyCoupon = async () => {
    const code = couponDraft.trim().toUpperCase();
    if (code.length < 3) return;
    setCouponChecking(true);
    try {
      const res = await validateCoupon({
        code,
        subtotal: subtotalAfterBundle,
      });
      setAppliedCoupon({
        code: res.coupon.code,
        discountAmount: res.discountAmount,
      });
      toast.success(
        `Coupon ${res.coupon.code} applied`,
        `Saves ${formatBdt(res.discountAmount)}`,
      );
    } catch (err) {
      setAppliedCoupon(null);
      toast.error("Coupon invalid", getErrorMessage(err));
    } finally {
      setCouponChecking(false);
    }
  };

  const handleInitiate = async (e: FormEvent) => {
    e.preventDefault();
    if (!cart || cart.items.length === 0) return;

    if (effectivePaymentMethod === "COD" && !isCodAvailable) {
      toast.error(
        "Cash on Delivery unavailable",
        codMax
          ? `Orders above ${formatBdt(codMax, { compactDecimals: true })} require bKash Online Payment.`
          : "COD is currently disabled.",
      );
      return;
    }

    const usingSavedAddress =
      isAuthenticated &&
      selectedAddressId !== "NEW" &&
      savedAddresses.some((a) => a.id === selectedAddressId);

    const idempotencyKey =
      typeof crypto !== "undefined" && crypto.randomUUID
        ? crypto.randomUUID()
        : `ozy_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;

    setSubmitting(true);
    try {
      const payload = {
        idempotencyKey,
        deliveryZone,
        paymentMethod: effectivePaymentMethod,
        ...(appliedCoupon ? { couponCode: appliedCoupon.code } : {}),
        ...(customerNote.trim() ? { customerNote: customerNote.trim() } : {}),
        ...(searchParams.get("utm_source")
          ? { utmSource: searchParams.get("utm_source")! }
          : {}),
        ...(searchParams.get("utm_medium")
          ? { utmMedium: searchParams.get("utm_medium")! }
          : {}),
        ...(searchParams.get("utm_campaign")
          ? { utmCampaign: searchParams.get("utm_campaign")! }
          : {}),
        ...(typeof document !== "undefined" && document.referrer
          ? { referrerUrl: document.referrer.slice(0, 500) }
          : {}),
        ...(!isAuthenticated
          ? {
              customer: {
                name: customerName.trim(),
                email: customerEmail.trim(),
                phone: normalizeBdPhoneInput(customerPhone),
              },
            }
          : {}),
        ...(usingSavedAddress
          ? { addressId: selectedAddressId }
          : {
              shippingAddress: {
                fullName: resolvedFullName.trim(),
                phone: normalizeBdPhoneInput(resolvedPhone),
                division: division.trim(),
                district: district.trim(),
                ...(upazila.trim() ? { upazila: upazila.trim() } : {}),
                ...(area.trim() ? { area: area.trim() } : {}),
                street: street.trim(),
                ...(postalCode.trim()
                  ? { postalCode: postalCode.trim() }
                  : {}),
              },
              ...(isAuthenticated ? { saveAddress } : {}),
            }),
      };

      const res = await initiateCheckout(payload);
      setSessionData(res);
      setChallengeId(res.verification.challengeId);
      setResendsRemaining(res.verification.maxResends);
      setResendCooldown(60);
      setOtpInput("");
      setStep("OTP");
      toast.success(
        "Verification Code Sent",
        `Enter the 6-digit OTP sent to ${res.verification.destination}.`,
      );
    } catch (err) {
      toast.error("Checkout initiation failed", getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleResendOtp = async () => {
    if (!sessionData || resendCooldown > 0 || resendsRemaining <= 0) return;
    setSubmitting(true);
    try {
      const res = await resendCheckoutOtp(sessionData.checkoutSessionId);
      setChallengeId(res.verification.challengeId);
      setResendsRemaining(
        Math.max(0, res.verification.maxResends - res.verification.resendsUsed),
      );
      setResendCooldown(60);
      toast.success(
        "New OTP Sent",
        `Sent to ${res.verification.destination}`,
      );
    } catch (err) {
      toast.error("Resend failed", getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  const launchBkashCheckout = async (order: CustomerOrder) => {
    setRedirectingBkash(true);
    try {
      const bkashRes = await createBkashPayment({
        orderNumber: order.orderNumber,
        token: order.bkashPayToken,
      });
      window.location.assign(bkashRes.bkashURL);
    } catch (err) {
      setRedirectingBkash(false);
      toast.error("Unable to open bKash checkout", getErrorMessage(err));
    }
  };

  const handleConfirmOtp = async (e: FormEvent) => {
    e.preventDefault();
    if (!sessionData || otpInput.trim().length !== 6) return;
    setSubmitting(true);
    try {
      const order = await confirmCheckout(sessionData.checkoutSessionId, {
        challengeId: challengeId ?? sessionData.verification.challengeId,
        otp: otpInput.trim(),
      });
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["store", "cart"] }),
        queryClient.invalidateQueries({ queryKey: ["account", "orders"] }),
      ]);

      setConfirmedOrder(order);

      if (order.bkashPayToken && settings?.bkashGatewayEnabled) {
        toast.success("OTP Verified", "Redirecting to bKash checkout...");
        await launchBkashCheckout(order);
        setStep("CONFIRMED");
        return;
      }

      setStep("CONFIRMED");
      toast.success("Order Confirmed!", `Order #${order.orderNumber} placed.`);
    } catch (err) {
      toast.error("Verification failed", getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  if (step === "CONFIRMED" && confirmedOrder) {
    const needsOnlineBkash =
      confirmedOrder.payment?.status !== "PAID" &&
      (confirmedOrder.payment?.method === "BKASH" ||
        Boolean(confirmedOrder.bkashPayToken)) &&
      Boolean(settings?.bkashGatewayEnabled);

    return (
      <StorefrontShell>
        <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
          <div className="rounded-3xl border border-emerald-200 bg-surface p-8 shadow-sm">
            <div className="flex flex-col items-center text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
                <CheckCircle2 className="h-8 w-8" />
              </div>
              <p className="mt-4 font-mono text-xs font-bold tracking-wider text-emerald-700 uppercase">
                OTP VERIFIED • {needsOnlineBkash ? "AWAITING BKASH PAYMENT" : "ORDER CONFIRMED"}
              </p>
              <h1 className="mt-1 text-2xl font-bold text-foreground">
                Thank you, {confirmedOrder.customerName}!
              </h1>
              <div className="mt-2 flex flex-wrap items-center justify-center gap-2 text-xs text-muted-foreground">
                <span>Order ID:</span>
                <span className="font-mono font-bold text-foreground">
                  {confirmedOrder.orderNumber}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    void navigator.clipboard?.writeText(confirmedOrder.orderNumber);
                    setCopiedOrderNo(true);
                    setTimeout(() => setCopiedOrderNo(false), 1800);
                  }}
                  className="inline-flex items-center gap-1 rounded-md border border-border bg-surface-subtle px-2 py-0.5 font-mono text-[11px] font-semibold text-foreground hover:border-brand cursor-pointer"
                >
                  {copiedOrderNo ? (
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
            </div>

            {needsOnlineBkash && (
              <div className="mt-6 flex flex-col items-center justify-between gap-4 rounded-2xl border border-[#e2136e]/25 bg-[#e2136e]/5 p-5 sm:flex-row">
                <div className="text-xs">
                  <p className="font-bold text-foreground">
                    Complete your payment via Official bKash Checkout
                  </p>
                  <p className="mt-0.5 text-muted-foreground">
                    Your stock is reserved. Click below to authorize payment securely on bKash.
                  </p>
                </div>
                <Button
                  type="button"
                  disabled={redirectingBkash}
                  onClick={() => void launchBkashCheckout(confirmedOrder)}
                  className="shrink-0 bg-[#e2136e] text-white hover:bg-[#c70f5f]"
                >
                  <ExternalLink className="h-4 w-4" />
                  {redirectingBkash ? "Connecting bKash..." : "Pay Now with bKash"}
                </Button>
              </div>
            )}

            <div className="mt-8 grid gap-4 rounded-2xl border border-border bg-surface-subtle p-5 text-xs sm:grid-cols-2">
              <div>
                <p className="font-semibold text-muted-foreground">
                  Delivery Destination
                </p>
                <p className="mt-1 font-semibold text-foreground">
                  {confirmedOrder.shippingAddress.fullName}
                </p>
                <p className="text-muted-foreground">
                  {confirmedOrder.shippingAddress.street},{" "}
                  {confirmedOrder.shippingAddress.district},{" "}
                  {confirmedOrder.shippingAddress.division}
                </p>
                <p className="font-mono text-muted-foreground">
                  {confirmedOrder.shippingAddress.phone}
                </p>
              </div>
              <div>
                <p className="font-semibold text-muted-foreground">
                  Payment &amp; Total
                </p>
                <p className="mt-1 font-semibold text-foreground">
                  {confirmedOrder.payment?.method ?? "COD"} •{" "}
                  {confirmedOrder.payment?.status ?? "UNPAID"}
                </p>
                <p className="mt-1 font-mono text-lg font-bold text-brand">
                  {formatBdt(confirmedOrder.totalAmount)}
                </p>
              </div>
            </div>

            <div className="mt-6 space-y-2">
              <p className="text-xs font-bold text-foreground">
                Ordered Items ({confirmedOrder.items.length})
              </p>
              <div className="divide-y divide-border rounded-2xl border border-border">
                {confirmedOrder.items.map((item) => (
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
                    <span className="font-mono font-bold text-foreground">
                      {formatBdt(item.lineTotal)}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-8 flex flex-wrap justify-center gap-3">
              {isAuthenticated ? (
                <Link
                  href={`/account/orders/${encodeURIComponent(confirmedOrder.orderNumber)}`}
                >
                  <Button>View Order Timeline</Button>
                </Link>
              ) : (
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => openAuthModal("LOGIN")}
                >
                  Sign In to Track Order History
                </Button>
              )}
              <Link href="/shop">
                <Button variant="secondary">Continue Shopping</Button>
              </Link>
            </div>
          </div>
        </div>
      </StorefrontShell>
    );
  }

  if (step === "OTP" && sessionData) {
    return (
      <StorefrontShell>
        <div className="mx-auto max-w-xl px-4 py-12 sm:px-6">
          <div className="rounded-3xl border border-border bg-surface p-7 shadow-sm">
            <button
              type="button"
              onClick={() => setStep("DETAILS")}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground hover:text-foreground cursor-pointer"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to checkout details
            </button>

            <div className="mt-5 flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-brand-soft text-brand">
                <KeyRound className="h-5 w-5" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-foreground">
                  Confirm Order via OTP
                </h1>
                <p className="text-xs text-muted-foreground">
                  Sent via{" "}
                  <span className="font-semibold text-foreground">
                    {sessionData.verification.channel}
                  </span>{" "}
                  to{" "}
                  <span className="font-mono font-semibold text-foreground">
                    {sessionData.verification.destination}
                  </span>
                </p>
              </div>
            </div>

            <div className="mt-6 rounded-2xl border border-border bg-surface-subtle p-4 text-xs space-y-1.5">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Order Items</span>
                <span className="font-mono font-semibold">
                  {sessionData.summary.items.length} line(s)
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Delivery</span>
                <span className="font-mono font-semibold">
                  {sessionData.summary.freeDeliveryApplied
                    ? "FREE"
                    : formatBdt(sessionData.summary.deliveryCharge)}
                </span>
              </div>
              {Number(sessionData.summary.discountAmount) > 0 && (
                <div className="flex justify-between text-emerald-700">
                  <span>
                    Discount (
                    {sessionData.summary.couponCode ??
                      sessionData.summary.offerTitle ??
                      "Promo"}
                    )
                  </span>
                  <span className="font-mono font-bold">
                    -{formatBdt(sessionData.summary.discountAmount)}
                  </span>
                </div>
              )}
              <div className="flex justify-between border-t border-border pt-2 text-sm font-bold text-foreground">
                <span>Payable Total</span>
                <span className="font-mono text-brand">
                  {formatBdt(sessionData.summary.totalAmount)}
                </span>
              </div>
            </div>

            <form onSubmit={handleConfirmOtp} className="mt-6 space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="checkout-otp">6-Digit Verification Code</Label>
                <Input
                  id="checkout-otp"
                  required
                  inputMode="numeric"
                  pattern="\d{6}"
                  maxLength={6}
                  placeholder="000000"
                  value={otpInput}
                  onChange={(e) =>
                    setOtpInput(e.target.value.replace(/\D/g, "").slice(0, 6))
                  }
                  className="h-12 text-center font-mono text-xl tracking-[0.4em]"
                />
              </div>

              <Button
                type="submit"
                size="lg"
                className="w-full h-11"
                disabled={otpInput.length !== 6 || submitting}
              >
                <ShieldCheck className="h-4 w-4" />
                {submitting ? "Verifying & Placing Order..." : "Confirm Order"}
              </Button>
            </form>

            <div className="mt-4 flex items-center justify-between text-xs text-muted-foreground">
              <span>
                Remaining resends:{" "}
                <strong className="font-mono">{resendsRemaining}</strong>
              </span>
              <button
                type="button"
                disabled={
                  resendCooldown > 0 || resendsRemaining <= 0 || submitting
                }
                onClick={() => void handleResendOtp()}
                className="inline-flex items-center gap-1 font-semibold text-brand disabled:opacity-40 cursor-pointer"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                {resendCooldown > 0
                  ? `Resend in ${resendCooldown}s`
                  : "Resend OTP"}
              </button>
            </div>
          </div>
        </div>
      </StorefrontShell>
    );
  }

  const cartItems = cart?.items ?? [];

  if (isCartLoading && !cart) {
    return (
      <StorefrontShell>
        <div className="mx-auto max-w-[1440px] px-4 py-8 sm:px-6 lg:px-8">
          <div className="grid gap-6 lg:grid-cols-12">
            <div className="space-y-4 lg:col-span-7">
              <Skeleton className="h-44 rounded-3xl" />
              <Skeleton className="h-64 rounded-3xl" />
            </div>
            <div className="lg:col-span-5">
              <Skeleton className="h-96 rounded-3xl" />
            </div>
          </div>
        </div>
      </StorefrontShell>
    );
  }

  if (cartItems.length === 0) {
    return (
      <StorefrontShell>
        <div className="mx-auto max-w-xl px-4 py-20 text-center">
          <Package className="mx-auto h-12 w-12 text-zinc-300" />
          <h1 className="mt-4 text-xl font-bold text-foreground">
            Your cart is empty
          </h1>
          <p className="mt-1 text-xs text-muted-foreground">
            Add items to your cart before placing an order.
          </p>
          <Link href="/shop" className="mt-6 inline-block">
            <Button>Browse Storefront</Button>
          </Link>
        </div>
      </StorefrontShell>
    );
  }

  return (
    <StorefrontShell>
      <div className="mx-auto max-w-[1440px] px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-foreground">
              Checkout
            </h1>
            <p className="mt-1 text-xs text-muted-foreground">
              Enter your delivery details and confirm with a quick verification code.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2 rounded-full border border-border bg-surface px-3.5 py-1.5 text-xs font-semibold">
              <span className="text-brand">1. Delivery &amp; Payment</span>
              <span className="text-muted-foreground">→</span>
              <span className="text-muted-foreground">2. Verify Code</span>
              <span className="text-muted-foreground">→</span>
              <span className="text-muted-foreground">3. Order Placed</span>
            </div>
            {!isAuthenticated && (
              <button
                type="button"
                onClick={() => openAuthModal("LOGIN")}
                className="text-xs font-semibold text-brand hover:underline cursor-pointer"
              >
                Sign in for saved addresses →
              </button>
            )}
          </div>
        </div>

        <form onSubmit={handleInitiate} className="grid gap-8 lg:grid-cols-12">
          {/* Left Form Columns */}
          <div className="space-y-6 lg:col-span-7">
            {/* Guest Contact */}
            {!isAuthenticated && (
              <section className="rounded-3xl border border-border bg-surface p-6 space-y-4">
                <h2 className="text-sm font-bold text-foreground">
                  1. Contact Information
                </h2>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5 sm:col-span-2">
                    <Label htmlFor="co-name">Full Name</Label>
                    <Input
                      id="co-name"
                      required
                      minLength={2}
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="co-email">Email (receives OTP)</Label>
                    <Input
                      id="co-email"
                      type="email"
                      required
                      value={customerEmail}
                      onChange={(e) => setCustomerEmail(e.target.value)}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="co-phone">Bangladesh Mobile</Label>
                    <Input
                      id="co-phone"
                      required
                      placeholder="017XXXXXXXX"
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value)}
                    />
                  </div>
                </div>
              </section>
            )}

            {/* Shipping Address */}
            <section className="rounded-3xl border border-border bg-surface p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="flex items-center gap-2 text-sm font-bold text-foreground">
                  <MapPin className="h-4 w-4 text-brand" />
                  {isAuthenticated ? "1. Shipping Address" : "2. Shipping Address"}
                </h2>
              </div>

              {isAuthenticated && savedAddresses.length > 0 && (
                <div className="space-y-2">
                  <div className="grid gap-2.5 sm:grid-cols-2">
                    {savedAddresses.map((addr) => (
                      <button
                        key={addr.id}
                        type="button"
                        onClick={() => {
                          setSelectedAddressOverride(addr.id);
                          setDeliveryZoneOverride(
                            addr.division.toLowerCase() === "dhaka" &&
                              addr.district.toLowerCase() === "dhaka"
                              ? "INSIDE_DHAKA"
                              : "OUTSIDE_DHAKA",
                          );
                        }}
                        className={cn(
                          "rounded-2xl border p-3.5 text-left text-xs transition-all cursor-pointer",
                          selectedAddressId === addr.id
                            ? "border-brand bg-brand-soft/60 ring-1 ring-brand/30"
                            : "border-border bg-surface-subtle hover:border-zinc-400",
                        )}
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-foreground">
                            {addr.fullName}
                          </span>
                          {addr.isDefault && (
                            <Badge variant="default" className="text-[10px]">
                              Default
                            </Badge>
                          )}
                        </div>
                        <p className="mt-1 text-muted-foreground">
                          {addr.street}, {addr.district}, {addr.division}
                        </p>
                        <p className="mt-0.5 font-mono text-[11px] text-muted-foreground">
                          {addr.phone}
                        </p>
                      </button>
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={() => setSelectedAddressOverride("NEW")}
                    className={cn(
                      "mt-2 text-xs font-semibold cursor-pointer",
                      selectedAddressId === "NEW"
                        ? "text-brand underline"
                        : "text-muted-foreground hover:text-foreground",
                    )}
                  >
                    + Use a different shipping address
                  </button>
                </div>
              )}

              {(!isAuthenticated || selectedAddressId === "NEW") && (
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label htmlFor="sh-name">Recipient Name</Label>
                    <Input
                      id="sh-name"
                      required
                      minLength={2}
                      value={resolvedFullName}
                      onChange={(e) => setFullNameDraft(e.target.value)}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="sh-phone">Recipient Phone</Label>
                    <Input
                      id="sh-phone"
                      required
                      placeholder="017XXXXXXXX"
                      value={resolvedPhone}
                      onChange={(e) => setPhoneDraft(e.target.value)}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="sh-div">Division</Label>
                    <Select
                      id="sh-div"
                      value={division}
                      onChange={(e) => {
                        const val = e.target.value;
                        setDivision(val);
                        setDeliveryZoneOverride(
                          val === "Dhaka" && district.toLowerCase() === "dhaka"
                            ? "INSIDE_DHAKA"
                            : "OUTSIDE_DHAKA",
                        );
                      }}
                    >
                      {BD_DIVISIONS.map((d) => (
                        <option key={d} value={d}>
                          {d}
                        </option>
                      ))}
                    </Select>
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="sh-dist">District</Label>
                    <Input
                      id="sh-dist"
                      required
                      value={district}
                      onChange={(e) => {
                        const val = e.target.value;
                        setDistrict(val);
                        setDeliveryZoneOverride(
                          division === "Dhaka" && val.toLowerCase() === "dhaka"
                            ? "INSIDE_DHAKA"
                            : "OUTSIDE_DHAKA",
                        );
                      }}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="sh-upazila">Thana / Upazila</Label>
                    <Input
                      id="sh-upazila"
                      placeholder="e.g. Banani / Dhanmondi"
                      value={upazila}
                      onChange={(e) => setUpazila(e.target.value)}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="sh-area">Area / Sector</Label>
                    <Input
                      id="sh-area"
                      placeholder="e.g. Road 11 / Block C"
                      value={area}
                      onChange={(e) => setArea(e.target.value)}
                    />
                  </div>
                  <div className="space-y-1.5 sm:col-span-2">
                    <Label htmlFor="sh-street">Full Street / House / Flat</Label>
                    <Input
                      id="sh-street"
                      required
                      minLength={4}
                      placeholder="House, Road, Floor, Landmark"
                      value={street}
                      onChange={(e) => setStreet(e.target.value)}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="sh-postal">Postal Code (optional)</Label>
                    <Input
                      id="sh-postal"
                      value={postalCode}
                      onChange={(e) => setPostalCode(e.target.value)}
                    />
                  </div>

                  {isAuthenticated && (
                    <label className="flex items-center gap-2 self-end pb-2 text-xs font-medium text-foreground cursor-pointer">
                      <input
                        type="checkbox"
                        checked={saveAddress}
                        onChange={(e) => setSaveAddress(e.target.checked)}
                        className="h-4 w-4 accent-brand"
                      />
                      Save this address to my account
                    </label>
                  )}
                </div>
              )}
            </section>

            {/* Delivery Zone & Payment Method */}
            <section className="rounded-3xl border border-border bg-surface p-6 space-y-5">
              <div className="space-y-2.5">
                <h2 className="flex items-center gap-2 text-sm font-bold text-foreground">
                  <Truck className="h-4 w-4 text-brand" />
                  Delivery Zone
                </h2>
                <div className="grid gap-3 sm:grid-cols-2">
                  {(
                    [
                      {
                        value: "INSIDE_DHAKA",
                        label: "Inside Dhaka Metro",
                        fee: settings?.insideDhakaDeliveryCharge ?? "60",
                      },
                      {
                        value: "OUTSIDE_DHAKA",
                        label: "Outside Dhaka (64 Districts)",
                        fee: settings?.outsideDhakaDeliveryCharge ?? "120",
                      },
                    ] as const
                  ).map((z) => (
                    <button
                      key={z.value}
                      type="button"
                      onClick={() => setDeliveryZoneOverride(z.value)}
                      className={cn(
                        "flex items-center justify-between rounded-2xl border p-3.5 text-left text-xs transition-all cursor-pointer",
                        deliveryZone === z.value
                          ? "border-brand bg-brand-soft/60 ring-1 ring-brand/30"
                          : "border-border bg-surface-subtle",
                      )}
                    >
                      <span className="font-semibold text-foreground">
                        {z.label}
                      </span>
                      <span className="font-mono font-bold text-brand">
                        {formatBdt(z.fee, { compactDecimals: true })}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-3 border-t border-border pt-4">
                <h2 className="flex items-center gap-2 text-sm font-bold text-foreground">
                  <CreditCard className="h-4 w-4 text-brand" />
                  Payment Method
                </h2>

                <div className="grid gap-3 sm:grid-cols-2">
                  <button
                    type="button"
                    disabled={!isCodAvailable}
                    onClick={() => setPaymentMethod("COD")}
                    className={cn(
                      "rounded-2xl border p-4 text-left text-xs transition-all cursor-pointer disabled:cursor-not-allowed disabled:opacity-45",
                      effectivePaymentMethod === "COD"
                        ? "border-brand bg-brand-soft/60 ring-1 ring-brand/30"
                        : "border-border bg-surface-subtle hover:border-brand/40",
                    )}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <p className="font-bold text-foreground">Cash on Delivery</p>
                      <Badge variant="neutral" className="text-[10px]">
                        Pay at Door
                      </Badge>
                    </div>
                    <p className="mt-1 text-[11px] text-muted-foreground">
                      {!codAllowedByLimit
                        ? `Available up to ${formatBdt(codMax, { compactDecimals: true })}`
                        : settings?.requireAdvanceDeliveryCharge &&
                            settings?.bkashGatewayEnabled
                          ? "Delivery fee paid via bKash after OTP"
                          : "Pay cash when courier arrives"}
                    </p>
                  </button>

                  {bkashAvailable && (
                    <button
                      type="button"
                      onClick={() => setPaymentMethod("BKASH")}
                      className={cn(
                        "rounded-2xl border p-4 text-left text-xs transition-all cursor-pointer",
                        effectivePaymentMethod === "BKASH"
                          ? "border-[#e2136e] bg-[#e2136e]/5 ring-1 ring-[#e2136e]/30"
                          : "border-border bg-surface-subtle hover:border-[#e2136e]/40",
                      )}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <p className="font-bold text-foreground">
                          bKash Online Payment
                        </p>
                        <span className="rounded-full bg-[#e2136e] px-2 py-0.5 text-[10px] font-bold text-white">
                          Instant
                        </span>
                      </div>
                      <p className="mt-1 text-[11px] text-muted-foreground">
                        {settings?.bkashGatewayEnabled
                          ? "Redirect safely to official bKash gateway after OTP"
                          : "Instant verification via official bKash checkout"}
                      </p>
                    </button>
                  )}
                </div>

                {effectivePaymentMethod === "BKASH" &&
                  !settings?.bkashGatewayEnabled && (
                    <p className="rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs text-amber-800">
                      bKash online gateway keys are not enabled in backend yet. Once enabled, you will redirect straight to bKash after OTP verification.
                    </p>
                  )}
              </div>

              <div className="space-y-1.5 border-t border-border pt-4">
                <Label htmlFor="co-note">Delivery Instructions (optional)</Label>
                <Textarea
                  id="co-note"
                  rows={2}
                  maxLength={500}
                  placeholder="Call before arrival, gate code, preferred delivery slot..."
                  value={customerNote}
                  onChange={(e) => setCustomerNote(e.target.value)}
                />
              </div>
            </section>
          </div>

          {/* Right Order Summary */}
          <div className="lg:col-span-5">
            <div className="sticky top-28 space-y-5 rounded-3xl border border-border bg-surface p-6 shadow-sm">
              <h2 className="text-base font-bold text-foreground">
                Order Summary ({cart?.itemCount ?? 0})
              </h2>

              <div className="max-h-64 space-y-3 overflow-y-auto pr-1">
                {cartItems.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between gap-3 text-xs"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="h-12 w-12 shrink-0 overflow-hidden rounded-xl border border-border bg-surface-subtle p-1">
                        {item.image ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={item.image}
                            alt={item.product.name}
                            className="h-full w-full object-contain"
                          />
                        ) : (
                          <Package className="m-auto h-4 w-4 text-zinc-400" />
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="truncate font-semibold text-foreground">
                          {item.quantity}x {item.product.name}
                        </p>
                        <p className="truncate font-mono text-[10px] text-muted-foreground">
                          {item.variantName}
                        </p>
                      </div>
                    </div>
                    <span className="shrink-0 font-mono font-bold text-foreground">
                      {formatBdt(item.lineTotal, { compactDecimals: true })}
                    </span>
                  </div>
                ))}
              </div>

              {/* Coupon Box */}
              <div className="space-y-2 border-t border-border pt-4">
                <label className="flex items-center gap-1.5 text-xs font-semibold text-foreground">
                  <Tag className="h-3.5 w-3.5 text-brand" />
                  Promo / Coupon Code
                </label>
                <div className="flex gap-2">
                  <Input
                    value={couponDraft}
                    onChange={(e) =>
                      setCouponDraft(e.target.value.toUpperCase())
                    }
                    placeholder="Enter promo code"
                    className="h-9 font-mono text-xs uppercase"
                  />
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    disabled={couponChecking || couponDraft.trim().length < 3}
                    onClick={() => void handleApplyCoupon()}
                  >
                    {couponChecking ? "Applying..." : "Apply"}
                  </Button>
                </div>
                {offerQuery.data?.eligible && offerQuery.data.offer && (
                  <p className="text-[11px] text-emerald-700">
                    Auto-Offer Eligible:{" "}
                    <strong>{offerQuery.data.offer.title}</strong> (whichever
                    saves more wins automatically)
                  </p>
                )}
              </div>

              <div className="space-y-2 border-t border-border pt-4 text-xs">
                <div className="flex justify-between text-muted-foreground">
                  <span>Cart Subtotal</span>
                  <span className="font-mono font-medium text-foreground">
                    {formatBdt(cart?.subtotal)}
                  </span>
                </div>
                {Number(cart?.bundleDiscount ?? 0) > 0 && (
                  <div className="flex justify-between text-emerald-700">
                    <span>Bundle Savings ({cart?.appliedBundle?.name})</span>
                    <span className="font-mono font-semibold">
                      -{formatBdt(cart?.bundleDiscount)}
                    </span>
                  </div>
                )}
                {bestExtraDiscount > 0 && (
                  <div className="flex justify-between text-emerald-700">
                    <span>Promo / Offer Discount</span>
                    <span className="font-mono font-semibold">
                      -{formatBdt(bestExtraDiscount)}
                    </span>
                  </div>
                )}
                <div className="flex justify-between text-muted-foreground">
                  <span>Delivery Charge</span>
                  <span className="font-mono font-semibold text-foreground">
                    {effectiveDelivery === 0
                      ? "FREE"
                      : formatBdt(effectiveDelivery)}
                  </span>
                </div>
                <div className="flex justify-between border-t border-border pt-3 text-base font-bold text-foreground">
                  <span>Total Payable</span>
                  <span className="font-mono text-brand">
                    {formatBdt(grandTotal)}
                  </span>
                </div>
              </div>

              <Button
                type="submit"
                size="lg"
                className="h-12 w-full text-sm font-bold"
                disabled={submitting}
              >
                <Lock className="h-4 w-4" />
                {submitting
                  ? "Sending Verification OTP..."
                  : `Send ${settings?.checkoutOtpChannel ?? "EMAIL"} OTP & Continue`}
              </Button>

              <p className="text-center text-[11px] text-muted-foreground">
                Protected by OZYIN OTP verification &amp; stock reservation locks.
              </p>
            </div>
          </div>
        </form>
      </div>
    </StorefrontShell>
  );
}
