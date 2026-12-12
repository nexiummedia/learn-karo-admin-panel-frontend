"use client";

import {
  useAuthUser,
  useAccessToken,
  useRefreshToken,
  useIsAuthenticated,
  useAuthHasHydrated,
  useAuthActions,
} from "@/stores/useAuthStore";

/**
 * Convenient facade hook bundling authentication state, tokens, and actions.
 */
export function useAuth() {
  const user = useAuthUser();
  const accessToken = useAccessToken();
  const refreshToken = useRefreshToken();
  const isAuthenticated = useIsAuthenticated();
  const hasHydrated = useAuthHasHydrated();
  const actions = useAuthActions();

  return {
    user,
    accessToken,
    refreshToken,
    isAuthenticated,
    hasHydrated,
    ...actions,
  };
}
