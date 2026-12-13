"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useState,
  useSyncExternalStore,
} from "react";

import { useToast } from "@/components/ui/toast";
import { getErrorMessage } from "@/lib/utils";
import { fetchCurrentUser } from "@/services/auth.service";
import {
  addCartItem,
  clearCart,
  fetchCart,
  mergeGuestCart,
  removeCartItem,
  updateCartItemQty,
} from "@/services/cart.service";
import { fetchPublicSettings } from "@/services/checkout.service";
import type {
  ActiveBundle,
  CartData,
  PublicStoreSettings,
  UserProfile,
} from "@/types/api";

const RECENT_SLUGS_KEY = "ozyin_recent_slugs";
const SEARCH_HISTORY_KEY = "ozyin_search_history";
const SEARCH_HISTORY_EVENT = "ozyin:search-history-change";
const EMPTY_HISTORY: string[] = [];
let cachedHistoryRaw: string | null = null;
let cachedHistoryList: string[] = EMPTY_HISTORY;

function getSearchHistorySnapshot(): string[] {
  if (typeof window === "undefined") return EMPTY_HISTORY;
  try {
    const raw = window.localStorage.getItem(SEARCH_HISTORY_KEY);
    if (!raw) {
      cachedHistoryRaw = null;
      cachedHistoryList = EMPTY_HISTORY;
      return EMPTY_HISTORY;
    }
    if (raw === cachedHistoryRaw) return cachedHistoryList;
    const parsed = JSON.parse(raw);
    const sanitized = Array.isArray(parsed)
      ? parsed.filter((x): x is string => typeof x === "string" && x.trim().length > 0).slice(0, 8)
      : EMPTY_HISTORY;
    cachedHistoryRaw = raw;
    cachedHistoryList = sanitized;
    return sanitized;
  } catch {
    return EMPTY_HISTORY;
  }
}

function getSearchHistoryServerSnapshot(): string[] {
  return EMPTY_HISTORY;
}

function subscribeSearchHistory(callback: () => void): () => void {
  if (typeof window === "undefined") return () => undefined;
  const onStorage = (e: StorageEvent) => {
    if (e.key === SEARCH_HISTORY_KEY) callback();
  };
  window.addEventListener("storage", onStorage);
  window.addEventListener(SEARCH_HISTORY_EVENT, callback);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(SEARCH_HISTORY_EVENT, callback);
  };
}

export type AuthModalMode =
  | "LOGIN"
  | "LOGIN_OTP"
  | "REGISTER"
  | "VERIFY_EMAIL"
  | "FORGOT_PASSWORD"
  | "RESET_PASSWORD";

interface StoreContextValue {
  user: UserProfile | null;
  isAuthenticated: boolean;
  isAuthLoading: boolean;
  refetchUser: () => Promise<unknown>;
  handlePostLoginSync: () => Promise<void>;
  settings: PublicStoreSettings | null;
  cart: CartData | null;
  isCartLoading: boolean;
  isCartMutating: boolean;
  cartOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
  quickViewSlug: string | null;
  openQuickView: (slug: string) => void;
  closeQuickView: () => void;
  supportOpen: boolean;
  openSupport: () => void;
  closeSupport: () => void;
  searchModalOpen: boolean;
  openSearchModal: () => void;
  closeSearchModal: () => void;
  searchHistory: string[];
  saveSearchHistory: (query: string) => void;
  removeSearchHistoryItem: (query: string) => void;
  clearSearchHistory: () => void;
  authModalMode: AuthModalMode | null;
  authModalEmail: string;
  authModalChallengeId: string;
  authModalOtpDestination: string;
  authModalOtpChannel: "EMAIL" | "SMS";
  openAuthModal: (
    mode?: AuthModalMode,
    options?: {
      email?: string;
      challengeId?: string;
      destination?: string;
      channel?: "EMAIL" | "SMS";
    },
  ) => void;
  closeAuthModal: () => void;
  addToCart: (input: {
    variantId: string;
    quantity?: number;
    productName?: string;
    openDrawer?: boolean;
    silent?: boolean;
  }) => Promise<boolean>;
  addBundleToCart: (
    bundle: ActiveBundle,
    options?: { openDrawer?: boolean },
  ) => Promise<boolean>;
  updateCartQty: (variantId: string, quantity: number) => Promise<void>;
  removeItemFromCart: (variantId: string) => Promise<void>;
  emptyCart: () => Promise<void>;
  recordLocalRecentSlug: (slug: string) => void;
  getLocalRecentSlugs: () => string[];
}

const StoreContext = createContext<StoreContextValue | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const toast = useToast();

  const [cartOpen, setCartOpen] = useState(false);
  const [quickViewSlug, setQuickViewSlug] = useState<string | null>(null);
  const [supportOpen, setSupportOpen] = useState(false);
  const [searchModalOpen, setSearchModalOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState<AuthModalMode | null>(
    null,
  );
  const [authModalEmail, setAuthModalEmail] = useState("");
  const [authModalChallengeId, setAuthModalChallengeId] = useState("");
  const [authModalOtpDestination, setAuthModalOtpDestination] = useState("");
  const [authModalOtpChannel, setAuthModalOtpChannel] = useState<
    "EMAIL" | "SMS"
  >("EMAIL");

  const authQuery = useQuery({
    queryKey: ["auth", "me"],
    queryFn: fetchCurrentUser,
    retry: false,
    staleTime: 60 * 1000,
  });

  const settingsQuery = useQuery({
    queryKey: ["store", "settings"],
    queryFn: fetchPublicSettings,
    staleTime: 120 * 1000,
  });

  const cartQuery = useQuery({
    queryKey: ["store", "cart"],
    queryFn: fetchCart,
    staleTime: 15 * 1000,
  });

  const addMutation = useMutation({
    mutationFn: addCartItem,
    onSuccess: (nextCart) => {
      queryClient.setQueryData(["store", "cart"], nextCart);
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ variantId, quantity }: { variantId: string; quantity: number }) =>
      updateCartItemQty(variantId, quantity),
    onSuccess: (nextCart) => {
      queryClient.setQueryData(["store", "cart"], nextCart);
    },
  });

  const removeMutation = useMutation({
    mutationFn: removeCartItem,
    onSuccess: (nextCart) => {
      queryClient.setQueryData(["store", "cart"], nextCart);
    },
  });

  const clearMutation = useMutation({
    mutationFn: clearCart,
    onSuccess: (nextCart) => {
      queryClient.setQueryData(["store", "cart"], nextCart);
    },
  });

  const addToCart = useCallback(
    async ({
      variantId,
      quantity = 1,
      productName,
      openDrawer = true,
      silent = false,
    }: {
      variantId: string;
      quantity?: number;
      productName?: string;
      openDrawer?: boolean;
      silent?: boolean;
    }): Promise<boolean> => {
      try {
        await addMutation.mutateAsync({ variantId, quantity });
        if (!silent) {
          toast.success(
            "Added to Cart",
            productName ? `${productName} (${quantity}x)` : "Item updated in your cart.",
          );
        }
        if (openDrawer) {
          setCartOpen(true);
        }
        return true;
      } catch (err) {
        if (!silent) {
          toast.error("Could not add item", getErrorMessage(err));
        }
        return false;
      }
    },
    [addMutation, toast],
  );

  const addBundleToCart = useCallback(
    async (
      bundle: ActiveBundle,
      options?: { openDrawer?: boolean },
    ): Promise<boolean> => {
      const openDrawer = options?.openDrawer ?? true;
      try {
        let latestCart: CartData | null = null;
        for (const item of bundle.items) {
          latestCart = await addCartItem({
            variantId: item.variantId,
            quantity: item.quantity,
          });
        }
        if (latestCart) {
          queryClient.setQueryData(["store", "cart"], latestCart);
        }
        toast.success(
          "Bundle Added to Cart",
          `${bundle.name} — bundle discount applied!`,
        );
        if (openDrawer) {
          setCartOpen(true);
        }
        return true;
      } catch (err) {
        toast.error("Could not add bundle", getErrorMessage(err));
        return false;
      }
    },
    [queryClient, toast],
  );

  const updateCartQty = useCallback(
    async (variantId: string, quantity: number) => {
      try {
        await updateMutation.mutateAsync({ variantId, quantity });
      } catch (err) {
        toast.error("Update failed", getErrorMessage(err));
      }
    },
    [updateMutation, toast],
  );

  const removeItemFromCart = useCallback(
    async (variantId: string) => {
      try {
        await removeMutation.mutateAsync(variantId);
        toast.info("Removed from cart");
      } catch (err) {
        toast.error("Remove failed", getErrorMessage(err));
      }
    },
    [removeMutation, toast],
  );

  const emptyCart = useCallback(async () => {
    try {
      await clearMutation.mutateAsync();
      toast.info("Cart cleared");
    } catch (err) {
      toast.error("Could not clear cart", getErrorMessage(err));
    }
  }, [clearMutation, toast]);

  const handlePostLoginSync = useCallback(async () => {
    try {
      await mergeGuestCart().catch(() => null);
    } finally {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["auth", "me"] }),
        queryClient.invalidateQueries({ queryKey: ["store", "cart"] }),
        queryClient.invalidateQueries({ queryKey: ["account"] }),
        queryClient.invalidateQueries({ queryKey: ["support-chat"] }),
        queryClient.invalidateQueries({ queryKey: ["store", "review-eligibility"] }),
      ]);
    }
  }, [queryClient]);

  const openAuthModal = useCallback(
    (
      mode: AuthModalMode = "LOGIN",
      options?: {
        email?: string;
        challengeId?: string;
        destination?: string;
        channel?: "EMAIL" | "SMS";
      },
    ) => {
      if (options?.email !== undefined) setAuthModalEmail(options.email);
      if (options?.challengeId !== undefined)
        setAuthModalChallengeId(options.challengeId);
      if (options?.destination !== undefined)
        setAuthModalOtpDestination(options.destination);
      if (options?.channel !== undefined)
        setAuthModalOtpChannel(options.channel);
      setAuthModalMode(mode);
    },
    [],
  );

  const closeAuthModal = useCallback(() => {
    setAuthModalMode(null);
  }, []);

  const recordLocalRecentSlug = useCallback((slug: string) => {
    if (typeof window === "undefined") return;
    try {
      const existing = JSON.parse(
        window.localStorage.getItem(RECENT_SLUGS_KEY) ?? "[]",
      ) as string[];
      const next = [slug, ...existing.filter((s) => s !== slug)].slice(0, 10);
      window.localStorage.setItem(RECENT_SLUGS_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage errors
    }
  }, []);

  const getLocalRecentSlugs = useCallback((): string[] => {
    if (typeof window === "undefined") return [];
    try {
      const raw = window.localStorage.getItem(RECENT_SLUGS_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed)
        ? parsed.filter((x) => typeof x === "string")
        : [];
    } catch {
      return [];
    }
  }, []);

  const searchHistory = useSyncExternalStore(
    subscribeSearchHistory,
    getSearchHistorySnapshot,
    getSearchHistoryServerSnapshot,
  );

  const saveSearchHistory = useCallback((query: string) => {
    if (typeof window === "undefined") return;
    const cleaned = query.trim();
    if (cleaned.length < 2) return;
    try {
      const existing = getSearchHistorySnapshot();
      const next = [
        cleaned,
        ...existing.filter((item) => item.toLowerCase() !== cleaned.toLowerCase()),
      ].slice(0, 8);
      window.localStorage.setItem(SEARCH_HISTORY_KEY, JSON.stringify(next));
      window.dispatchEvent(new Event(SEARCH_HISTORY_EVENT));
    } catch {
      // Ignore storage errors
    }
  }, []);

  const removeSearchHistoryItem = useCallback((query: string) => {
    if (typeof window === "undefined") return;
    try {
      const next = getSearchHistorySnapshot().filter(
        (item) => item.toLowerCase() !== query.toLowerCase(),
      );
      window.localStorage.setItem(SEARCH_HISTORY_KEY, JSON.stringify(next));
      window.dispatchEvent(new Event(SEARCH_HISTORY_EVENT));
    } catch {
      // Ignore storage errors
    }
  }, []);

  const clearSearchHistory = useCallback(() => {
    if (typeof window === "undefined") return;
    try {
      window.localStorage.removeItem(SEARCH_HISTORY_KEY);
      window.dispatchEvent(new Event(SEARCH_HISTORY_EVENT));
    } catch {
      // Ignore storage errors
    }
  }, []);

  const value: StoreContextValue = {
    user: authQuery.data ?? null,
    isAuthenticated: Boolean(authQuery.data && !authQuery.isError),
    isAuthLoading: authQuery.isLoading,
    refetchUser: authQuery.refetch,
    handlePostLoginSync,
    settings: settingsQuery.data ?? null,
    cart: cartQuery.data ?? null,
    isCartLoading: cartQuery.isLoading,
    isCartMutating:
      addMutation.isPending ||
      updateMutation.isPending ||
      removeMutation.isPending ||
      clearMutation.isPending,
    cartOpen,
    openCart: () => setCartOpen(true),
    closeCart: () => setCartOpen(false),
    quickViewSlug,
    openQuickView: (slug) => setQuickViewSlug(slug),
    closeQuickView: () => setQuickViewSlug(null),
    supportOpen,
    openSupport: () => setSupportOpen(true),
    closeSupport: () => setSupportOpen(false),
    searchModalOpen,
    openSearchModal: () => setSearchModalOpen(true),
    closeSearchModal: () => setSearchModalOpen(false),
    searchHistory,
    saveSearchHistory,
    removeSearchHistoryItem,
    clearSearchHistory,
    authModalMode,
    authModalEmail,
    authModalChallengeId,
    authModalOtpDestination,
    authModalOtpChannel,
    openAuthModal,
    closeAuthModal,
    addToCart,
    addBundleToCart,
    updateCartQty,
    removeItemFromCart,
    emptyCart,
    recordLocalRecentSlug,
    getLocalRecentSlugs,
  };

  return (
    <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
  );
}

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) {
    throw new Error("useStore must be used inside StoreProvider.");
  }
  return ctx;
}
