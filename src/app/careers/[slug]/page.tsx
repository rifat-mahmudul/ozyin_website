import { Suspense } from "react";

import { HeaderSpacerSkeleton } from "@/components/shared/store-skeletons";
import { Skeleton } from "@/components/ui/skeleton";
import { CareerDetailClient } from "@/features/careers/career-detail-client";

async function CareerDetailLoader({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return <CareerDetailClient slug={slug} />;
}

export default function CareerDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-background">
          <HeaderSpacerSkeleton />
          <div className="mx-auto max-w-5xl space-y-6 px-4 py-8 sm:px-6">
            <Skeleton className="h-36 rounded-3xl" />
            <Skeleton className="h-80 rounded-3xl" />
          </div>
        </div>
      }
    >
      <CareerDetailLoader params={params} />
    </Suspense>
  );
}
