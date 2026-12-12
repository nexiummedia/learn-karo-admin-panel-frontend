import { api } from "./client";
import { AUTH_ENDPOINTS } from "./endpoints/auth.endpoints";
import { useAuthStore } from "@/stores/useAuthStore";
import type { RefreshTokenResponse } from "@/features/auth/types/auth.types";

let isConfigured = false;

/**
 * Configures global API client auth interceptors (`Authorization: Bearer <token>`,
 * 401 refresh concurrency handling, and unauthorized session cleanup).
 */
export function setupApiClient(): void {
  if (isConfigured) return;
  isConfigured = true;

  api.setConfig({
    getAuthToken: () => useAuthStore.getState().accessToken,
    refreshToken: async () => {
      const currentRefreshToken = useAuthStore.getState().refreshToken;
      if (!currentRefreshToken) return null;

      try {
        const res = await api.post<RefreshTokenResponse, { refresh_token: string }>(
          AUTH_ENDPOINTS.REFRESH_TOKEN,
          { refresh_token: currentRefreshToken },
          { skipAuth: true, _retry: true }
        );

        if (!res?.access_token) return null;

        useAuthStore.getState().setTokens({
          accessToken: res.access_token,
          refreshToken: res.refresh_token ?? currentRefreshToken,
          tokenType: res.token_type,
        });

        return res.access_token;
      } catch {
        return null;
      }
    },
    onUnauthorized: () => {
      useAuthStore.getState().logout();
      if (typeof window !== "undefined" && window.location.pathname !== "/") {
        window.location.replace("/");
      }
    },
  });
}
