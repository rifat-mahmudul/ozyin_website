import type { ApiResponse, LoginResponseData } from "@/types/api";

export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000/api/v1";

const SAFE_METHODS = new Set(["GET", "HEAD", "OPTIONS"]);
const CART_TOKEN_STORAGE_KEY = "ozyin_cart_token";
const SUPPORT_TOKEN_STORAGE_KEY = "ozyin_support_guest_token";

let inMemoryCsrfToken: string | null = null;
let refreshPromise: Promise<boolean> | null = null;

export class ApiClientError extends Error {
  public readonly statusCode: number;
  public readonly errors?: Array<{ field: string; message: string }>;

  constructor(
    statusCode: number,
    message: string,
    errors?: Array<{ field: string; message: string }>,
  ) {
    super(message);
    this.name = "ApiClientError";
    this.statusCode = statusCode;
    this.errors = errors;
  }
}

export function setClientCsrfToken(token: string | null): void {
  inMemoryCsrfToken = token;
}

export function getStoredCartToken(): string | null {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage.getItem(CART_TOKEN_STORAGE_KEY);
  } catch {
    return null;
  }
}

export function setStoredCartToken(token: string | null): void {
  if (typeof window === "undefined") return;
  try {
    if (token) {
      window.localStorage.setItem(CART_TOKEN_STORAGE_KEY, token);
    } else {
      window.localStorage.removeItem(CART_TOKEN_STORAGE_KEY);
    }
  } catch {
    // Ignore storage quota / private mode failures.
  }
}

export function getSupportGuestToken(): string | null {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage.getItem(SUPPORT_TOKEN_STORAGE_KEY);
  } catch {
    return null;
  }
}

export function setSupportGuestToken(token: string | null): void {
  if (typeof window === "undefined") return;
  try {
    if (token) {
      window.localStorage.setItem(SUPPORT_TOKEN_STORAGE_KEY, token);
    } else {
      window.localStorage.removeItem(SUPPORT_TOKEN_STORAGE_KEY);
    }
  } catch {
    // Ignore storage errors.
  }
}

function readCsrfToken(): string | null {
  if (typeof document !== "undefined") {
    const match = document.cookie
      .split("; ")
      .find((row) => row.startsWith("OZYIN_csrf_token="));
    if (match) {
      return decodeURIComponent(match.split("=").slice(1).join("="));
    }
  }
  return inMemoryCsrfToken;
}

export async function refreshAuthSession(): Promise<boolean> {
  if (refreshPromise) {
    return refreshPromise;
  }

  refreshPromise = (async () => {
    try {
      const csrfToken = readCsrfToken();
      const headers: Record<string, string> = {};
      if (csrfToken) {
        headers["X-CSRF-Token"] = csrfToken;
      }

      const res = await fetch(`${API_BASE_URL}/auth/refresh`, {
        method: "POST",
        credentials: "include",
        headers,
      });

      if (!res.ok) {
        setClientCsrfToken(null);
        return false;
      }

      const json = (await res.json()) as ApiResponse<LoginResponseData>;
      if (json.data?.csrfToken) {
        setClientCsrfToken(json.data.csrfToken);
      }

      return true;
    } catch {
      return false;
    } finally {
      refreshPromise = null;
    }
  })();

  return refreshPromise;
}

interface RequestOptions extends Omit<RequestInit, "body"> {
  body?: unknown;
  skipAuthRefresh?: boolean;
  includeCartToken?: boolean;
  includeSupportGuestToken?: boolean;
}

export async function apiRequest<T>(
  path: string,
  options: RequestOptions = {},
): Promise<ApiResponse<T>> {
  const {
    body,
    headers: customHeaders,
    skipAuthRefresh,
    includeCartToken,
    includeSupportGuestToken,
    ...rest
  } = options;
  const method = (rest.method ?? "GET").toUpperCase();

  const headers = new Headers(customHeaders);
  if (body !== undefined && !(body instanceof FormData)) {
    headers.set("Content-Type", "application/json");
  }

  if (!SAFE_METHODS.has(method)) {
    const csrfToken = readCsrfToken();
    if (csrfToken) {
      headers.set("X-CSRF-Token", csrfToken);
    }
  }

  if (includeCartToken) {
    const cartToken = getStoredCartToken();
    if (cartToken && !headers.has("x-cart-token")) {
      headers.set("x-cart-token", cartToken);
    }
  }

  if (includeSupportGuestToken) {
    const supportToken = getSupportGuestToken();
    if (supportToken && !headers.has("x-support-guest-token")) {
      headers.set("x-support-guest-token", supportToken);
    }
  }

  const execute = () =>
    fetch(`${API_BASE_URL}${path}`, {
      ...rest,
      method,
      headers,
      credentials: "include",
      body:
        body === undefined
          ? undefined
          : body instanceof FormData
            ? body
            : JSON.stringify(body),
    });

  let response = await execute();

  const shouldAttemptRefresh =
    response.status === 401 &&
    !skipAuthRefresh &&
    !path.startsWith("/auth/login") &&
    !path.startsWith("/auth/refresh");

  if (shouldAttemptRefresh) {
    const refreshed = await refreshAuthSession();
    if (refreshed) {
      if (!SAFE_METHODS.has(method)) {
        const latestCsrf = readCsrfToken();
        if (latestCsrf) {
          headers.set("X-CSRF-Token", latestCsrf);
        }
      }
      response = await execute();
    }
  }

  const payload = (await response
    .json()
    .catch(() => null)) as ApiResponse<T> | null;

  if (!response.ok || !payload) {
    throw new ApiClientError(
      response.status,
      payload?.message ?? "Something went wrong while contacting the server.",
      payload?.errors,
    );
  }

  return payload;
}
