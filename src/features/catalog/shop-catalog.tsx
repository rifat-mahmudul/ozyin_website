"use client";

import { useQuery } from "@tanstack/react-query";
import {
  ChevronLeft,
  ChevronRight,
  Package,
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { FormEvent, useState } from "react";

import { useStore } from "@/components/providers/store-provider";
import { ProductCard } from "@/components/shared/product-card";
import { ProductCardSkeleton } from "@/components/shared/store-skeletons";
import { StorefrontShell } from "@/components/shared/storefront-shell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import {
  fetchBrands,
  fetchCategories,
  fetchProducts,
  ProductSortOption,
} from "@/services/catalog.service";
import type { FulfillmentType } from "@/types/api";

export function ShopCatalog() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { saveSearchHistory } = useStore();

  const search = searchParams.get("search") ?? "";
  const category = searchParams.get("category") ?? "";
  const brand = searchParams.get("brand") ?? "";
  const minPrice = searchParams.get("minPrice") ?? "";
  const maxPrice = searchParams.get("maxPrice") ?? "";
  const inStock = searchParams.get("inStock") === "true";
  const isFeatured = searchParams.get("isFeatured") === "true";
  const fulfillmentType =
    (searchParams.get("fulfillmentType") as FulfillmentType | null) ?? "";
  const sortBy =
    (searchParams.get("sortBy") as ProductSortOption | null) ?? "best_selling";
  const page = Math.max(1, Number(searchParams.get("page") ?? "1") || 1);

  const [searchDraft, setSearchDraft] = useState(search);
  const [minDraft, setMinDraft] = useState(minPrice);
  const [maxDraft, setMaxDraft] = useState(maxPrice);
  const [prevUrlValues, setPrevUrlValues] = useState({ search, minPrice, maxPrice });
  if (
    prevUrlValues.search !== search ||
    prevUrlValues.minPrice !== minPrice ||
    prevUrlValues.maxPrice !== maxPrice
  ) {
    setPrevUrlValues({ search, minPrice, maxPrice });
    setSearchDraft(search);
    setMinDraft(minPrice);
    setMaxDraft(maxPrice);
  }
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const categoriesQuery = useQuery({
    queryKey: ["store", "shop-categories"],
    queryFn: () => fetchCategories({ limit: 100 }),
    staleTime: 5 * 60 * 1000,
  });

  const brandsQuery = useQuery({
    queryKey: ["store", "shop-brands"],
    queryFn: () => fetchBrands({ limit: 100 }),
    staleTime: 5 * 60 * 1000,
  });

  const productsQuery = useQuery({
    queryKey: [
      "store",
      "shop-products",
      {
        search,
        category,
        brand,
        minPrice,
        maxPrice,
        inStock,
        isFeatured,
        fulfillmentType,
        sortBy,
        page,
      },
    ],
    queryFn: () =>
      fetchProducts({
        page,
        limit: 16,
        search: search || undefined,
        category: category || undefined,
        brand: brand || undefined,
        minPrice: minPrice || undefined,
        maxPrice: maxPrice || undefined,
        inStock: inStock ? true : undefined,
        isFeatured: isFeatured ? true : undefined,
        fulfillmentType: fulfillmentType || undefined,
        sortBy,
      }),
  });

  const updateParams = (updates: Record<string, string | null>) => {
    const next = new URLSearchParams(searchParams.toString());
    for (const [k, v] of Object.entries(updates)) {
      if (v === null || v === "") {
        next.delete(k);
      } else {
        next.set(k, v);
      }
    }
    if (!("page" in updates)) {
      next.delete("page");
    }
    const qs = next.toString();
    router.push(qs ? `/shop?${qs}` : "/shop");
  };

  const resetAll = () => {
    setSearchDraft("");
    setMinDraft("");
    setMaxDraft("");
    router.push("/shop");
  };

  const applySearch = (e: FormEvent) => {
    e.preventDefault();
    const cleaned = searchDraft.trim();
    if (cleaned.length >= 2) saveSearchHistory(cleaned);
    updateParams({ search: cleaned || null });
  };

  const applyPrice = (e: FormEvent) => {
    e.preventDefault();
    updateParams({
      minPrice: minDraft.trim() || null,
      maxPrice: maxDraft.trim() || null,
    });
  };

  const categories = categoriesQuery.data?.items ?? [];
  const brands = brandsQuery.data?.items ?? [];
  const products = productsQuery.data?.items ?? [];
  const meta = productsQuery.data?.meta;

  const hasFilters = Boolean(
    search ||
      category ||
      brand ||
      minPrice ||
      maxPrice ||
      inStock ||
      isFeatured ||
      fulfillmentType,
  );

  const filterPanel = (
    <div className="space-y-6">
      <div className="space-y-2">
        <label className="text-xs font-bold tracking-wider text-muted-foreground uppercase">
          Category
        </label>
        <Select
          value={category}
          onChange={(e) => updateParams({ category: e.target.value || null })}
        >
          <option value="">All Categories</option>
          {categories.map((c) => (
            <option key={c.id} value={c.slug}>
              {c.name} ({c._count.products})
            </option>
          ))}
        </Select>
      </div>

      <div className="space-y-2">
        <label className="text-xs font-bold tracking-wider text-muted-foreground uppercase">
          Brand
        </label>
        <Select
          value={brand}
          onChange={(e) => updateParams({ brand: e.target.value || null })}
        >
          <option value="">All Brands</option>
          {brands.map((b) => (
            <option key={b.id} value={b.slug}>
              {b.name} ({b._count.products})
            </option>
          ))}
        </Select>
      </div>

      <form onSubmit={applyPrice} className="space-y-2">
        <label className="text-xs font-bold tracking-wider text-muted-foreground uppercase">
          Price Range (BDT)
        </label>
        <div className="grid grid-cols-2 gap-2">
          <Input
            type="number"
            min={0}
            placeholder="Min ৳"
            value={minDraft}
            onChange={(e) => setMinDraft(e.target.value)}
            className="h-9 font-mono text-xs"
          />
          <Input
            type="number"
            min={0}
            placeholder="Max ৳"
            value={maxDraft}
            onChange={(e) => setMaxDraft(e.target.value)}
            className="h-9 font-mono text-xs"
          />
        </div>
        <Button type="submit" variant="secondary" size="sm" className="w-full">
          Apply Price
        </Button>
      </form>

      <div className="space-y-2">
        <label className="text-xs font-bold tracking-wider text-muted-foreground uppercase">
          Fulfillment
        </label>
        <Select
          value={fulfillmentType}
          onChange={(e) =>
            updateParams({ fulfillmentType: e.target.value || null })
          }
        >
          <option value="">All Fulfillment Types</option>
          <option value="IN_HOUSE">In-House Stock</option>
          <option value="SUPPLIER">Partner Warehouse</option>
          <option value="HYBRID">Hybrid Fulfillment</option>
        </Select>
      </div>

      <div className="space-y-2.5 border-t border-border pt-4 text-xs">
        <label className="flex items-center justify-between gap-2 cursor-pointer">
          <span className="font-medium text-foreground">In Stock Only</span>
          <input
            type="checkbox"
            checked={inStock}
            onChange={(e) =>
              updateParams({ inStock: e.target.checked ? "true" : null })
            }
            className="h-4 w-4 accent-brand"
          />
        </label>
        <label className="flex items-center justify-between gap-2 cursor-pointer">
          <span className="font-medium text-foreground">Featured Drops</span>
          <input
            type="checkbox"
            checked={isFeatured}
            onChange={(e) =>
              updateParams({ isFeatured: e.target.checked ? "true" : null })
            }
            className="h-4 w-4 accent-brand"
          />
        </label>
      </div>

      {hasFilters && (
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={resetAll}
          className="w-full"
        >
          <X className="h-3.5 w-3.5" />
          Reset All Filters
        </Button>
      )}
    </div>
  );

  return (
    <StorefrontShell showExploreProducts={products.length === 0}>
      <div className="mx-auto max-w-[1440px] px-4 py-8 sm:px-6 lg:px-8">
        {/* Top Banner + Search + Sort */}
        <div className="flex flex-col justify-between gap-4 rounded-3xl border border-border bg-gradient-to-r from-surface via-surface to-brand-soft/35 p-6 sm:flex-row sm:items-center">
          <div>
            <h1 className="font-display text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              Explore Tech Catalog
            </h1>
            <p className="mt-1 text-xs text-muted-foreground sm:text-sm">
              {meta
                ? `Showing ${meta.total} verified tech products`
                : "Loading our latest tech products..."}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <form onSubmit={applySearch} className="flex gap-2">
              <div className="relative">
                <Search className="pointer-events-none absolute top-2.5 left-3 h-4 w-4 text-muted-foreground" />
                <Input
                  value={searchDraft}
                  onChange={(e) => setSearchDraft(e.target.value)}
                  placeholder="Search keyword or SKU..."
                  className="h-9 w-52 pl-9 text-xs sm:w-64"
                />
              </div>
              <Button type="submit" size="sm">
                Filter
              </Button>
            </form>

            <Select
              value={sortBy}
              onChange={(e) => updateParams({ sortBy: e.target.value })}
              className="h-9 w-44 text-xs"
            >
              <option value="best_selling">Best Selling</option>
              <option value="trending">Trending</option>
              <option value="relevance">Relevance</option>
              <option value="newest">Newest Arrivals</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
              <option value="name_asc">Name: A to Z</option>
            </Select>

            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setMobileFiltersOpen(true)}
              className="lg:hidden"
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
              Filters
            </Button>
          </div>
        </div>

        {/* Active Filter Pills */}
        {hasFilters && (
          <div className="mt-4 flex flex-wrap items-center gap-2">
            {search && (
              <Badge variant="default" className="gap-1.5">
                Search: &ldquo;{search}&rdquo;
                <button
                  type="button"
                  onClick={() => {
                    setSearchDraft("");
                    updateParams({ search: null });
                  }}
                  className="cursor-pointer"
                >
                  <X className="h-3 w-3" />
                </button>
              </Badge>
            )}
            {category && (
              <Badge variant="neutral" className="gap-1.5">
                Category: {category}
                <button
                  type="button"
                  onClick={() => updateParams({ category: null })}
                  className="cursor-pointer"
                >
                  <X className="h-3 w-3" />
                </button>
              </Badge>
            )}
            {brand && (
              <Badge variant="neutral" className="gap-1.5">
                Brand: {brand}
                <button
                  type="button"
                  onClick={() => updateParams({ brand: null })}
                  className="cursor-pointer"
                >
                  <X className="h-3 w-3" />
                </button>
              </Badge>
            )}
            {(minPrice || maxPrice) && (
              <Badge variant="neutral" className="gap-1.5">
                Price: {minPrice || "0"} – {maxPrice || "∞"}
                <button
                  type="button"
                  onClick={() => {
                    setMinDraft("");
                    setMaxDraft("");
                    updateParams({ minPrice: null, maxPrice: null });
                  }}
                  className="cursor-pointer"
                >
                  <X className="h-3 w-3" />
                </button>
              </Badge>
            )}
            <button
              type="button"
              onClick={resetAll}
              className="text-xs font-semibold text-brand hover:underline cursor-pointer"
            >
              Clear all
            </button>
          </div>
        )}

        {/* Main Sidebar + Grid */}
        <div className="mt-6 grid gap-6 lg:grid-cols-12">
          <aside className="hidden lg:col-span-3 lg:block">
            <div className="sticky top-28 rounded-2xl border border-border bg-surface p-5">
              <div className="mb-4 flex items-center gap-2 border-b border-border pb-3">
                <SlidersHorizontal className="h-4 w-4 text-brand" />
                <h2 className="text-sm font-bold text-foreground">
                  Filter Products
                </h2>
              </div>
              {filterPanel}
            </div>
          </aside>

          <div className="lg:col-span-9">
            {productsQuery.isLoading ? (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {Array.from({ length: 8 }).map((_, i) => (
                  <ProductCardSkeleton key={i} />
                ))}
              </div>
            ) : productsQuery.isError ? (
              <div className="rounded-2xl border border-red-200 bg-surface p-10 text-center">
                <p className="text-sm font-semibold text-red-600">
                  Unable to load catalog right now.
                </p>
                <Button
                  type="button"
                  size="sm"
                  className="mt-4"
                  onClick={() => void productsQuery.refetch()}
                >
                  Retry
                </Button>
              </div>
            ) : products.length === 0 ? (
              <div className="flex flex-col items-center justify-center rounded-2xl border border-border bg-surface py-16 text-center">
                <Package className="h-10 w-10 text-zinc-300" />
                <p className="mt-3 text-sm font-semibold text-foreground">
                  No matching products found
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  Try widening your price range or clearing active filters.
                </p>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  className="mt-4"
                  onClick={resetAll}
                >
                  Reset Filters
                </Button>
              </div>
            ) : (
              <>
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                  {products.map((product) => (
                    <ProductCard key={product.id} product={product} />
                  ))}
                </div>

                {meta && meta.totalPages > 1 && (
                  <div className="mt-8 flex items-center justify-between rounded-2xl border border-border bg-surface px-5 py-3">
                    <p className="text-xs text-muted-foreground">
                      Page{" "}
                      <span className="font-mono font-semibold text-foreground">
                        {meta.page}
                      </span>{" "}
                      of{" "}
                      <span className="font-mono font-semibold text-foreground">
                        {meta.totalPages}
                      </span>{" "}
                      ({meta.total} products)
                    </p>
                    <div className="flex gap-2">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        disabled={meta.page <= 1}
                        onClick={() =>
                          updateParams({ page: String(meta.page - 1) })
                        }
                      >
                        <ChevronLeft className="h-4 w-4" />
                        Prev
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        disabled={meta.page >= meta.totalPages}
                        onClick={() =>
                          updateParams({ page: String(meta.page + 1) })
                        }
                      >
                        Next
                        <ChevronRight className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>

      <Dialog
        open={mobileFiltersOpen}
        onClose={() => setMobileFiltersOpen(false)}
        title="Filter Products"
      >
        {filterPanel}
      </Dialog>
    </StorefrontShell>
  );
}
