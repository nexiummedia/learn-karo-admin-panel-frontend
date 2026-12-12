/**
 * Authentication Types
 */

export interface BackendAuthUser {
  id: string;
  phone: string;
  full_name: string | null;
  avatar_url: string | null;
  created_at: string;
  email: string | null;
  is_email_verified: boolean;
  is_google_user: boolean;
  is_phone_verified: boolean;
  last_login_at: string | null;
  status: string;
  username: string | null;
}

export interface AuthUser {
  id: string;
  phone: string;
  name: string;
  full_name: string | null;
  email: string;
  username: string | null;
  avatarUrl?: string | null;
  status: string;
  isEmailVerified: boolean;
  isPhoneVerified: boolean;
  isGoogleUser: boolean;
  createdAt: string;
  lastLoginAt: string | null;
  role: "admin" | "user" | "guest";
}

export interface SendOtpPayload {
  phone: string;
  purpose: "login";
}

export interface SendOtpResponse {
  message: string;
  phone: string;
  otp?: string;
}

export interface VerifyLoginPayload {
  phone: string;
  otp: string;
}

export interface VerifyLoginResponse {
  access_token: string;
  refresh_token: string;
  token_type: string;
  user: BackendAuthUser;
}

export interface RefreshTokenPayload {
  refresh_token: string;
}

export interface RefreshTokenResponse {
  access_token: string;
  refresh_token?: string;
  token_type?: string;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
  tokenType?: string;
}

export interface AuthState {
  user: AuthUser | null;
  accessToken: string | null;
  refreshToken: string | null;
  tokenType: string;
  isAuthenticated: boolean;
  _hasHydrated: boolean;
}

export interface AuthActions {
  login: (user: AuthUser, tokens?: AuthTokens) => void;
  setTokens: (tokens: AuthTokens) => void;
  logout: () => void;
  updateUser: (updates: Partial<Omit<AuthUser, "id">>) => void;
  setHasHydrated: (hydrated: boolean) => void;
}

export type AuthStore = AuthState & AuthActions;
