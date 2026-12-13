import { Suspense } from "react";

import {
  HeaderSpacerSkeleton,
  ProductDetailSkeleton,
} from "@/components/shared/store-skeletons";
import { ProductDetailView } from "@/features/products/product-detail-view";

async function ProductDetailLoader({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return <ProductDetailView key={slug} slug={slug} />;
}

export default function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-background">
          <HeaderSpacerSkeleton />
          <ProductDetailSkeleton />
        </div>
      }
    >
      <ProductDetailLoader params={params} />
    </Suspense>
  );
}
