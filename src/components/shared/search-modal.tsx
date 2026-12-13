"use client";

import { useQuery } from "@tanstack/react-query";
import {
  ArrowRight,
  Clock,
  Flame,
  Package,
  Search,
  Sparkles,
  Tag,
  Trash2,
  X,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";

import { useStore } from "@/components/providers/store-provider";
import { Badge } from "@/components/ui/badge";
import { cn, formatBdt } from "@/lib/utils";
import {
  fetchBrands,
  fetchCategories,
  fetchProducts,
  fetchTrendingProducts,
} from "@/services/catalog.service";

const emptySubscribe = () => () => undefined;

export function SearchModal() {
  const router = useRouter();
  const {
    searchModalOpen,
    openSearchModal,
    closeSearchModal,
    searchHistory,
    saveSearchHistory,
    removeSearchHistoryItem,
    clearSearchHistory,
  } = useStore();

  const [query, setQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  const isClient = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );

  // Global Ctrl+K / Cmd+K shortcut + Escape close
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        if (searchModalOpen) {
          closeSearchModal();
        } else {
          openSearchModal();
        }
      } else if (e.key === "Escape" && searchModalOpen) {
        e.preventDefault();
        closeSearchModal();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [searchModalOpen, openSearchModal, closeSearchModal]);

  useEffect(() => {
    if (!searchModalOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const focusId = window.setTimeout(() => inputRef.current?.focus(), 20);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.clearTimeout(focusId);
    };
  }, [searchModalOpen]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedQuery(query.trim());
    }, 200);
    return () => window.clearTimeout(timer);
  }, [query]);

  const popularQuery = useQuery({
    queryKey: ["store", "search-modal-popular"],
    queryFn: async () => {
      const trending = await fetchTrendingProducts({ limit: 6 });
      if (trending.items.length > 0) return trending.items;
      const best = await fetchProducts({ sortBy: "best_selling", limit: 6 });
      return best.items;
    },
    enabled: searchModalOpen,
    staleTime: 60 * 1000,
  });

  const categoriesQuery = useQuery({
    queryKey: ["store", "header-categories"],
    queryFn: () => fetchCategories({ limit: 30 }),
    enabled: searchModalOpen,
    staleTime: 5 * 60 * 1000,
  });

  const brandsQuery = useQuery({
    queryKey: ["store", "header-brands"],
    queryFn: () => fetchBrands({ limit: 30 }),
    enabled: searchModalOpen,
    staleTime: 5 * 60 * 1000,
  });

  const liveSearchQuery = useQuery({
    queryKey: ["store", "modal-search", debouncedQuery],
    queryFn: () => fetchProducts({ search: debouncedQuery, limit: 8 }),
    enabled: searchModalOpen && debouncedQuery.length >= 2,
    staleTime: 15 * 1000,
  });

  const allCategories = useMemo(
    () => categoriesQuery.data?.items ?? [],
    [categoriesQuery.data],
  );
  const allBrands = useMemo(
    () => brandsQuery.data?.items ?? [],
    [brandsQuery.data],
  );

  const matchingCategories = useMemo(() => {
    if (debouncedQuery.length < 2) return [];
    const q = debouncedQuery.toLowerCase();
    return allCategories
      .filter((c) => c.name.toLowerCase().includes(q))
      .slice(0, 4);
  }, [allCategories, debouncedQuery]);

  const matchingBrands = useMemo(() => {
    if (debouncedQuery.length < 2) return [];
    const q = debouncedQuery.toLowerCase();
    return allBrands
      .filter((b) => b.name.toLowerCase().includes(q))
      .slice(0, 4);
  }, [allBrands, debouncedQuery]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const cleaned = query.trim();
    if (cleaned.length >= 2) {
      saveSearchHistory(cleaned);
    }
    closeSearchModal();
    router.push(cleaned ? `/shop?search=${encodeURIComponent(cleaned)}` : "/shop");
  };

  const navigateWithSavedSearch = (href: string, searchText?: string) => {
    if (searchText && searchText.trim().length >= 2) {
      saveSearchHistory(searchText.trim());
    }
    closeSearchModal();
    router.push(href);
  };

  if (!isClient || !searchModalOpen) return null;

  const isSearching = debouncedQuery.length >= 2;
  const searchResults = liveSearchQuery.data?.items ?? [];
  const totalMatches = liveSearchQuery.data?.meta.total ?? searchResults.length;
  const popularProducts = popularQuery.data ?? [];
  const topCategories = allCategories
    .filter((c) => c._count.products > 0)
    .sort((a, b) => b._count.products - a._count.products)
    .slice(0, 6);

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-carbon/65 px-3 pt-10 pb-6 backdrop-blur-xs sm:px-6 sm:pt-16"
      onClick={(e) => {
        if (e.target === e.currentTarget) closeSearchModal();
      }}
      role="dialog"
      aria-modal="true"
      aria-label="Search OZYIN catalog"
    >
      <div className="animate-modal-pop flex max-h-[82vh] w-full max-w-3xl flex-col overflow-hidden rounded-3xl border border-border bg-surface shadow-[0_32px_90px_-16px_rgba(12,14,20,0.55)]">
        {/* Top Search Input Bar */}
        <form
          onSubmit={handleSubmit}
          className="flex items-center gap-3 border-b border-border bg-surface-subtle px-4 py-3.5 sm:px-5"
        >
          <Search className="h-5 w-5 shrink-0 text-brand" />
          <input
            ref={inputRef}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search gadgets, earbuds, smartwatches, chargers, keyboards..."
            className="h-10 flex-1 bg-transparent text-sm text-foreground placeholder:text-muted-foreground focus:outline-none sm:text-base"
          />

          {query.length > 0 && (
            <button
              type="button"
              onClick={() => {
                setQuery("");
                inputRef.current?.focus();
              }}
              aria-label="Clear search query"
              className="rounded-lg p-1.5 text-muted-foreground hover:bg-surface-muted hover:text-foreground cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          )}

          <button
            type="submit"
            className="hidden rounded-xl bg-brand px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-brand-hover sm:inline-flex cursor-pointer"
          >
            Search
          </button>

          <button
            type="button"
            onClick={closeSearchModal}
            aria-label="Close search"
            className="rounded-xl border border-border bg-surface px-2.5 py-1.5 font-mono text-[11px] font-semibold text-muted-foreground hover:text-foreground cursor-pointer"
          >
            ESC
          </button>
        </form>

        {/* Scrollable Modal Body */}
        <div className="flex-1 space-y-6 overflow-y-auto p-4 sm:p-6">
          {isSearching ? (
            <>
              {/* Matching Categories & Brands */}
              {(matchingCategories.length > 0 || matchingBrands.length > 0) && (
                <div className="space-y-2">
                  <p className="text-[11px] font-bold tracking-wider text-muted-foreground uppercase">
                    Matching Categories &amp; Brands
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {matchingCategories.map((cat) => (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() =>
                          navigateWithSavedSearch(
                            `/shop?category=${encodeURIComponent(cat.slug)}`,
                            cat.name,
                          )
                        }
                        className="inline-flex items-center gap-1.5 rounded-full border border-border bg-surface-subtle px-3 py-1.5 text-xs font-semibold text-foreground transition-colors hover:border-brand hover:bg-brand-soft hover:text-brand cursor-pointer"
                      >
                        <Tag className="h-3 w-3 text-brand" />
                        {cat.name}
                      </button>
                    ))}
                    {matchingBrands.map((b) => (
                      <button
                        key={b.id}
                        type="button"
                        onClick={() =>
                          navigateWithSavedSearch(
                            `/shop?brand=${encodeURIComponent(b.slug)}`,
                            b.name,
                          )
                        }
                        className="inline-flex items-center gap-1.5 rounded-full border border-border bg-surface-subtle px-3 py-1.5 text-xs font-semibold text-foreground transition-colors hover:border-brand hover:bg-brand-soft hover:text-brand cursor-pointer"
                      >
                        <Sparkles className="h-3 w-3 text-brand" />
                        {b.name}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Live Product Matches */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <p className="text-[11px] font-bold tracking-wider text-muted-foreground uppercase">
                    Products matching &ldquo;{debouncedQuery}&rdquo;
                  </p>
                  {totalMatches > 0 && (
                    <span className="font-mono text-xs text-muted-foreground">
                      {totalMatches} found
                    </span>
                  )}
                </div>

                {liveSearchQuery.isLoading ? (
                  <div className="space-y-2.5">
                    {Array.from({ length: 4 }).map((_, i) => (
                      <div
                        key={i}
                        className="h-16 animate-pulse rounded-2xl bg-surface-muted"
                      />
                    ))}
                  </div>
                ) : searchResults.length === 0 ? (
                  <div className="rounded-2xl border border-dashed border-border p-8 text-center">
                    <Package className="mx-auto h-8 w-8 text-zinc-300" />
                    <p className="mt-2 text-sm font-semibold text-foreground">
                      No exact products matched &ldquo;{debouncedQuery}&rdquo;
                    </p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      Try another keyword or browse all products in the catalog.
                    </p>
                  </div>
                ) : (
                  <div className="grid gap-2.5 sm:grid-cols-2">
                    {searchResults.map((prod) => {
                      const img =
                        prod.images.find((i) => i.isPrimary)?.url ??
                        prod.images[0]?.url;
                      return (
                        <button
                          key={prod.id}
                          type="button"
                          onClick={() =>
                            navigateWithSavedSearch(
                              `/products/${prod.slug}`,
                              debouncedQuery,
                            )
                          }
                          className="group flex items-center gap-3 rounded-2xl border border-border bg-surface-subtle p-3 text-left transition-all hover:border-brand/50 hover:bg-surface hover:shadow-xs cursor-pointer"
                        >
                          <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-border bg-white p-1.5">
                            {img ? (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img
                                src={img}
                                alt={prod.name}
                                className="h-full w-full object-contain transition-transform duration-200 group-hover:scale-105"
                              />
                            ) : (
                              <Package className="h-5 w-5 text-zinc-300" />
                            )}
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-xs font-bold text-foreground group-hover:text-brand sm:text-sm">
                              {prod.name}
                            </p>
                            <div className="mt-0.5 flex items-center gap-2 text-[11px] text-muted-foreground">
                              <span>
                                {prod.brand?.name ?? prod.category?.name ?? "Tech"}
                              </span>
                              {!prod.inStock && (
                                <Badge variant="danger" className="px-1.5 py-0 text-[9px]">
                                  Out of Stock
                                </Badge>
                              )}
                            </div>
                          </div>
                          <div className="text-right">
                            <p className="font-mono text-xs font-bold text-brand sm:text-sm">
                              {formatBdt(prod.minPrice, { compactDecimals: true })}
                            </p>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}

                <Link
                  href={`/shop?search=${encodeURIComponent(debouncedQuery)}`}
                  onClick={() => {
                    saveSearchHistory(debouncedQuery);
                    closeSearchModal();
                  }}
                  className="flex items-center justify-center gap-1.5 rounded-2xl border border-brand/30 bg-brand-soft/60 py-3 text-xs font-bold text-brand transition-colors hover:bg-brand hover:text-white"
                >
                  See all {totalMatches > 0 ? totalMatches : ""} results for &ldquo;
                  {debouncedQuery}&rdquo;
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </>
          ) : (
            <>
              {/* Recent Saved Searches */}
              {searchHistory.length > 0 && (
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 text-[11px] font-bold tracking-wider text-muted-foreground uppercase">
                      <Clock className="h-3.5 w-3.5 text-brand" />
                      Recent Searches
                    </span>
                    <button
                      type="button"
                      onClick={clearSearchHistory}
                      className="inline-flex items-center gap-1 text-[11px] font-semibold text-muted-foreground hover:text-red-600 cursor-pointer"
                    >
                      <Trash2 className="h-3 w-3" />
                      Clear History
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {searchHistory.map((term) => (
                      <div
                        key={term}
                        className={cn(
                          "inline-flex items-center gap-1 rounded-full border border-border bg-surface-subtle pl-3 pr-1.5 py-1 text-xs font-medium text-foreground transition-colors hover:border-brand/50",
                        )}
                      >
                        <button
                          type="button"
                          onClick={() => {
                            setQuery(term);
                            saveSearchHistory(term);
                          }}
                          className="hover:text-brand cursor-pointer"
                        >
                          {term}
                        </button>
                        <button
                          type="button"
                          aria-label={`Remove ${term}`}
                          onClick={() => removeSearchHistoryItem(term)}
                          className="rounded-full p-0.5 text-muted-foreground hover:bg-surface-muted hover:text-foreground cursor-pointer"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Quick Category Pills */}
              {topCategories.length > 0 && (
                <div className="space-y-2.5">
                  <p className="text-[11px] font-bold tracking-wider text-muted-foreground uppercase">
                    Popular Categories
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {topCategories.map((cat) => (
                      <Link
                        key={cat.id}
                        href={`/shop?category=${encodeURIComponent(cat.slug)}`}
                        onClick={closeSearchModal}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-surface-subtle px-3 py-1.5 text-xs font-semibold text-foreground transition-colors hover:border-brand hover:bg-brand-soft hover:text-brand"
                      >
                        {cat.name}
                        <span className="font-mono text-[10px] text-muted-foreground">
                          ({cat._count.products})
                        </span>
                      </Link>
                    ))}
                  </div>
                </div>
              )}

              {/* Popular Tech Products */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-bold tracking-wider text-muted-foreground uppercase">
                    <Flame className="h-3.5 w-3.5 text-brand" />
                    Popular Tech Gear
                  </span>
                  <Link
                    href="/shop"
                    onClick={closeSearchModal}
                    className="text-xs font-semibold text-brand hover:underline"
                  >
                    Browse All →
                  </Link>
                </div>

                {popularQuery.isLoading ? (
                  <div className="grid gap-2.5 sm:grid-cols-2">
                    {Array.from({ length: 4 }).map((_, i) => (
                      <div
                        key={i}
                        className="h-16 animate-pulse rounded-2xl bg-surface-muted"
                      />
                    ))}
                  </div>
                ) : (
                  <div className="grid gap-2.5 sm:grid-cols-2">
                    {popularProducts.slice(0, 6).map((prod) => {
                      const img =
                        prod.images.find((i) => i.isPrimary)?.url ??
                        prod.images[0]?.url;
                      return (
                        <Link
                          key={prod.id}
                          href={`/products/${prod.slug}`}
                          onClick={closeSearchModal}
                          className="group flex items-center gap-3 rounded-2xl border border-border bg-surface-subtle p-3 transition-all hover:border-brand/50 hover:bg-surface hover:shadow-xs"
                        >
                          <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-border bg-white p-1.5">
                            {img ? (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img
                                src={img}
                                alt={prod.name}
                                className="h-full w-full object-contain transition-transform duration-200 group-hover:scale-105"
                              />
                            ) : (
                              <Package className="h-5 w-5 text-zinc-300" />
                            )}
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-xs font-bold text-foreground group-hover:text-brand sm:text-sm">
                              {prod.name}
                            </p>
                            <p className="truncate text-[11px] text-muted-foreground">
                              {prod.brand?.name ?? prod.category?.name ?? "Tech"}
                            </p>
                          </div>
                          <span className="shrink-0 font-mono text-xs font-bold text-brand sm:text-sm">
                            {formatBdt(prod.minPrice, { compactDecimals: true })}
                          </span>
                        </Link>
                      );
                    })}
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </div>,
    document.body,
  );
}
