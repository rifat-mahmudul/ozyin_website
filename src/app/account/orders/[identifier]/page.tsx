import { Suspense } from "react";

import { HeaderSpacerSkeleton } from "@/components/shared/store-skeletons";
import { Skeleton } from "@/components/ui/skeleton";
import { OrderDetailClient } from "@/features/account/order-detail-client";

async function OrderDetailLoader({
  params,
}: {
  params: Promise<{ identifier: string }>;
}) {
  const { identifier } = await params;
  return <OrderDetailClient identifier={identifier} />;
}

export default function AccountOrderDetailPage({
  params,
}: {
  params: Promise<{ identifier: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-background">
          <HeaderSpacerSkeleton />
          <div className="mx-auto max-w-[1440px] space-y-6 px-4 py-8 sm:px-6 lg:px-8">
            <Skeleton className="h-24 rounded-3xl" />
            <Skeleton className="h-96 rounded-3xl" />
          </div>
        </div>
      }
    >
      <OrderDetailLoader params={params} />
    </Suspense>
  );
}
