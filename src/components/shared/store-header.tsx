"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  ChevronDown,
  Flame,
  Headphones,
  Layers,
  LogOut,
  MapPin,
  Menu,
  Package,
  Search,
  ShieldCheck,
  ShoppingBag,
  Tag,
  Truck,
  User,
  X,
} from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { FormEvent, useEffect, useRef, useState } from "react";

import { useStore } from "@/components/providers/store-provider";
import { BrandLogo } from "@/components/shared/brand-logo";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";
import { cn, formatBdt, getInitials } from "@/lib/utils";
import { logoutRequest } from "@/services/auth.service";
import {
  fetchBrands,
  fetchCategories,
} from "@/services/catalog.service";
import {
  fetchActiveBundles,
  fetchActiveFlashSales,
} from "@/services/checkout.service";

export function StoreHeader() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const queryClient = useQueryClient();
  const toast = useToast();
  const {
    user,
    isAuthenticated,
    settings,
    cart,
    openCart,
    openSupport,
    openAuthModal,
    openSearchModal,
    saveSearchHistory,
  } = useStore();

  const [searchTerm, setSearchTerm] = useState("");
  const [brandsOpen, setBrandsOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [hideMainNav, setHideMainNav] = useState(false);

  const brandsRef = useRef<HTMLDivElement>(null);
  const accountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let lastY = window.scrollY;
    let anchorY = window.scrollY;
    let lastDir: "up" | "down" | null = null;
    let rafId = 0;

    const update = () => {
      rafId = 0;
      const currentY = Math.max(0, window.scrollY);

      if (currentY <= 40) {
        setHideMainNav(false);
        anchorY = currentY;
        lastY = currentY;
        lastDir = null;
        return;
      }

      const delta = currentY - lastY;
      if (Math.abs(delta) < 1) return;

      const dir: "up" | "down" = delta > 0 ? "down" : "up";
      if (dir !== lastDir) {
        anchorY = lastY;
        lastDir = dir;
      }

      if (dir === "down" && currentY > 100 && currentY - anchorY > 20) {
        setHideMainNav(true);
        setAccountOpen(false);
      } else if (dir === "up" && anchorY - currentY > 18) {
        setHideMainNav(false);
      }

      lastY = currentY;
    };

    const onScroll = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(update);
      }
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      if (brandsRef.current && !brandsRef.current.contains(target)) {
        setBrandsOpen(false);
      }
      if (accountRef.current && !accountRef.current.contains(target)) {
        setAccountOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  const categoriesQuery = useQuery({
    queryKey: ["store", "header-categories"],
    queryFn: () => fetchCategories({ limit: 30 }),
    staleTime: 10 * 60 * 1000,
  });

  const brandsQuery = useQuery({
    queryKey: ["store", "header-brands"],
    queryFn: () => fetchBrands({ limit: 30 }),
    staleTime: 10 * 60 * 1000,
  });

  const flashSalesQuery = useQuery({
    queryKey: ["store", "flash-sales"],
    queryFn: fetchActiveFlashSales,
    staleTime: 60 * 1000,
  });

  const bundlesQuery = useQuery({
    queryKey: ["store", "bundles"],
    queryFn: fetchActiveBundles,
    staleTime: 60 * 1000,
  });

  const allCategories = categoriesQuery.data?.items ?? [];
  const navCategories = allCategories
    .filter((c) => c._count.products > 0 || !c.parentId)
    .sort((a, b) => b._count.products - a._count.products)
    .slice(0, 7);

  const brands = brandsQuery.data?.items ?? [];
  const hasFlashSales = (flashSalesQuery.data?.length ?? 0) > 0;
  const hasBundles = (bundlesQuery.data?.length ?? 0) > 0;
  const activeCategorySlug =
    pathname === "/shop" ? searchParams.get("category") : null;
  const activeBrandSlug =
    pathname === "/shop" ? searchParams.get("brand") : null;
  const cartCount = cart?.itemCount ?? 0;

  const handleSearchSubmit = (e: FormEvent) => {
    e.preventDefault();
    const q = searchTerm.trim();
    if (q.length >= 2) saveSearchHistory(q);
    setMobileMenuOpen(false);
    router.push(q ? `/shop?search=${encodeURIComponent(q)}` : "/shop");
  };

  const handleLogout = async () => {
    setAccountOpen(false);
    await logoutRequest();
    queryClient.setQueryData(["auth", "me"], null);
    queryClient.removeQueries({ queryKey: ["account"] });
    queryClient.removeQueries({ queryKey: ["support-chat"] });
    queryClient.removeQueries({ queryKey: ["store", "review-eligibility"] });
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ["auth"] }),
      queryClient.invalidateQueries({ queryKey: ["store", "cart"] }),
    ]);
    toast.info("You have signed out");
    if (pathname.startsWith("/account")) {
      router.push("/");
    }
  };

  return (
    <>
      <div aria-hidden="true" className="h-[108px] lg:h-[153px] print:hidden" />
      <header
        className={cn(
          "fixed inset-x-0 top-0 z-40 w-full transition-transform duration-[400ms] ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform print:hidden",
          hideMainNav ? "lg:-translate-y-[108px]" : "translate-y-0",
        )}
      >
        <div className="relative z-20 h-[108px] border-b border-border bg-surface shadow-sm lg:shadow-none">
          {/* Row 1: Polished Store Topbar */}
          <div className="border-b border-white/10 bg-[#0d1017] text-zinc-300">
            <div className="mx-auto flex h-9 max-w-[1440px] items-center justify-between gap-4 px-4 text-xs sm:px-6 lg:px-8">
          <div className="flex items-center gap-4 overflow-hidden whitespace-nowrap">
            <span className="inline-flex items-center gap-1.5 font-medium text-white">
              <span className="h-1.5 w-1.5 rounded-full bg-brand animate-pulse" />
              Verified Tech Gear &amp; Gadgets
            </span>
            <span className="hidden text-zinc-600 sm:inline">|</span>
            <span className="hidden items-center gap-1.5 text-zinc-300 sm:inline-flex">
              <Truck className="h-3.5 w-3.5 text-brand" />
              Dhaka{" "}
              {formatBdt(settings?.insideDhakaDeliveryCharge ?? 60, {
                compactDecimals: true,
              })}{" "}
              • Outside Dhaka{" "}
              {formatBdt(settings?.outsideDhakaDeliveryCharge ?? 120, {
                compactDecimals: true,
              })}
            </span>
            <span className="hidden text-zinc-600 lg:inline">|</span>
            <span className="hidden text-zinc-300 lg:inline">
              Cash on Delivery • bKash • Nagad
            </span>
          </div>

          <div className="flex shrink-0 items-center gap-4 text-xs font-medium">
            <Link
              href="/account/orders"
              className="hidden text-zinc-300 transition-colors hover:text-white sm:inline-block"
            >
              Track Orders
            </Link>
            <span className="hidden text-zinc-700 sm:inline">•</span>
            <button
              type="button"
              onClick={openSupport}
              className="inline-flex items-center gap-1.5 text-zinc-200 transition-colors hover:text-brand cursor-pointer"
            >
              <Headphones className="h-3.5 w-3.5 text-brand" />
              <span>Help &amp; Support</span>
            </button>
            <span className="hidden text-zinc-700 md:inline">•</span>
            <Link
              href="/careers"
              className="hidden text-zinc-300 transition-colors hover:text-white md:inline-block"
            >
              Careers
            </Link>
          </div>
        </div>
      </div>

      {/* Row 2: Brand Logo + Search Bar + User Actions */}
      <div className="mx-auto flex h-[70px] max-w-[1440px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-label="Open menu"
            aria-expanded={mobileMenuOpen}
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-border text-foreground hover:bg-surface-muted lg:hidden cursor-pointer"
          >
            {mobileMenuOpen ? (
              <X className="h-5 w-5" />
            ) : (
              <Menu className="h-5 w-5" />
            )}
          </button>

          <Link href="/" className="shrink-0" aria-label="OZYIN Home">
            <BrandLogo size="md" />
          </Link>
        </div>

        {/* Wide Spotlight Search Trigger */}
        <div className="hidden max-w-2xl flex-1 md:block">
          <button
            type="button"
            onClick={openSearchModal}
            className="group flex h-11 w-full items-center justify-between gap-3 rounded-xl border border-border bg-surface-subtle pr-2 pl-4 text-left transition-all hover:border-brand/60 hover:bg-surface cursor-pointer"
          >
            <span className="flex items-center gap-3 min-w-0">
              <Search className="h-4 w-4 shrink-0 text-muted-foreground transition-colors group-hover:text-brand" />
              <span className="truncate text-sm text-muted-foreground">
                Search phones, earbuds, smartwatches, chargers...
              </span>
            </span>
            <span className="flex shrink-0 items-center gap-2">
              <kbd className="hidden rounded-md border border-border bg-surface px-1.5 py-0.5 font-mono text-[10px] font-semibold text-muted-foreground lg:inline-block">
                Ctrl K
              </kbd>
              <span className="rounded-lg bg-brand px-3.5 py-1.5 text-xs font-semibold text-white transition-colors group-hover:bg-brand-hover">
                Search
              </span>
            </span>
          </button>
        </div>

        {/* Right Actions: Mobile Search + Flash Deals + Bundles + Account + Cart */}
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={openSearchModal}
            aria-label="Open product search"
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-border bg-surface-subtle text-foreground hover:border-brand/50 hover:text-brand md:hidden cursor-pointer"
          >
            <Search className="h-4 w-4" />
          </button>

          <Link
            href="/flash-sales"
            className={cn(
              "animate-flash-pill relative hidden items-center gap-1.5 overflow-hidden rounded-xl px-3.5 py-2 text-xs font-bold text-white transition-transform hover:scale-[1.03] active:scale-[0.98] lg:inline-flex",
              pathname === "/flash-sales"
                ? "bg-carbon ring-2 ring-brand"
                : "bg-gradient-to-r from-[#d93f00] via-brand to-[#ff7229]",
            )}
          >
            <Flame className="animate-flame-pulse h-4 w-4 text-amber-200" />
            <span>Flash Deals</span>
            <span className="relative flex h-2 w-2">
              <span
                className={cn(
                  "absolute inline-flex h-full w-full rounded-full bg-white opacity-75",
                  hasFlashSales ? "animate-ping" : "animate-pulse",
                )}
              />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-white" />
            </span>
          </Link>

          {hasBundles && (
            <Link
              href="/bundles"
              className="hidden items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2 text-xs font-bold text-emerald-700 transition-colors hover:bg-emerald-600 hover:text-white xl:inline-flex"
            >
              <Layers className="h-4 w-4" />
              Bundles
            </Link>
          )}

          {isAuthenticated && user ? (
            <div ref={accountRef} className="relative">
              <button
                type="button"
                onClick={() => setAccountOpen((v) => !v)}
                className="inline-flex h-10 items-center gap-2 rounded-xl border border-border bg-surface px-3 text-xs font-semibold text-foreground transition-colors hover:bg-surface-muted cursor-pointer"
              >
                <span className="flex h-6 w-6 items-center justify-center overflow-hidden rounded-full bg-carbon text-[10px] font-bold text-white">
                  {user.avatar ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={user.avatar}
                      alt={user.name}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    getInitials(user.name)
                  )}
                </span>
                <span className="hidden max-w-[100px] truncate sm:inline text-sm">
                  {user.name.split(" ")[0]}
                </span>
                <ChevronDown className="h-4 w-4 text-muted-foreground" />
              </button>

              {accountOpen && (
                <div className="animate-modal-pop absolute right-0 z-50 mt-2 w-56 overflow-hidden rounded-2xl border border-border bg-surface shadow-2xl">
                  <div className="border-b border-border px-4 py-3">
                    <p className="truncate text-sm font-semibold text-foreground">
                      {user.name}
                    </p>
                    <p className="truncate text-xs text-muted-foreground">
                      {user.email}
                    </p>
                  </div>
                  <div className="p-1.5 text-sm">
                    <Link
                      href="/account"
                      onClick={() => setAccountOpen(false)}
                      className="flex items-center gap-2 rounded-lg px-3 py-2 font-medium text-foreground hover:bg-surface-muted"
                    >
                      <User className="h-4 w-4 text-brand" />
                      My Profile
                    </Link>
                    <Link
                      href="/account/orders"
                      onClick={() => setAccountOpen(false)}
                      className="flex items-center gap-2 rounded-lg px-3 py-2 font-medium text-foreground hover:bg-surface-muted"
                    >
                      <Package className="h-4 w-4 text-brand" />
                      My Orders
                    </Link>
                    <Link
                      href="/account/addresses"
                      onClick={() => setAccountOpen(false)}
                      className="flex items-center gap-2 rounded-lg px-3 py-2 font-medium text-foreground hover:bg-surface-muted"
                    >
                      <MapPin className="h-4 w-4 text-brand" />
                      Saved Addresses
                    </Link>
                    <Link
                      href="/account/security"
                      onClick={() => setAccountOpen(false)}
                      className="flex items-center gap-2 rounded-lg px-3 py-2 font-medium text-foreground hover:bg-surface-muted"
                    >
                      <ShieldCheck className="h-4 w-4 text-brand" />
                      Security
                    </Link>
                  </div>
                  <div className="border-t border-border p-1.5">
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold text-red-600 hover:bg-red-50 cursor-pointer"
                    >
                      <LogOut className="h-4 w-4" />
                      Sign Out
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="hidden items-center gap-2 sm:flex">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => openAuthModal("LOGIN")}
                className="text-sm font-semibold"
              >
                Sign In
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => openAuthModal("REGISTER")}
                className="text-sm font-semibold"
              >
                Sign Up
              </Button>
            </div>
          )}

          <button
            type="button"
            onClick={openCart}
            className="relative inline-flex h-10 items-center gap-2.5 rounded-xl bg-carbon px-4 text-sm font-semibold text-white transition-colors hover:bg-brand cursor-pointer"
          >
            <ShoppingBag className="h-4 w-4" />
            <span className="hidden sm:inline">Cart</span>
            <span className="inline-flex min-w-5 items-center justify-center rounded-md bg-brand px-1.5 py-0.5 font-mono text-xs font-bold text-white">
              {cartCount}
            </span>
          </button>
        </div>
      </div>
        </div>

      {/* Row 3: Sticky Category & Brands Bar (stays pinned at top on scroll down) */}
      <div className="relative z-10 hidden lg:block">
        <nav className="h-[45px] border-b border-border bg-surface-subtle shadow-[0_6px_18px_-10px_rgba(12,14,20,0.14)]">
          <div className="mx-auto flex h-full max-w-[1440px] items-center justify-between gap-6 px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-6">
            <Link
              href="/shop"
              className={cn(
                "text-sm font-semibold whitespace-nowrap transition-colors",
                pathname === "/shop" && !activeCategorySlug && !activeBrandSlug
                  ? "text-brand"
                  : "text-foreground hover:text-brand",
              )}
            >
              All Products
            </Link>

            {navCategories.map((cat) => (
              <Link
                key={cat.id}
                href={`/shop?category=${encodeURIComponent(cat.slug)}`}
                className={cn(
                  "text-sm font-medium whitespace-nowrap transition-colors",
                  activeCategorySlug === cat.slug
                    ? "font-semibold text-brand"
                    : "text-zinc-700 hover:text-brand",
                )}
              >
                {cat.name}
              </Link>
            ))}

            {/* Brands Dropdown */}
            {brands.length > 0 && (
              <div ref={brandsRef} className="relative">
                <button
                  type="button"
                  onClick={() => setBrandsOpen((v) => !v)}
                  className={cn(
                    "inline-flex items-center gap-1 text-sm font-medium whitespace-nowrap transition-colors cursor-pointer",
                    brandsOpen || activeBrandSlug
                      ? "font-semibold text-brand"
                      : "text-zinc-700 hover:text-brand",
                  )}
                >
                  Brands
                  <ChevronDown
                    className={cn(
                      "h-3.5 w-3.5 transition-transform",
                      brandsOpen && "rotate-180",
                    )}
                  />
                </button>

                {brandsOpen && (
                  <div className="animate-modal-pop absolute top-full left-0 z-50 mt-2.5 w-[460px] rounded-2xl border border-border bg-surface p-4 shadow-2xl">
                    <div className="mb-3 flex items-center justify-between border-b border-border pb-2.5">
                      <div>
                        <p className="text-xs font-bold tracking-wide text-foreground uppercase">
                          Official Brands
                        </p>
                        <p className="text-[11px] text-muted-foreground">
                          Select a brand to filter matching products
                        </p>
                      </div>
                      <Link
                        href="/shop"
                        onClick={() => setBrandsOpen(false)}
                        className="text-xs font-semibold text-brand hover:underline"
                      >
                        All Products →
                      </Link>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      {brands.map((b) => (
                        <Link
                          key={b.id}
                          href={`/shop?brand=${encodeURIComponent(b.slug)}`}
                          onClick={() => setBrandsOpen(false)}
                          className={cn(
                            "group/brand flex items-center gap-3 rounded-xl border p-2.5 transition-all",
                            activeBrandSlug === b.slug
                              ? "border-brand bg-brand-soft text-brand"
                              : "border-transparent bg-surface-subtle text-foreground hover:border-brand/35 hover:bg-surface",
                          )}
                        >
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-border bg-white p-1.5">
                            {b.logo ? (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img
                                src={b.logo}
                                alt={b.name}
                                className="h-full w-full object-contain"
                              />
                            ) : (
                              <span className="text-xs font-bold text-foreground group-hover/brand:text-brand">
                                {b.name.slice(0, 2).toUpperCase()}
                              </span>
                            )}
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-xs font-bold">
                              {b.name}
                            </p>
                            <p className="text-[11px] text-muted-foreground">
                              {b._count.products} products
                            </p>
                          </div>
                        </Link>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
        </nav>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="pointer-events-auto max-h-[calc(100dvh-108px)] overflow-y-auto border-t border-border bg-surface px-4 py-4 shadow-xl lg:hidden">
          <form onSubmit={handleSearchSubmit} className="mb-3 flex gap-2">
            <input
              type="search"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search phones, laptops, earbuds..."
              className="h-10 flex-1 rounded-xl border border-border bg-surface-subtle px-3 text-sm focus:border-brand focus:outline-none"
            />
            <Button type="submit" size="sm">
              Search
            </Button>
          </form>

          <div className="grid grid-cols-2 gap-2 text-sm font-semibold">
            <Link
              href="/shop"
              onClick={() => setMobileMenuOpen(false)}
              className="rounded-xl border border-border px-3 py-2.5"
            >
              All Products
            </Link>
            <Link
              href="/flash-sales"
              onClick={() => setMobileMenuOpen(false)}
              className="rounded-xl border border-border px-3 py-2.5 text-brand"
            >
              Flash Deals
            </Link>
            {hasBundles && (
              <Link
                href="/bundles"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-xl border border-border px-3 py-2.5 text-emerald-700"
              >
                Bundles
              </Link>
            )}
            <Link
              href="/about"
              onClick={() => setMobileMenuOpen(false)}
              className="rounded-xl border border-border px-3 py-2.5"
            >
              About Us
            </Link>
            <Link
              href="/contact"
              onClick={() => setMobileMenuOpen(false)}
              className="rounded-xl border border-border px-3 py-2.5"
            >
              Contact
            </Link>
            <Link
              href="/support"
              onClick={() => setMobileMenuOpen(false)}
              className="rounded-xl border border-border px-3 py-2.5"
            >
              Help &amp; Support
            </Link>
            {navCategories.slice(0, 6).map((cat) => (
              <Link
                key={cat.id}
                href={`/shop?category=${encodeURIComponent(cat.slug)}`}
                onClick={() => setMobileMenuOpen(false)}
                className="truncate rounded-xl border border-border px-3 py-2.5 text-zinc-700"
              >
                {cat.name}
              </Link>
            ))}
            {brands.slice(0, 4).map((b) => (
              <Link
                key={b.id}
                href={`/shop?brand=${encodeURIComponent(b.slug)}`}
                onClick={() => setMobileMenuOpen(false)}
                className="inline-flex items-center gap-1.5 truncate rounded-xl border border-border bg-surface-subtle px-3 py-2.5 text-xs text-foreground"
              >
                <Tag className="h-3.5 w-3.5 text-brand" />
                {b.name}
              </Link>
            ))}
            {!isAuthenticated ? (
              <>
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    openAuthModal("LOGIN");
                  }}
                  className="rounded-xl bg-carbon px-3 py-2.5 text-center text-white cursor-pointer"
                >
                  Sign In
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    openAuthModal("REGISTER");
                  }}
                  className="rounded-xl bg-brand px-3 py-2.5 text-center text-white cursor-pointer"
                >
                  Sign Up
                </button>
              </>
            ) : (
              <Link
                href="/account/orders"
                onClick={() => setMobileMenuOpen(false)}
                className="col-span-2 rounded-xl bg-surface-muted px-3 py-2.5 text-center"
              >
                My Account &amp; Orders
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
    </>
  );
}
