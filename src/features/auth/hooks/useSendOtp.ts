"use client";

import { useMutation } from "@tanstack/react-query";
import { authService } from "../services/auth.service";
import type { SendOtpPayload, SendOtpResponse } from "../types/auth.types";

/**
 * React Query Mutation Hook to request an OTP code for phone login.
 */
export function useSendOtp() {
  return useMutation<SendOtpResponse, Error, SendOtpPayload>({
    mutationFn: (payload) => authService.sendOtp(payload),
  });
}
