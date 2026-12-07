# Step 02B — Authentication acceptance report

Decision: **CONDITIONAL PASS — independently verified implementation only.**
Connected non-production authentication remains blocked. No Step 02C implementation,
backend changes, dependency changes, commits, pushes or deployment were performed.

## Repository baseline

Frontend: `/Users/neoscoder/shadcn-admin`, branch `main`, HEAD
`6b08c56baa37d2d1a211a2b257223d36fca5f659`. Clean at Step 02B start.
Backend: `/Users/neoscoder/Projects/biho-live-backend`, branch `main`, HEAD
`113c8ec8cb8273b4e5767fa4d201365908337445`. Existing uncommitted work was preserved.
Concurrent calling, messenger, delivery, profiles, capability contracts, architecture
and business documentation work was observed. The eight fingerprinted Identity,
SQL and response sources remained unchanged throughout this implementation;
changes elsewhere do not invalidate the scoped authentication evidence. The
runtime composition root also changed externally, so deployed runtime readiness
must be reconfirmed before connected testing.

[Exact initial/final worktree snapshots and preservation comparison](evidence/repository-baseline.json)
and [authentication SHA-256 fingerprints](evidence/contract-fingerprints.json)
record the observed baseline. Backend files were read only. Historical Step 01,
Step 02A, archived examples, LICENSE, package.json and pnpm-lock.yaml are preserved.

## Delivered behavior

The existing React/Vite/TypeScript/TanStack/shadcn/ui foundation now has real
contract adapters for password login, current identity, refresh, logout and
logout-all. No synthetic success path exists in application code. The login form
supports username/canonical phone, existing-account password validation, keyboard
submission, accessible errors and visibility control. Branding remains text-based;
the desktop split layout and mobile column share centralized navy/indigo tokens.
Light, dark and changing OS theme appearance are supported.

Only a validated own-identity holding screen can open after login. No business
shell, directory, financial data, staff authority or permission inference exists.
An ordinary authenticated account remains unable to open administrative routes.
The only permitted post-login destination is `/`; arbitrary return URLs are ignored.

[Contract evidence](contracts.md), [session and security architecture](architecture.md),
[environment and verification evidence](verification.md), and [changed files](changed-files.md)
provide implementation detail and limitations.

## Remaining acceptance dependencies

- Owner-approved development/staging API URL, browser origin/proxy and existing
  test account have not been supplied. Backend/database readiness is unverified.
- Run connected login → own identity → natural expiry/rotation → current logout,
  explicit logout-all, reload and revocation checks using that approved account.
  Respect actual backend rate limits and the account's other test sessions.
- Revalidate the deployment's contract fingerprints, routing and schema readiness.
  Preserve browser security and use an approved origin/proxy; no wildcard CORS.
- Browser installation storage must be available; corrupt storage fails closed.
  The ID persists independently of session secrets and is not device attestation.
- Memory-only tokens intentionally require reauthentication on full page reload.
  An ambiguous single-use refresh ends local access; server revocation may remain
  unconfirmed. No client can undo an unknown server-side outcome.
- This work does not certify deployment headers, third-party scripts, infrastructure
  security, accessibility by assistive-technology users, or all browser engines.

## Proposed Step 02C, subject to separate approval

First complete connected Step 02B verification and owner acceptance. Then revalidate
the current effective-capabilities backend contracts (concurrent Access changes
were observed). Integrate own effective authority, permission loading/error/denied
states and capability-driven route/navigation guards. Cover ordinary accounts,
App Owner semantics, changed/revoked authority, stale requests and scoped resources.
Never infer authority from profile fields or role labels. Administrative business
modules, staff/role mutations and financial operations require their own approved
scope. No Step 02C work has begun.
