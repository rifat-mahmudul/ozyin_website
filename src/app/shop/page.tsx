import { Suspense } from "react";

import { ShopPageSkeleton } from "@/components/shared/store-skeletons";
import { ShopCatalog } from "@/features/catalog/shop-catalog";

export default function ShopPage() {
  return (
    <Suspense fallback={<ShopPageSkeleton />}>
      <ShopCatalog />
    </Suspense>
  );
}
