import { apiRequest } from "@/lib/api-client";
import type {
  ActiveBundle,
  ActiveFlashSale,
  BkashCreateResponse,
  BkashExecuteResponse,
  CheckoutInitiateResponse,
  CheckoutResendResponse,
  CouponValidationResult,
  CustomerOrder,
  DeliveryZone,
  OfferEvaluateResult,
  PaymentMethod,
  PublicHeroBannersData,
  PublicStoreSettings,
  ShippingAddressPayload,
  StoreOffer,
} from "@/types/api";

export async function fetchPublicSettings(): Promise<PublicStoreSettings> {
  const res = await apiRequest<{ settings: PublicStoreSettings }>(
    "/settings/public",
  );
  if (!res.data?.settings) {
    throw new Error("Unable to load store settings.");
  }
  return res.data.settings;
}

export async function fetchPopupOffers(): Promise<StoreOffer[]> {
  const res = await apiRequest<{ offers: StoreOffer[] }>("/offers/popup");
  return res.data?.offers ?? [];
}

export async function evaluateOffer(payload: {
  subtotal: number;
  deliveryZone?: DeliveryZone;
}): Promise<OfferEvaluateResult> {
  const res = await apiRequest<OfferEvaluateResult>("/offers/evaluate", {
    method: "POST",
    body: payload,
  });
  return (
    res.data ?? {
      eligible: false,
      offer: null,
      discountAmount: "0.00",
      freeDelivery: false,
      effectiveDeliveryCharge: "0.00",
    }
  );
}

export async function validateCoupon(payload: {
  code: string;
  subtotal: number;
}): Promise<CouponValidationResult> {
  const res = await apiRequest<CouponValidationResult>("/coupons/validate", {
    method: "POST",
    body: payload,
  });
  if (!res.data) {
    throw new Error("Invalid coupon validation response.");
  }
  return res.data;
}

export async function fetchActiveFlashSales(): Promise<ActiveFlashSale[]> {
  const res = await apiRequest<{ flashSales: ActiveFlashSale[] }>(
    "/flash-sales/active",
  );
  return res.data?.flashSales ?? [];
}

export async function fetchActiveBundles(): Promise<ActiveBundle[]> {
  const res = await apiRequest<{ bundles: ActiveBundle[] }>("/bundles/active");
  return res.data?.bundles ?? [];
}

export async function fetchPublicHeroBanners(): Promise<PublicHeroBannersData> {
  const res = await apiRequest<PublicHeroBannersData>("/banners/public");
  return (
    res.data ?? {
      banners: [],
      slots: { main: [], sideTop: [], sideBottom: [] },
    }
  );
}

export interface CheckoutInitiatePayload {
  idempotencyKey?: string;
  customer?: {
    name: string;
    email: string;
    phone: string;
  };
  addressId?: string;
  shippingAddress?: ShippingAddressPayload;
  saveAddress?: boolean;
  deliveryZone: DeliveryZone;
  paymentMethod: PaymentMethod;
  customerTransactionRef?: string;
  paymentScreenshotUrl?: string;
  customerNote?: string;
  couponCode?: string;
  utmSource?: string;
  utmMedium?: string;
  utmCampaign?: string;
  referrerUrl?: string;
  items?: Array<{ variantId: string; quantity: number }>;
}

export async function initiateCheckout(
  payload: CheckoutInitiatePayload,
): Promise<CheckoutInitiateResponse> {
  const res = await apiRequest<CheckoutInitiateResponse>("/checkout/initiate", {
    method: "POST",
    body: payload,
    includeCartToken: true,
  });
  if (!res.data) {
    throw new Error("Failed to initiate checkout.");
  }
  return res.data;
}

export async function resendCheckoutOtp(
  sessionId: string,
): Promise<CheckoutResendResponse> {
  const res = await apiRequest<CheckoutResendResponse>(
    `/checkout/${sessionId}/resend-otp`,
    {
      method: "POST",
    },
  );
  if (!res.data) {
    throw new Error("Failed to resend verification code.");
  }
  return res.data;
}

export async function confirmCheckout(
  sessionId: string,
  payload: { challengeId?: string; otp: string },
): Promise<CustomerOrder> {
  const res = await apiRequest<{ order: CustomerOrder }>(
    `/checkout/${sessionId}/confirm`,
    {
      method: "POST",
      body: payload,
    },
  );
  if (!res.data?.order) {
    throw new Error("Order confirmation response invalid.");
  }
  return res.data.order;
}

export async function createBkashPayment(payload: {
  orderNumber: string;
  token?: string;
}): Promise<BkashCreateResponse> {
  const res = await apiRequest<BkashCreateResponse>("/payments/bkash/create", {
    method: "POST",
    body: payload,
  });
  if (!res.data?.bkashURL) {
    throw new Error("Unable to start bKash payment session.");
  }
  return res.data;
}

export async function executeBkashPayment(payload: {
  paymentID: string;
  orderNumber: string;
  token?: string;
}): Promise<BkashExecuteResponse> {
  const res = await apiRequest<BkashExecuteResponse>(
    "/payments/bkash/execute",
    {
      method: "POST",
      body: payload,
    },
  );
  if (!res.data) {
    throw new Error("bKash verification response invalid.");
  }
  return res.data;
}

export async function cancelBkashPayment(payload: {
  paymentID?: string;
  orderNumber: string;
  status: "cancel" | "failure";
  token?: string;
}): Promise<void> {
  await apiRequest("/payments/bkash/cancel", {
    method: "POST",
    body: payload,
  });
}
