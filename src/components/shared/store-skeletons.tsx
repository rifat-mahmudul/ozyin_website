import { Skeleton } from "@/components/ui/skeleton";

export function HeaderSpacerSkeleton() {
  return (
    <div className="h-[108px] border-b border-border bg-surface lg:h-[153px]" />
  );
}

export function ProductCardSkeleton() {
  return (
    <div className="flex flex-col overflow-hidden rounded-2xl border border-border bg-surface">
      <Skeleton className="aspect-square w-full rounded-none" />
      <div className="flex flex-1 flex-col justify-between p-4">
        <div>
          <div className="flex items-center justify-between gap-2">
            <Skeleton className="h-3 w-16 rounded" />
            <Skeleton className="h-3 w-8 rounded" />
          </div>
          <Skeleton className="mt-2 h-4 w-full rounded" />
          <Skeleton className="mt-1.5 h-4 w-3/4 rounded" />
        </div>
        <div className="mt-4 space-y-3">
          <div className="flex items-baseline gap-2">
            <Skeleton className="h-5 w-24 rounded" />
            <Skeleton className="h-3.5 w-14 rounded" />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <Skeleton className="h-8 w-full rounded-lg" />
            <Skeleton className="h-8 w-full rounded-lg" />
          </div>
        </div>
      </div>
    </div>
  );
}

export function CategoryCardSkeleton() {
  return (
    <div className="flex flex-col items-center rounded-2xl border border-border bg-surface p-3">
      <Skeleton className="aspect-square w-full rounded-xl" />
      <Skeleton className="mt-3 h-4 w-3/4 rounded" />
    </div>
  );
}

export function ProductDetailSkeleton() {
  return (
    <div className="mx-auto max-w-[1440px] space-y-8 px-4 py-8 sm:px-6 lg:px-8">
      <Skeleton className="h-5 w-72 rounded" />
      <div className="grid gap-8 lg:grid-cols-12">
        <div className="space-y-3 lg:col-span-6">
          <Skeleton className="aspect-square w-full rounded-3xl" />
          <div className="grid grid-cols-5 gap-2.5">
            {Array.from({ length: 5 }).map((_, i) => (
              <Skeleton key={i} className="aspect-square rounded-xl" />
            ))}
          </div>
        </div>
        <div className="space-y-5 lg:col-span-6">
          <Skeleton className="h-5 w-28 rounded-full" />
          <Skeleton className="h-10 w-4/5 rounded-xl" />
          <Skeleton className="h-8 w-40 rounded-lg" />
          <Skeleton className="h-24 w-full rounded-2xl" />
          <div className="flex flex-wrap gap-2">
            {Array.from({ length: 3 }).map((_, i) => (
              <Skeleton key={i} className="h-10 w-24 rounded-xl" />
            ))}
          </div>
          <div className="grid grid-cols-2 gap-3 pt-2">
            <Skeleton className="h-12 w-full rounded-xl" />
            <Skeleton className="h-12 w-full rounded-xl" />
          </div>
        </div>
      </div>
    </div>
  );
}

export function ShopPageSkeleton() {
  return (
    <div className="min-h-screen bg-background">
      <HeaderSpacerSkeleton />
      <div className="mx-auto max-w-[1440px] px-4 py-8 sm:px-6 lg:px-8">
        <Skeleton className="h-[104px] w-full rounded-3xl" />
        <div className="mt-6 grid gap-6 lg:grid-cols-12">
          <aside className="hidden lg:col-span-3 lg:block">
            <Skeleton className="h-[520px] w-full rounded-2xl" />
          </aside>
          <div className="lg:col-span-9">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {Array.from({ length: 8 }).map((_, i) => (
                <ProductCardSkeleton key={i} />
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
