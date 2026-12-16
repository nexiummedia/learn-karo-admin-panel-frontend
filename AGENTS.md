<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

## Project Guidelines

### 1. Code Quality

- Write clean, simple, readable, production-ready code.
- Follow existing project conventions and patterns.
- Use TypeScript with proper types; avoid `any`.
- Follow SOLID, DRY, and KISS principles pragmatically.
- Avoid overengineering, unnecessary abstractions, and dependencies.
- Remove unused imports, variables, and dead code.

### 2. Architecture & Components

- Use reusable components for repeated UI and logic.
- **Single Reusable UI Primitives (Mandatory)**: Always use the shared components under `src/components/ui/` — specifically **`Button`**, **`SearchInput`**, **`Card`**, **`Select`**, **`MultiSelect`**, **`Input`**, **`Table`**, **`DataTable`**, **`Modal`**, **`Badge`**, and **`StatCard`** — across all pages and components.
  - **Use only `<Button>` everywhere**: Never write raw HTML `<button>` elements or duplicate button styling in pages or components. Extend `Button` variants/sizes in `src/components/ui/Button.tsx` if a new style is needed.
  - Never duplicate card shells, search bars, dropdowns, multi-selects, or table layouts inline when a shared component already provides them.
- Keep components small and focused on one responsibility.
- Separate UI, business logic, API calls, and utilities.
- Prefer Server Components; use Client Components only when needed.
- Keep feature-specific code together.
- Use existing shared components before creating new ones.

### 3. UI & UX

- Build responsive, accessible, and consistent interfaces.
- Reuse existing design tokens, styles, and UI components.
- Include loading, empty, error, and success states where appropriate.
- Handle form validation and display meaningful error messages.
- Avoid unnecessary re-renders and premature optimization.

### 4. API & Security

- Centralize API requests and error handling.
- Validate external inputs and API responses where appropriate.
- Never expose secrets or sensitive data to the client.
- Enforce authentication and role-based permissions server-side.
- Do not rely on hidden UI elements for authorization.

### 5. Implementation Rules

- Understand existing code before making changes.
- Make minimal, focused changes.
- Do not modify unrelated files.
- Do not introduce new packages unless necessary.
- Do not duplicate existing functionality.
- Follow the installed Next.js documentation for version-specific APIs.

### 6. Performance & Instant Navigation (Mandatory)

Design every route and component so page loads and transitions feel instantaneous:

- **Never drop `{children}` in layouts**: Always keep `{children}` in the rendered tree on SSR/initial render so Next.js 16 Instant Navigation (`cacheComponents` + `partialPrefetching`) can validate and prerender child segments (`page.tsx`) without `instant-unrendered-segment` warnings. Use hydration-safe (`useSyncExternalStore`) overlays or `<Suspense>` fallbacks instead of early-returning before `{children}`.
- **Instant shells & Suspense**: Wrap async/dynamic UI in granular `<Suspense>` boundaries with lightweight skeleton fallbacks so navigation paints immediately (refer to `node_modules/next/dist/docs/01-app/02-guides/instant-navigation.md`).
- **Lean client bundles**: Keep `'use client'` boundaries narrow; dynamically load heavy client-only libraries (e.g., rich text editors, charts) via `next/dynamic`; and never mix `'use client'` hooks with server-safe endpoint/API files in shared barrel exports.
- **Fast state, caching & zero wasted renders**:
  - Use TanStack React Query with hierarchical query keys and `staleTime` caching for instant cached reads and targeted invalidation.
  - Use atomic Zustand selectors (never return new objects from selectors) and `useSyncExternalStore` for client-only values to prevent re-render loops and hydration mismatches.
  - Debounce search/filter inputs (`useDebounce`), use Next.js `<Link>` prefetching for primary routes, and avoid layout shifts or blocking synchronous work on navigation.

### 7. Feature Documentation (Mandatory)

Whenever you create a new feature, page, or module — or meaningfully modify an existing one — you MUST create or update its markdown documentation under `docs/` at the repository root:

- Organize documentation **feature-wise or folder-wise**, matching the app modules (e.g., `docs/course/createCourse.md`, `docs/course/coursesList.md`, `docs/leads/leadsManagement.md`).
- Keep `docs/README.md` updated as the index of documented features.
- Every feature doc should track:
  1. **Overview & Route(s)** (URL path, navigation entry point, purpose).
  2. **Folder & File Structure** (exact paths for pages, schemas, types, constants, utils, components).
  3. **UI Flow, Fields & Behavior** (steps, interactions, components used).
  4. **Validation, Schemas & State** (Zod schemas, state management, helpers/utils).
  5. **API / Integration Status & Limitations** (what is currently mocked vs wired to backend, upcoming tasks/next steps).
- Whenever a feature changes (new fields, schema edits, API integration, refactors), update the corresponding `.md` file in `docs/` in the same task so developers and future agents always have an accurate source of truth.

### 8. Verification (Mandatory)

After completing every task:

- Run ESLint and fix all introduced errors and warnings.
- Run TypeScript type checking and fix errors.
- Run relevant tests if available.
- Verify the affected functionality works.
- Run a production build when appropriate.
- Never claim verification passed unless commands actually ran.

### 9. Final Response

- Briefly summarize what changed (including created/updated `docs/` files when applicable).
- List verification commands and results.
- Mention any remaining issues or limitations.

<!-- END:nextjs-agent-rules -->
