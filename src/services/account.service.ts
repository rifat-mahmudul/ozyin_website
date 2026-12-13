import { apiRequest } from "@/lib/api-client";
import type {
  AddressType,
  CustomerAddress,
  CustomerOrder,
  OrderStatus,
  PaginationMeta,
  ProductReviewEligibility,
  ProductReviewItem,
  ProductReviewSummary,
} from "@/types/api";

export async function fetchMyOrders(params?: {
  page?: number;
  limit?: number;
  status?: OrderStatus;
}): Promise<{ orders: CustomerOrder[]; meta: PaginationMeta }> {
  const qs = new URLSearchParams();
  if (params?.page) qs.set("page", String(params.page));
  if (params?.limit) qs.set("limit", String(params.limit));
  if (params?.status) qs.set("status", params.status);

  const query = qs.toString();
  const res = await apiRequest<{ orders: CustomerOrder[] }>(
    `/orders/my${query ? `?${query}` : ""}`,
  );

  return {
    orders: res.data?.orders ?? [],
    meta: res.meta ?? { page: 1, limit: 10, total: 0, totalPages: 0 },
  };
}

export async function fetchMyOrderDetail(
  identifier: string,
): Promise<CustomerOrder> {
  const res = await apiRequest<{ order: CustomerOrder }>(
    `/orders/my/${identifier}`,
  );
  if (!res.data?.order) {
    throw new Error("Order not found.");
  }
  return res.data.order;
}

export async function fetchAddresses(): Promise<CustomerAddress[]> {
  const res = await apiRequest<{ addresses: CustomerAddress[] }>("/addresses");
  return res.data?.addresses ?? [];
}

export interface AddressMutationPayload {
  fullName: string;
  phone: string;
  division: string;
  district: string;
  upazila?: string | null;
  area?: string | null;
  street: string;
  postalCode?: string | null;
  addressType?: AddressType | null;
  isDefault?: boolean;
}

export async function createAddress(
  payload: AddressMutationPayload,
): Promise<CustomerAddress> {
  const res = await apiRequest<{ address: CustomerAddress }>("/addresses", {
    method: "POST",
    body: payload,
  });
  if (!res.data?.address) {
    throw new Error("Failed to save address.");
  }
  return res.data.address;
}

export async function updateAddress(
  id: string,
  payload: Partial<AddressMutationPayload>,
): Promise<CustomerAddress> {
  const res = await apiRequest<{ address: CustomerAddress }>(
    `/addresses/${id}`,
    {
      method: "PATCH",
      body: payload,
    },
  );
  if (!res.data?.address) {
    throw new Error("Failed to update address.");
  }
  return res.data.address;
}

export async function deleteAddress(id: string): Promise<void> {
  await apiRequest(`/addresses/${id}`, { method: "DELETE" });
}

export async function fetchProductReviews(
  productId: string,
  params?: { page?: number; limit?: number },
): Promise<{
  reviews: ProductReviewItem[];
  summary: ProductReviewSummary;
  meta: PaginationMeta;
}> {
  const qs = new URLSearchParams();
  if (params?.page) qs.set("page", String(params.page));
  if (params?.limit) qs.set("limit", String(params.limit));
  const query = qs.toString();

  const res = await apiRequest<{
    reviews: ProductReviewItem[];
    summary: ProductReviewSummary;
  }>(`/reviews/product/${productId}${query ? `?${query}` : ""}`);

  return {
    reviews: res.data?.reviews ?? [],
    summary: res.data?.summary ?? {
      averageRating: 0,
      reviewCount: 0,
      breakdown: { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 },
    },
    meta: res.meta ?? { page: 1, limit: 10, total: 0, totalPages: 0 },
  };
}

export async function checkProductReviewEligibility(
  productId: string,
): Promise<ProductReviewEligibility> {
  const res = await apiRequest<{ eligibility: ProductReviewEligibility }>(
    `/reviews/product/${productId}/eligibility`,
  );
  return (
    res.data?.eligibility ?? {
      eligible: false,
      hasDeliveredOrder: false,
      alreadyReviewed: false,
    }
  );
}

export async function submitProductReview(payload: {
  productId: string;
  rating: number;
  title?: string;
  comment: string;
}): Promise<ProductReviewItem> {
  const res = await apiRequest<{ review: ProductReviewItem }>("/reviews", {
    method: "POST",
    body: payload,
  });
  if (!res.data?.review) {
    throw new Error("Unable to submit review.");
  }
  return res.data.review;
}
