"use client";

import { ChevronLeft, ChevronRight, Image as ImageIcon } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";

import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import type { HeroBannerItem, PublicHeroBannersData } from "@/types/api";

interface BannerSlotCarouselProps {
  banners: HeroBannerItem[];
  intervalMs: number;
  className: string;
  size: "LARGE" | "SMALL";
}

function BannerSlotCarousel({
  banners,
  intervalMs,
  className,
  size,
}: BannerSlotCarouselProps) {
  const [slideIdx, setSlideIdx] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (banners.length <= 1 || paused) return;
    const timer = window.setInterval(() => {
      setSlideIdx((prev) => (prev + 1) % banners.length);
    }, intervalMs);
    return () => window.clearInterval(timer);
  }, [banners.length, intervalMs, paused]);

  const activeBanner =
    banners.length > 0 ? banners[slideIdx % banners.length] : null;

  return (
    <div
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      className={cn(
        "group relative overflow-hidden rounded-3xl border border-border bg-surface shadow-sm",
        className,
      )}
    >
      {activeBanner ? (
        <Link
          href={`/products/${activeBanner.product.slug}`}
          aria-label={activeBanner.title || activeBanner.product.name}
          className="block h-full w-full"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            key={activeBanner.id}
            src={activeBanner.imageUrl}
            alt={activeBanner.title || activeBanner.product.name}
            fetchPriority={size === "LARGE" ? "high" : "auto"}
            decoding="async"
            className="animate-page-in h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.02]"
          />
        </Link>
      ) : (
        <div
          aria-label="Empty hero banner slot"
          className="flex h-full w-full items-center justify-center bg-surface-subtle text-zinc-300"
        >
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-border bg-surface shadow-xs">
            <ImageIcon
              className={cn(
                "text-zinc-400",
                size === "LARGE" ? "h-8 w-8" : "h-6 w-6",
              )}
            />
          </div>
        </div>
      )}

      {banners.length > 1 && (
        <>
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              setSlideIdx(
                (prev) => (prev - 1 + banners.length) % banners.length,
              );
            }}
            aria-label="Previous banner"
            className={cn(
              "absolute top-1/2 left-2.5 z-10 flex -translate-y-1/2 items-center justify-center rounded-full bg-carbon/60 text-white transition-all hover:bg-carbon cursor-pointer",
              size === "LARGE"
                ? "h-9 w-9 opacity-90 sm:opacity-0 sm:group-hover:opacity-100"
                : "h-7 w-7 opacity-90 sm:opacity-0 sm:group-hover:opacity-100",
            )}
          >
            <ChevronLeft className={size === "LARGE" ? "h-5 w-5" : "h-4 w-4"} />
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              setSlideIdx((prev) => (prev + 1) % banners.length);
            }}
            aria-label="Next banner"
            className={cn(
              "absolute top-1/2 right-2.5 z-10 flex -translate-y-1/2 items-center justify-center rounded-full bg-carbon/60 text-white transition-all hover:bg-carbon cursor-pointer",
              size === "LARGE"
                ? "h-9 w-9 opacity-90 sm:opacity-0 sm:group-hover:opacity-100"
                : "h-7 w-7 opacity-90 sm:opacity-0 sm:group-hover:opacity-100",
            )}
          >
            <ChevronRight className={size === "LARGE" ? "h-5 w-5" : "h-4 w-4"} />
          </button>
          <div className="absolute bottom-2.5 left-1/2 z-10 flex -translate-x-1/2 items-center gap-1.5 rounded-full bg-carbon/55 px-2.5 py-1">
            {banners.map((b, idx) => (
              <button
                key={b.id}
                type="button"
                aria-label={`Slide ${idx + 1}`}
                onClick={(e) => {
                  e.preventDefault();
                  setSlideIdx(idx);
                }}
                className={cn(
                  "h-1.5 rounded-full transition-all cursor-pointer",
                  idx === slideIdx % banners.length
                    ? "w-5 bg-brand"
                    : "w-1.5 bg-white/65 hover:bg-white",
                )}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}

interface HeroBannersProps {
  bannerData?: PublicHeroBannersData;
  isLoading: boolean;
}

export function BentoHero({ bannerData, isLoading }: HeroBannersProps) {
  const mainBanners = bannerData?.slots.main ?? [];
  const sideTopBanners = bannerData?.slots.sideTop ?? [];
  const sideBottomBanners = bannerData?.slots.sideBottom ?? [];

  return (
    <section className="mx-auto max-w-[1440px] px-4 pt-5 pb-4 sm:px-6 lg:px-8">
      {isLoading ? (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          <Skeleton className="h-[240px] rounded-3xl sm:h-[380px] lg:col-span-8 lg:h-[460px]" />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-4 lg:h-[460px] lg:grid-cols-1 lg:grid-rows-2">
            <Skeleton className="h-[180px] rounded-3xl lg:h-full" />
            <Skeleton className="h-[180px] rounded-3xl lg:h-full" />
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          <BannerSlotCarousel
            banners={mainBanners}
            intervalMs={5200}
            size="LARGE"
            className="h-[240px] sm:h-[380px] lg:col-span-8 lg:h-[460px]"
          />

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-4 lg:h-[460px] lg:grid-cols-1 lg:grid-rows-2">
            <BannerSlotCarousel
              banners={sideTopBanners}
              intervalMs={6400}
              size="SMALL"
              className="h-[180px] lg:h-full"
            />
            <BannerSlotCarousel
              banners={sideBottomBanners}
              intervalMs={7600}
              size="SMALL"
              className="h-[180px] lg:h-full"
            />
          </div>
        </div>
      )}
    </section>
  );
}
