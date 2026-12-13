# Authentication & OTP Login

- **Route**: `/` (`src/app/page.tsx`)
- **Protected Routes**: `/admin/*` (`src/app/admin/layout.tsx`)
- **API Base URL**: Configured via `NEXT_PUBLIC_API_URL` in `.env.local` / `src/config/env.ts` (defaults to `https://learn-kro-backend.vercel.app/api`).

---

## Folder & File Structure

| File                                           | Responsibility                                                                                                                                                       |
| ---------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/app/page.tsx`                             | `LoginPage` implementing the 2-step Phone + OTP login flow and post-login redirect to `/admin/dashboard`.                                                            |
| `src/app/admin/layout.tsx`                     | Client-side session guard using a hydration-safe overlay so child segments remain rendered for Next.js instant navigation, redirecting unauthenticated users to `/`. |
| `src/app/providers.tsx`                        | Initializes `setupApiClient()` and wraps the app in TanStack `QueryClientProvider`.                                                                                  |
| `src/services/api/endpoints/auth.endpoints.ts` | Centralized `AUTH_ENDPOINTS` constants (`/auth/send-otp`, `/auth/verify-login`, `/auth/refresh`, `/auth/logout`, `/auth/me`).                                        |
| `src/services/api/endpoints/index.ts`          | Barrel export for module-specific endpoint files.                                                                                                                    |
| `src/services/api/api-interceptors.ts`         | Configures `ApiClient` (`api`) with `getAuthToken`, `refreshToken` (401 retry lock), and `onUnauthorized` cleanup.                                                   |
| `src/services/api/client.ts`                   | Native `fetch` HTTP client injecting `Authorization: Bearer <access_token>` and parsing `message` / FastAPI `detail` errors.                                         |
| `src/features/auth/schemas/auth.schema.ts`     | Zod validation (`sendOtpSchema`, `verifyLoginSchema`, `normalizePhone`).                                                                                             |
| `src/features/auth/types/auth.types.ts`        | API payload/response interfaces (`SendOtpPayload`, `SendOtpResponse`, `VerifyLoginPayload`, `VerifyLoginResponse`, `BackendAuthUser`, `AuthUser`).                   |
| `src/features/auth/services/auth.service.ts`   | `authService` (`sendOtp`, `verifyLogin`, `refreshToken`, `logout`, `getCurrentUser`) and `mapBackendUserToAuthUser`.                                                 |
| `src/features/auth/hooks/useSendOtp.ts`        | React Query mutation hook for sending OTP.                                                                                                                           |
| `src/features/auth/hooks/useLogin.ts`          | `useVerifyLogin` (and `useLogin` alias) React Query mutation persisting user + JWT tokens into Zustand and React Query cache.                                        |
| `src/features/auth/hooks/useLogout.ts`         | React Query mutation clearing auth queries and resetting Zustand tokens/user state.                                                                                  |
| `src/stores/useAuthStore.ts`                   | Persisted Zustand store holding `user`, `accessToken`, `refreshToken`, `tokenType`, `isAuthenticated`, and `_hasHydrated`.                                           |

---

## Authentication Flow & Endpoints

### 1. Request OTP (`POST /auth/send-otp`)

- **Endpoint constant**: `AUTH_ENDPOINTS.SEND_OTP`
- **Payload**: `{ phone: string, purpose: "login" }` (always E.164 `+91`-prefixed string, e.g. `"+919304138016"`)
- **Validation (`sendOtpSchema`)**: Accepts 10-digit mobile numbers (`9304138016`), `0`-prefixed 11-digit numbers, or `91`-prefixed 12-digit numbers; `normalizePhone` formats the payload value to `+91` + 10 digits (`/^\+91\d{10}$/`).
- **UI**: Displays a `+91` prefix badge alongside a pre-filled development mobile input (`9304138016`).
- **Behavior**: Transitions `LoginPage` from `"phone"` step to `"otp"` step and displays backend `message`. If the backend returns `otp` in the response (dev/test mode), `otp` is automatically populated and — when 6 digits — immediately triggers `POST /auth/verify-login`.

### 2. Verify Login (`POST /auth/verify-login`)

- **Endpoint constant**: `AUTH_ENDPOINTS.VERIFY_LOGIN`
- **Payload**: `{ phone: string, otp: string }` (`phone` formatted with leading `+91` via `normalizePhone`)
- **Validation (`verifyLoginSchema`)**: Validates normalized `+91`-prefixed phone (`/^\+91\d{10}$/`) and 4–8 digit OTP.
- **Auto-Submit on 6 Digits**: Both manual typing (`handleOtpChange`) and auto-filled response OTPs trigger `verify-login` automatically as soon as OTP length reaches 6 digits.
- **Response**: Returns `access_token`, `refresh_token`, `token_type` (`"bearer"`), and `user` (`BackendAuthUser`).
- **Behavior**: Maps `BackendAuthUser` via `mapBackendUserToAuthUser`, persists `user`, `accessToken`, `refreshToken`, and `tokenType` in `useAuthStore` (`localStorage` key `app_auth_session`), seeds `authKeys.currentUser()` in React Query, and routes to `/admin/dashboard`.

### 3. Passing Tokens & Auto-Refresh on Other APIs

- `setupApiClient()` attaches `getAuthToken` on `api` (`src/services/api/client.ts`), automatically adding `Authorization: Bearer ${accessToken}` to every request unless `skipAuth: true`.
- When an authenticated request receives HTTP `401`:
  - `ApiClient` locks concurrent requests behind a single `refreshToken()` call (`POST /auth/refresh` with `{ refresh_token }`), updates tokens in `useAuthStore`, and retries the original request once.
  - Note: `sendOtp`, `verifyLogin`, and `refreshToken` pass `{ skipAuth: true, _retry: true }` so invalid OTP / refresh 401 errors do not trigger refresh recursion.
  - If refresh fails or no `refreshToken` exists, `onUnauthorized()` logs the user out and navigates to `/`.

---

## API Integration Status & Notes

- **Wired to Live Backend**: `/auth/send-otp` and `/auth/verify-login` against `https://learn-kro-backend.vercel.app/api`.
- **Assumptions / Pending Backend Confirmation**:
  - Refresh endpoint path is configured as `AUTH_ENDPOINTS.REFRESH_TOKEN = "/auth/refresh"` with payload `{ refresh_token }`; confirm exact backend route/schema when wiring refresh-dependent modules.
  - Logout (`AUTH_ENDPOINTS.LOGOUT = "/auth/logout"`) catches errors gracefully so stateless JWT logout always succeeds client-side.
