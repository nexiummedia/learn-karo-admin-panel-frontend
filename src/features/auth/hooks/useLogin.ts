"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { authService, mapBackendUserToAuthUser } from "../services/auth.service";
import { authKeys } from "./auth-query-keys";
import { useAuthStore } from "@/stores/useAuthStore";
import type { VerifyLoginPayload, VerifyLoginResponse } from "../types/auth.types";

/**
 * React Query Mutation Hook for OTP login verification.
 *
 * Updates React Query cache and persists user + JWT tokens in Zustand store.
 */
export function useVerifyLogin() {
  const queryClient = useQueryClient();
  const setAuthLogin = useAuthStore((state) => state.login);

  return useMutation<VerifyLoginResponse, Error, VerifyLoginPayload>({
    mutationFn: (payload) => authService.verifyLogin(payload),
    onSuccess: (data) => {
      const mappedUser = mapBackendUserToAuthUser(data.user);

      // 1. Update React Query server cache immediately
      queryClient.setQueryData(authKeys.currentUser(), mappedUser);

      // 2. Sync user profile + Bearer tokens into Zustand store
      setAuthLogin(mappedUser, {
        accessToken: data.access_token,
        refreshToken: data.refresh_token,
        tokenType: data.token_type,
      });
    },
  });
}

export { useVerifyLogin as useLogin };
