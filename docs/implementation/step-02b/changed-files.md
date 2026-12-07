# Changed file inventory

No application files were removed. All changes remain uncommitted.

## Modified existing files

- `.env.example`
- `README.md`
- `src/components/password-input.tsx`
- `src/components/sign-out-dialog.test.tsx`
- `src/components/sign-out-dialog.tsx`
- `src/components/theme-switch.tsx`
- `src/context/theme-provider.tsx`
- `src/features/auth/access.test.tsx`
- `src/features/auth/access.ts`
- `src/features/auth/sign-in/index.tsx`
- `src/router.ts`
- `src/routes/__root.tsx`
- `src/routes/_authenticated/index.tsx`
- `src/routes/_authenticated/route.tsx`
- `src/stores/auth-store.test.ts`
- `src/stores/auth-store.ts`
- `src/styles/theme.css`
- `vite.config.ts`

## New application and test files

- `src/context/theme-provider.test.tsx`
- `src/features/auth/api.test.ts`
- `src/features/auth/api.ts`
- `src/features/auth/contracts.ts`
- `src/features/auth/holding.tsx`
- `src/features/auth/installation.test.ts`
- `src/features/auth/installation.ts`
- `src/features/auth/notice.test.ts`
- `src/features/auth/notice.ts`
- `src/features/auth/session-controller.test.ts`
- `src/features/auth/session-controller.ts`
- `src/features/auth/session-lifecycle.tsx`
- `src/features/auth/sign-in/login-form.test.tsx`
- `src/features/auth/sign-in/login-form.tsx`
- `src/features/auth/use-auth.ts`
- `src/test-utils/auth.ts`

## New documentation and evidence

- `docs/implementation/step-02b/README.md`: acceptance report and blockers.
- `contracts.md`: actual Identity endpoint/DTO/error evidence.
- `architecture.md`: lifecycle, installation, refresh and security decisions.
- `verification.md`: commands, results, browser and environment prerequisites.
- `changed-files.md`: this inventory.
- `evidence/repository-baseline.json`: initial/final branches, commits and worktrees.
- `evidence/contract-fingerprints.json`: eight authentication SHA-256 fingerprints.
- `evidence/{app,vite,lint,build,tests,format,whitespace,production-scan}.txt`: raw checks.
- `evidence/browser-results.json`: isolated browser results.
- `evidence/browser-verification.mjs`: synthetic browser driver.
- `screenshots/`: six reviewed PNGs; no real account information.

Production changes extend the existing auth store, router context and transport
adapters. ThemeProvider now tracks OS appearance in its context as well as root
classes; reduced-motion users get nonanimated theme icons. Vite prebundles the
already-installed RHF resolver for stable browser-test startup. Password visibility
exposes pressed state for assistive technology. README and .env.example now explain
the current authentication boundary. Package dependencies, lockfile, CI, backend
source, prior audit/implementation docs, archived examples and license are preserved.
