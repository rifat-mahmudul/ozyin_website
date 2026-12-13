import { apiRequest } from "@/lib/api-client";
import type {
  BrandSummary,
  CategorySummary,
  FulfillmentType,
  PaginationMeta,
  ProductRecommendations,
  ProductSummary,
  ProductViewHistoryItem,
} from "@/types/api";

export interface CatalogListResult<T> {
  items: T[];
  meta: PaginationMeta;
}

export type ProductSortOption =
  | "best_selling"
  | "trending"
  | "relevance"
  | "newest"
  | "oldest"
  | "name_asc"
  | "name_desc"
  | "price_asc"
  | "price_desc";

export async function fetchCategories(params?: {
  page?: number;
  limit?: number;
  search?: string;
  parentId?: string | null;
}): Promise<CatalogListResult<CategorySummary>> {
  const qs = new URLSearchParams();
  if (params?.page) qs.set("page", String(params.page));
  if (params?.limit) qs.set("limit", String(params.limit));
  if (params?.search) qs.set("search", params.search);
  if (params?.parentId !== undefined) {
    qs.set("parentId", params.parentId === null ? "null" : params.parentId);
  }

  const query = qs.toString();
  const res = await apiRequest<{ categories: CategorySummary[] }>(
    `/categories${query ? `?${query}` : ""}`,
  );

  return {
    items: res.data?.categories ?? [],
    meta: res.meta ?? { page: 1, limit: 20, total: 0, totalPages: 0 },
  };
}

export async function fetchCategoryByIdentifier(
  identifier: string,
): Promise<CategorySummary> {
  const res = await apiRequest<{ category: CategorySummary }>(
    `/categories/${identifier}`,
  );
  if (!res.data?.category) {
    throw new Error("Category not found.");
  }
  return res.data.category;
}

export async function fetchBrands(params?: {
  page?: number;
  limit?: number;
  search?: string;
}): Promise<CatalogListResult<BrandSummary>> {
  const qs = new URLSearchParams();
  if (params?.page) qs.set("page", String(params.page));
  if (params?.limit) qs.set("limit", String(params.limit));
  if (params?.search) qs.set("search", params.search);

  const query = qs.toString();
  const res = await apiRequest<{ brands: BrandSummary[] }>(
    `/brands${query ? `?${query}` : ""}`,
  );

  return {
    items: res.data?.brands ?? [],
    meta: res.meta ?? { page: 1, limit: 20, total: 0, totalPages: 0 },
  };
}

export async function fetchBrandByIdentifier(
  identifier: string,
): Promise<BrandSummary> {
  const res = await apiRequest<{ brand: BrandSummary }>(`/brands/${identifier}`);
  if (!res.data?.brand) {
    throw new Error("Brand not found.");
  }
  return res.data.brand;
}

export interface ProductQueryParams {
  page?: number;
  limit?: number;
  search?: string;
  category?: string;
  brand?: string;
  fulfillmentType?: FulfillmentType;
  isFeatured?: boolean;
  inStock?: boolean;
  minPrice?: string;
  maxPrice?: string;
  sortBy?: ProductSortOption;
}

export async function fetchProducts(
  params?: ProductQueryParams,
): Promise<CatalogListResult<ProductSummary>> {
  const qs = new URLSearchParams();
  if (params?.page) qs.set("page", String(params.page));
  if (params?.limit) qs.set("limit", String(params.limit));
  if (params?.search?.trim()) qs.set("search", params.search.trim());
  if (params?.category) qs.set("category", params.category);
  if (params?.brand) qs.set("brand", params.brand);
  if (params?.fulfillmentType) qs.set("fulfillmentType", params.fulfillmentType);
  if (params?.isFeatured !== undefined) qs.set("isFeatured", String(params.isFeatured));
  if (params?.inStock !== undefined) qs.set("inStock", String(params.inStock));
  if (params?.minPrice) qs.set("minPrice", params.minPrice);
  if (params?.maxPrice) qs.set("maxPrice", params.maxPrice);
  if (params?.sortBy) qs.set("sortBy", params.sortBy);

  const query = qs.toString();
  const res = await apiRequest<{ products: ProductSummary[] }>(
    `/products${query ? `?${query}` : ""}`,
  );

  return {
    items: res.data?.products ?? [],
    meta: res.meta ?? { page: 1, limit: 20, total: 0, totalPages: 0 },
  };
}

export async function fetchTrendingProducts(params?: {
  page?: number;
  limit?: number;
  category?: string;
}): Promise<CatalogListResult<ProductSummary>> {
  const qs = new URLSearchParams();
  if (params?.page) qs.set("page", String(params.page));
  if (params?.limit) qs.set("limit", String(params.limit));
  if (params?.category) qs.set("category", params.category);

  const query = qs.toString();
  const res = await apiRequest<{ products: ProductSummary[] }>(
    `/products/trending${query ? `?${query}` : ""}`,
  );

  return {
    items: res.data?.products ?? [],
    meta: res.meta ?? { page: 1, limit: 12, total: 0, totalPages: 0 },
  };
}

export async function fetchPersonalizedProducts(
  limit = 12,
): Promise<{ personalized: boolean; products: ProductSummary[] }> {
  const res = await apiRequest<{
    personalized: boolean;
    products: ProductSummary[];
  }>(`/products/personalized?limit=${limit}`);

  return {
    personalized: Boolean(res.data?.personalized),
    products: res.data?.products ?? [],
  };
}

export async function fetchProductByIdentifier(
  identifier: string,
): Promise<ProductSummary> {
  const res = await apiRequest<{ product: ProductSummary }>(
    `/products/${identifier}`,
  );
  if (!res.data?.product) {
    throw new Error("Product not found.");
  }
  return res.data.product;
}

export async function fetchProductRecommendations(
  identifier: string,
  limit = 6,
): Promise<ProductRecommendations> {
  const res = await apiRequest<{ recommendations: ProductRecommendations }>(
    `/products/${identifier}/recommendations?limit=${limit}`,
  );
  return (
    res.data?.recommendations ?? {
      productId: identifier,
      frequentlyBoughtTogether: [],
      similarProducts: [],
      activeBundles: [],
    }
  );
}

export async function trackProductView(
  identifier: string,
  payload?: { variantId?: string; source?: string },
): Promise<void> {
  await apiRequest(`/products/${identifier}/view`, {
    method: "POST",
    body: payload ?? {},
    skipAuthRefresh: true,
  });
}

export async function fetchMyViewedProducts(): Promise<
  ProductViewHistoryItem[]
> {
  const res = await apiRequest<{ views: ProductViewHistoryItem[] }>(
    "/products/views/me",
  );
  return res.data?.views ?? [];
}
