/**
 * Authentication Module API Endpoints
 *
 * Relative paths resolved against `NEXT_PUBLIC_API_URL` (e.g. https://learn-kro-backend.vercel.app/api).
 */
export const AUTH_ENDPOINTS = {
  SEND_OTP: "/auth/send-otp",
  VERIFY_LOGIN: "/auth/verify-login",
  REFRESH_TOKEN: "/auth/refresh",
  LOGOUT: "/auth/logout",
  ME: "/auth/me",
} as const;
