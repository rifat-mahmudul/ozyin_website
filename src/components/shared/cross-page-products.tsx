"use client";

import { useQuery } from "@tanstack/react-query";
import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

import { ProductCard } from "@/components/shared/product-card";
import { RevealOnScroll } from "@/components/shared/reveal-on-scroll";
import { ProductCardSkeleton } from "@/components/shared/store-skeletons";
import {
  fetchPersonalizedProducts,
  fetchProducts,
  fetchTrendingProducts,
} from "@/services/catalog.service";
import type { ProductSummary } from "@/types/api";

function shuffleProducts(items: ProductSummary[]): ProductSummary[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function CrossPageProductsStrip({
  title = "More Products You May Like",
}: {
  title?: string;
}) {
  const pathname = usePathname();
  const [mountNonce] = useState(() =>
    Math.random().toString(36).slice(2, 10),
  );

  const currentProductSlug = pathname.startsWith("/products/")
    ? pathname.slice("/products/".length).split("/")[0]
    : null;

  const productsQuery = useQuery({
    queryKey: ["store", "cross-page-products", pathname, mountNonce],
    queryFn: async () => {
      const [personalizedRes, trendingRes, catalogRes] =
        await Promise.allSettled([
          fetchPersonalizedProducts(16),
          fetchTrendingProducts({ limit: 16 }),
          fetchProducts({ limit: 24, inStock: true }),
        ]);

      const mergedMap = new Map<string, ProductSummary>();

      const pushList = (list: ProductSummary[] | undefined) => {
        for (const p of list ?? []) {
          if (currentProductSlug && p.slug === currentProductSlug) continue;
          if (!mergedMap.has(p.id)) {
            mergedMap.set(p.id, p);
          }
        }
      };

      if (personalizedRes.status === "fulfilled") {
        pushList(personalizedRes.value.products);
      }
      if (trendingRes.status === "fulfilled") {
        pushList(trendingRes.value.items);
      }
      if (catalogRes.status === "fulfilled") {
        pushList(catalogRes.value.items);
      }

      return shuffleProducts(Array.from(mergedMap.values())).slice(0, 10);
    },
    staleTime: 0,
    gcTime: 0,
    refetchOnMount: "always",
  });

  const products = productsQuery.data ?? [];

  if (!productsQuery.isLoading && products.length === 0) {
    return null;
  }

  return (
    <RevealOnScroll>
      <section className="mx-auto max-w-[1440px] border-t border-border px-4 py-10 sm:px-6 lg:px-8">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-xl font-bold tracking-tight text-foreground sm:text-2xl">
              {title}
            </h2>
            <p className="mt-1 text-xs text-muted-foreground sm:text-sm">
              Discover more genuine tech gadgets picked for your setup
            </p>
          </div>
          <Link
            href="/shop"
            className="inline-flex items-center gap-1 text-xs font-semibold text-brand hover:underline sm:text-sm"
          >
            View All Products
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {productsQuery.isLoading ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-5">
            {Array.from({ length: 10 }).map((_, i) => (
              <ProductCardSkeleton key={i} />
            ))}
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-5">
            {products.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        )}
      </section>
    </RevealOnScroll>
  );
}
