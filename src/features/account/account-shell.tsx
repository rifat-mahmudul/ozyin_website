"use client";

import {
  LogOut,
  MapPin,
  Package,
  ShieldCheck,
  User,
} from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ReactNode } from "react";
import { useQueryClient } from "@tanstack/react-query";

import { useStore } from "@/components/providers/store-provider";
import { StorefrontShell } from "@/components/shared/storefront-shell";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/components/ui/toast";
import { cn, getInitials } from "@/lib/utils";
import { logoutRequest } from "@/services/auth.service";

const NAV_ITEMS = [
  { href: "/account", label: "Profile & Activity", icon: User },
  { href: "/account/orders", label: "My Orders", icon: Package },
  { href: "/account/addresses", label: "Saved Addresses", icon: MapPin },
  { href: "/account/security", label: "Security & Sessions", icon: ShieldCheck },
];

export function AccountShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const queryClient = useQueryClient();
  const toast = useToast();
  const { user, isAuthenticated, isAuthLoading, openAuthModal } = useStore();

  const handleLogout = async () => {
    await logoutRequest();
    queryClient.setQueryData(["auth", "me"], null);
    queryClient.removeQueries({ queryKey: ["account"] });
    queryClient.removeQueries({ queryKey: ["support-chat"] });
    queryClient.removeQueries({ queryKey: ["store", "review-eligibility"] });
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ["auth"] }),
      queryClient.invalidateQueries({ queryKey: ["store", "cart"] }),
    ]);
    toast.info("Signed out");
    router.push("/");
  };

  return (
    <StorefrontShell>
      <div className="mx-auto max-w-[1440px] px-4 py-8 sm:px-6 lg:px-8">
        {isAuthLoading ? (
          <div className="grid gap-6 lg:grid-cols-12">
            <Skeleton className="h-72 rounded-3xl lg:col-span-3" />
            <Skeleton className="h-96 rounded-3xl lg:col-span-9" />
          </div>
        ) : !isAuthenticated || !user ? (
          <div className="mx-auto max-w-md rounded-3xl border border-border bg-surface p-8 text-center shadow-xs">
            <ShieldCheck className="mx-auto h-10 w-10 text-brand" />
            <h1 className="mt-3 text-lg font-bold text-foreground">
              Sign in required
            </h1>
            <p className="mt-1 text-xs text-muted-foreground">
              Access your OZYIN order timeline, saved addresses, and active security sessions.
            </p>
            <div className="mt-5 flex flex-col gap-2.5 sm:flex-row">
              <Button
                type="button"
                className="flex-1"
                onClick={() => openAuthModal("LOGIN")}
              >
                Sign In
              </Button>
              <Button
                type="button"
                variant="outline"
                className="flex-1"
                onClick={() => openAuthModal("REGISTER")}
              >
                Create Account
              </Button>
            </div>
          </div>
        ) : (
          <div className="grid gap-6 lg:grid-cols-12">
            <aside className="lg:col-span-3 print:hidden">
              <div className="sticky top-28 overflow-hidden rounded-3xl border border-border bg-surface p-4 shadow-xs">
                <div className="flex items-center gap-3 border-b border-border pb-4">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-carbon text-xs font-bold text-white">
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
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold text-foreground">
                      {user.name}
                    </p>
                    <p className="truncate text-[11px] text-muted-foreground">
                      {user.email}
                    </p>
                  </div>
                </div>

                <nav className="mt-3 space-y-1">
                  {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
                    const active =
                      href === "/account"
                        ? pathname === "/account"
                        : pathname.startsWith(href);

                    return (
                      <Link
                        key={href}
                        href={href}
                        className={cn(
                          "flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-xs font-semibold transition-colors",
                          active
                            ? "bg-carbon text-white"
                            : "text-muted-foreground hover:bg-surface-muted hover:text-foreground",
                        )}
                      >
                        <Icon className="h-4 w-4 text-brand" />
                        {label}
                      </Link>
                    );
                  })}
                </nav>

                <button
                  type="button"
                  onClick={() => void handleLogout()}
                  className="mt-4 flex w-full items-center gap-2 rounded-xl border border-red-200 px-3 py-2 text-xs font-semibold text-red-600 hover:bg-red-50 cursor-pointer"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  Sign Out
                </button>
              </div>
            </aside>

            <div className="lg:col-span-9">{children}</div>
          </div>
        )}
      </div>
    </StorefrontShell>
  );
}
