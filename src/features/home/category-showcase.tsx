"use client";

import { ArrowRight, Package } from "lucide-react";
import Link from "next/link";

import { CategoryCardSkeleton } from "@/components/shared/store-skeletons";
import type { CategorySummary } from "@/types/api";

interface CategoryShowcaseProps {
  categories: CategorySummary[];
  isLoading: boolean;
}

export function CategoryShowcase({
  categories,
  isLoading,
}: CategoryShowcaseProps) {
  // Prioritize categories that actually have active products & clear images
  const displayCategories = [...categories]
    .sort((a, b) => b._count.products - a._count.products)
    .slice(0, 8);

  return (
    <section className="mx-auto max-w-[1440px] px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold tracking-tight text-foreground sm:text-[28px]">
            Featured Categories
          </h2>
          <p className="mt-1 text-xs text-muted-foreground sm:text-sm">
            Explore our wide range of tech products
          </p>
        </div>

        <Link
          href="/shop"
          className="inline-flex items-center gap-1 text-xs font-semibold text-brand transition-colors hover:text-brand-hover hover:underline sm:text-sm"
        >
          Browse All
          <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
        </Link>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-8">
          {Array.from({ length: 8 }).map((_, i) => (
            <CategoryCardSkeleton key={i} />
          ))}
        </div>
      ) : displayCategories.length === 0 ? (
        <div className="rounded-2xl border border-border bg-surface p-8 text-center text-sm text-muted-foreground">
          No categories available right now.
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-8">
          {displayCategories.map((cat) => (
            <Link
              key={cat.id}
              href={`/shop?category=${encodeURIComponent(cat.slug)}`}
              className="group flex flex-col items-center overflow-hidden rounded-2xl border border-border bg-surface p-3 text-center transition-all duration-200 hover:-translate-y-0.5 hover:border-brand/60 hover:shadow-md"
            >
              <div className="flex aspect-square w-full items-center justify-center overflow-hidden rounded-xl bg-surface-subtle p-3">
                {cat.image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={cat.image}
                    alt={cat.name}
                    className="h-full w-full object-contain transition-transform duration-300 group-hover:scale-108"
                  />
                ) : (
                  <Package className="h-10 w-10 text-zinc-300" />
                )}
              </div>

              <h3 className="mt-3 line-clamp-2 text-xs font-semibold text-foreground transition-colors group-hover:text-brand sm:text-sm">
                {cat.name}
              </h3>
            </Link>
          ))}
        </div>
      )}
    </section>
  );
}
