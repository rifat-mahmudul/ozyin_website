"use client";

import { ReactNode, Suspense } from "react";

import { AuthModal } from "@/components/shared/auth-modal";
import { CartDrawer } from "@/components/shared/cart-drawer";
import { CrossPageProductsStrip } from "@/components/shared/cross-page-products";
import { QuickViewModal } from "@/components/shared/quick-view-modal";
import { SearchModal } from "@/components/shared/search-modal";
import { StoreFooter } from "@/components/shared/store-footer";
import { StoreHeader } from "@/components/shared/store-header";
import { SupportChatWidget } from "@/components/shared/support-chat-widget";

export function StorefrontShell({
  children,
  showExploreProducts = true,
}: {
  children: ReactNode;
  showExploreProducts?: boolean;
}) {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <Suspense fallback={<div className="h-[108px] border-b border-border bg-surface lg:h-[153px]" />}>
        <StoreHeader />
      </Suspense>
      <main className="flex-1 animate-page-in">
        {children}
        {showExploreProducts && (
          <Suspense fallback={null}>
            <CrossPageProductsStrip />
          </Suspense>
        )}
      </main>
      <StoreFooter />
      <CartDrawer />
      <QuickViewModal />
      <SearchModal />
      <SupportChatWidget />
      <AuthModal />
    </div>
  );
}
