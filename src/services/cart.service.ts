import {
  apiRequest,
  getStoredCartToken,
  setStoredCartToken,
} from "@/lib/api-client";
import type { CartData } from "@/types/api";

function syncGuestTokenFromCart(cart: CartData | undefined): CartData {
  if (!cart) {
    throw new Error("Invalid cart response.");
  }
  if (cart.guestToken) {
    setStoredCartToken(cart.guestToken);
  }
  return cart;
}

export async function fetchCart(): Promise<CartData> {
  const res = await apiRequest<{ cart: CartData }>("/cart", {
    includeCartToken: true,
  });
  return syncGuestTokenFromCart(res.data?.cart);
}

export async function addCartItem(payload: {
  variantId: string;
  quantity: number;
}): Promise<CartData> {
  const res = await apiRequest<{ cart: CartData }>("/cart/items", {
    method: "POST",
    body: payload,
    includeCartToken: true,
  });
  return syncGuestTokenFromCart(res.data?.cart);
}

export async function updateCartItemQty(
  variantId: string,
  quantity: number,
): Promise<CartData> {
  const res = await apiRequest<{ cart: CartData }>(`/cart/items/${variantId}`, {
    method: "PATCH",
    body: { quantity },
    includeCartToken: true,
  });
  return syncGuestTokenFromCart(res.data?.cart);
}

export async function removeCartItem(variantId: string): Promise<CartData> {
  const res = await apiRequest<{ cart: CartData }>(`/cart/items/${variantId}`, {
    method: "DELETE",
    includeCartToken: true,
  });
  return syncGuestTokenFromCart(res.data?.cart);
}

export async function clearCart(): Promise<CartData> {
  const res = await apiRequest<{ cart: CartData }>("/cart", {
    method: "DELETE",
    includeCartToken: true,
  });
  return syncGuestTokenFromCart(res.data?.cart);
}

export async function mergeGuestCart(): Promise<CartData | null> {
  const token = getStoredCartToken();
  const res = await apiRequest<{ cart: CartData }>("/cart/merge", {
    method: "POST",
    body: token ? { guestToken: token } : {},
    includeCartToken: true,
  });
  setStoredCartToken(null);
  return res.data?.cart ?? null;
}
