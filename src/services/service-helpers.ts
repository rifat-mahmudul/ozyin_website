import { apiRequest, setClientCsrfToken, setStoredCartToken } from "@/lib/api-client";

export { apiRequest, setClientCsrfToken };

export function clearStoredCartTokenSafe(): void {
  setStoredCartToken(null);
}
