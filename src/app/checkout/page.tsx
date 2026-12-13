import { Suspense } from "react";

import { HeaderSpacerSkeleton } from "@/components/shared/store-skeletons";
import { Skeleton } from "@/components/ui/skeleton";
import { CheckoutWorkspace } from "@/features/checkout/checkout-workspace";

export default function CheckoutPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-background">
          <HeaderSpacerSkeleton />
          <div className="mx-auto max-w-[1440px] px-4 py-8 sm:px-6 lg:px-8">
            <div className="grid gap-8 lg:grid-cols-12">
              <div className="space-y-6 lg:col-span-7">
                <Skeleton className="h-56 w-full rounded-3xl" />
                <Skeleton className="h-48 w-full rounded-3xl" />
              </div>
              <div className="lg:col-span-5">
                <Skeleton className="h-[420px] w-full rounded-3xl" />
              </div>
            </div>
          </div>
        </div>
      }
    >
      <CheckoutWorkspace />
    </Suspense>
  );
}
