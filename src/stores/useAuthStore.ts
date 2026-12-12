import { useMemo } from "react";
import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import { APP_CONFIG } from "@/lib/constants";
import type { AuthStore, AuthTokens, AuthUser } from "@/features/auth/types/auth.types";

/**
 * Zustand Authentication Store.
 *
 * Manages global client-side authentication status, user profile metadata,
 * and Bearer JWT tokens (`accessToken` & `refreshToken`) used by `ApiClient`.
 */
export const useAuthStore = create<AuthStore>()(
  persist(
    (set) => ({
      user: null,
      accessToken: null,
      refreshToken: null,
      tokenType: "bearer",
      isAuthenticated: false,
      _hasHydrated: false,

      login: (user: AuthUser, tokens?: AuthTokens) =>
        set((state) => ({
          user,
          accessToken: tokens?.accessToken ?? state.accessToken,
          refreshToken: tokens?.refreshToken ?? state.refreshToken,
          tokenType: tokens?.tokenType ?? state.tokenType,
          isAuthenticated: true,
        })),

      setTokens: (tokens: AuthTokens) =>
        set((state) => ({
          accessToken: tokens.accessToken,
          refreshToken: tokens.refreshToken,
          tokenType: tokens.tokenType ?? state.tokenType,
        })),

      logout: () =>
        set({
          user: null,
          accessToken: null,
          refreshToken: null,
          tokenType: "bearer",
          isAuthenticated: false,
        }),

      updateUser: (updates) =>
        set((state) => ({
          user: state.user ? { ...state.user, ...updates } : null,
        })),

      setHasHydrated: (hydrated: boolean) =>
        set({
          _hasHydrated: hydrated,
        }),
    }),
    {
      name: APP_CONFIG.AUTH_STORAGE_KEY,
      storage: createJSONStorage(() => {
        // Safe check for Next.js SSR
        if (typeof window !== "undefined") {
          return window.localStorage;
        }
        return {
          getItem: () => null,
          setItem: () => {},
          removeItem: () => {},
        };
      }),
      partialize: (state) => ({
        user: state.user,
        accessToken: state.accessToken,
        refreshToken: state.refreshToken,
        tokenType: state.tokenType,
        isAuthenticated: state.isAuthenticated,
      }),
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      },
    }
  )
);

/**
 * Dedicated atomic selectors to prevent unnecessary component re-renders.
 */
export const useAuthUser = () => useAuthStore((state) => state.user);
export const useAccessToken = () => useAuthStore((state) => state.accessToken);
export const useRefreshToken = () => useAuthStore((state) => state.refreshToken);
export const useIsAuthenticated = () => useAuthStore((state) => state.isAuthenticated);
export const useAuthHasHydrated = () => useAuthStore((state) => state._hasHydrated);

export const useAuthActions = () => {
  const login = useAuthStore((state) => state.login);
  const setTokens = useAuthStore((state) => state.setTokens);
  const logout = useAuthStore((state) => state.logout);
  const updateUser = useAuthStore((state) => state.updateUser);

  return useMemo(
    () => ({
      login,
      setTokens,
      logout,
      updateUser,
    }),
    [login, setTokens, logout, updateUser]
  );
};
