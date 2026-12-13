"use client";

import { useQuery } from "@tanstack/react-query";
import { ArrowRight, ShieldCheck } from "lucide-react";
import Link from "next/link";

import { ProductCard } from "@/components/shared/product-card";
import { RevealOnScroll } from "@/components/shared/reveal-on-scroll";
import { ProductCardSkeleton } from "@/components/shared/store-skeletons";
import { StorefrontShell } from "@/components/shared/storefront-shell";
import { BentoHero } from "@/features/home/bento-hero";
import { CategoryShowcase } from "@/features/home/category-showcase";
import { OfferPopupModal } from "@/features/home/offer-popup-modal";
import {
  fetchBrands,
  fetchCategories,
  fetchProducts,
} from "@/services/catalog.service";
import { fetchPublicHeroBanners } from "@/services/checkout.service";

export function StorefrontHome() {
  const categoriesQuery = useQuery({
    queryKey: ["store", "home-categories"],
    queryFn: () => fetchCategories({ limit: 30 }),
  });

  const brandsQuery = useQuery({
    queryKey: ["store", "home-brands"],
    queryFn: () => fetchBrands({ limit: 12 }),
  });

  const bestSellingQuery = useQuery({
    queryKey: ["store", "home-best-selling"],
    queryFn: () => fetchProducts({ sortBy: "best_selling", limit: 10 }),
  });

  const featuredQuery = useQuery({
    queryKey: ["store", "home-featured"],
    queryFn: () => fetchProducts({ isFeatured: true, limit: 10 }),
  });

  const latestQuery = useQuery({
    queryKey: ["store", "home-latest"],
    queryFn: () => fetchProducts({ limit: 10, sortBy: "newest" }),
  });

  const bannersQuery = useQuery({
    queryKey: ["store", "hero-banners"],
    queryFn: fetchPublicHeroBanners,
    staleTime: 60 * 1000,
  });

  const categories = categoriesQuery.data?.items ?? [];
  const brands = brandsQuery.data?.items ?? [];
  const bestSelling = bestSellingQuery.data?.items ?? [];
  const featured = featuredQuery.data?.items ?? [];
  const latest = latestQuery.data?.items ?? [];

  return (
    <StorefrontShell showExploreProducts={false}>
      <OfferPopupModal />

      {/* 1. Admin-Managed 3-Banner Clickable Hero */}
      <BentoHero
        bannerData={bannersQuery.data}
        isLoading={bannersQuery.isLoading}
      />

      {/* 2. Featured Categories (Big Images + Clean Name Underneath) */}
      <RevealOnScroll>
        <CategoryShowcase
          categories={categories}
          isLoading={categoriesQuery.isLoading}
        />
      </RevealOnScroll>

      {/* 3. Best Selling Products */}
      <RevealOnScroll>
        <section className="mx-auto max-w-[1440px] px-4 py-8 sm:px-6 lg:px-8">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="font-display text-2xl font-bold tracking-tight text-foreground sm:text-[28px]">
                Best Selling Tech
              </h2>
              <p className="mt-1 text-xs text-muted-foreground sm:text-sm">
                Popular gadgets and daily gear trusted by our customers
              </p>
            </div>
            <Link
              href="/shop?sortBy=best_selling"
              className="inline-flex items-center gap-1 text-xs font-semibold text-brand hover:underline sm:text-sm"
            >
              View All
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {bestSellingQuery.isLoading ? (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-5">
              {Array.from({ length: 10 }).map((_, i) => (
                <ProductCardSkeleton key={i} />
              ))}
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-5">
              {bestSelling.slice(0, 10).map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </section>
      </RevealOnScroll>

      {/* 4. Featured Products */}
      <RevealOnScroll>
        <section className="mx-auto max-w-[1440px] px-4 py-8 sm:px-6 lg:px-8">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="font-display text-2xl font-bold tracking-tight text-foreground sm:text-[28px]">
                Featured Picks
              </h2>
              <p className="mt-1 text-xs text-muted-foreground sm:text-sm">
                Smart gear, audio accessories, and devices picked by our tech team
              </p>
            </div>
            <Link
              href="/shop?isFeatured=true"
              className="inline-flex items-center gap-1 text-xs font-semibold text-brand hover:underline sm:text-sm"
            >
              View All
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {featuredQuery.isLoading ? (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-5">
              {Array.from({ length: 10 }).map((_, i) => (
                <ProductCardSkeleton key={i} />
              ))}
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-5">
              {featured.slice(0, 10).map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </section>
      </RevealOnScroll>

      {/* 5. New Arrivals */}
      <RevealOnScroll>
        <section className="mx-auto max-w-[1440px] px-4 py-8 sm:px-6 lg:px-8">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="font-display text-2xl font-bold tracking-tight text-foreground sm:text-[28px]">
                New Arrivals
              </h2>
              <p className="mt-1 text-xs text-muted-foreground sm:text-sm">
                Fresh tech releases and accessories just added to our catalog
              </p>
            </div>
            <Link
              href="/shop?sortBy=newest"
              className="inline-flex items-center gap-1 text-xs font-semibold text-brand hover:underline sm:text-sm"
            >
              Shop All Products
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {latestQuery.isLoading ? (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-5">
              {Array.from({ length: 10 }).map((_, i) => (
                <ProductCardSkeleton key={i} />
              ))}
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-5">
              {latest.slice(0, 10).map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </section>
      </RevealOnScroll>

      {/* 6. Shop by Brand */}
      {brands.length > 0 && (
        <RevealOnScroll>
          <section className="mx-auto max-w-[1440px] px-4 py-8 sm:px-6 lg:px-8">
            <div className="rounded-3xl border border-border bg-gradient-to-br from-surface via-surface to-brand-soft/40 p-6 shadow-xs sm:p-8">
              <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
                <div>
                  <h2 className="font-display text-2xl font-bold tracking-tight text-foreground sm:text-[28px]">
                    Shop by Brand
                  </h2>
                  <p className="mt-1 text-xs text-muted-foreground sm:text-sm">
                    Official products from the global tech brands you rely on
                  </p>
                </div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                  <ShieldCheck className="h-4 w-4" />
                  Official Brand Warranty
                </span>
              </div>

              <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
                {brands.map((brand) => (
                  <Link
                    key={brand.id}
                    href={`/shop?brand=${encodeURIComponent(brand.slug)}`}
                    className="group flex flex-col items-center rounded-2xl border border-border bg-surface p-4 text-center transition-all duration-300 hover:-translate-y-1 hover:border-brand/55 hover:shadow-[0_14px_30px_-14px_rgba(250,81,0,0.32)]"
                  >
                    <div className="flex h-24 w-full items-center justify-center overflow-hidden rounded-xl border border-border/70 bg-white p-4 shadow-xs transition-colors duration-300 group-hover:border-brand/35 group-hover:bg-brand-soft/15">
                      {brand.logo ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={brand.logo}
                          alt={brand.name}
                          loading="lazy"
                          decoding="async"
                          className="max-h-full max-w-full object-contain transition-transform duration-300 group-hover:scale-110"
                        />
                      ) : (
                        <span className="font-display text-xl font-bold tracking-tight text-foreground transition-colors group-hover:text-brand">
                          {brand.name.slice(0, 2).toUpperCase()}
                        </span>
                      )}
                    </div>

                    <h3 className="font-display mt-3.5 line-clamp-1 text-sm font-bold tracking-tight text-foreground transition-colors group-hover:text-brand">
                      {brand.name}
                    </h3>
                  </Link>
                ))}
              </div>
            </div>
          </section>
        </RevealOnScroll>
      )}
    </StorefrontShell>
  );
}
