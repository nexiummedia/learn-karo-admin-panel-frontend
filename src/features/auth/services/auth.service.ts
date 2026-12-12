/**
 * Authentication Service
 *
 * Handles API calls for OTP dispatch, OTP verification/login, token refresh, logout, and session lookup.
 */

import { api, AUTH_ENDPOINTS } from "@/services/api";
import type {
  AuthUser,
  BackendAuthUser,
  RefreshTokenPayload,
  RefreshTokenResponse,
  SendOtpPayload,
  SendOtpResponse,
  VerifyLoginPayload,
  VerifyLoginResponse,
} from "../types/auth.types";

/**
 * Normalizes backend snake_case user payload to UI-friendly AuthUser model.
 */
export function mapBackendUserToAuthUser(user: BackendAuthUser): AuthUser {
  const displayName = user.full_name?.trim() || user.username?.trim() || user.phone;

  return {
    id: user.id,
    phone: user.phone,
    name: displayName,
    full_name: user.full_name,
    email: user.email ?? "",
    username: user.username,
    avatarUrl: user.avatar_url,
    status: user.status,
    isEmailVerified: user.is_email_verified,
    isPhoneVerified: user.is_phone_verified,
    isGoogleUser: user.is_google_user,
    createdAt: user.created_at,
    lastLoginAt: user.last_login_at,
    role: "admin",
  };
}

export const authService = {
  /**
   * Step 1: Send login OTP to user phone number.
   */
  async sendOtp(payload: SendOtpPayload): Promise<SendOtpResponse> {
    return api.post<SendOtpResponse, SendOtpPayload>(AUTH_ENDPOINTS.SEND_OTP, payload, {
      skipAuth: true,
      _retry: true,
    });
  },

  /**
   * Step 2: Verify OTP and exchange for access_token, refresh_token, and user profile.
   */
  async verifyLogin(payload: VerifyLoginPayload): Promise<VerifyLoginResponse> {
    return api.post<VerifyLoginResponse, VerifyLoginPayload>(AUTH_ENDPOINTS.VERIFY_LOGIN, payload, {
      skipAuth: true,
      _retry: true,
    });
  },

  /**
   * Refresh expired access token using refresh_token.
   */
  async refreshToken(payload: RefreshTokenPayload): Promise<RefreshTokenResponse> {
    return api.post<RefreshTokenResponse, RefreshTokenPayload>(
      AUTH_ENDPOINTS.REFRESH_TOKEN,
      payload,
      {
        skipAuth: true,
        _retry: true,
      }
    );
  },

  /**
   * Log out current session on server (falls back cleanly if backend uses stateless JWT).
   */
  async logout(): Promise<{ success: boolean }> {
    try {
      return await api.post<{ success: boolean }>(AUTH_ENDPOINTS.LOGOUT, undefined, {
        _retry: true,
      });
    } catch {
      return { success: true };
    }
  },

  /**
   * Fetch current authenticated user profile.
   */
  async getCurrentUser(): Promise<AuthUser> {
    const user = await api.get<BackendAuthUser>(AUTH_ENDPOINTS.ME);
    return mapBackendUserToAuthUser(user);
  },
};
