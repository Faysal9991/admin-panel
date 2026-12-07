# Step 02A — Production Frontend Foundation

2026-12-07, Asia/Dhaka. Implementation complete; **PASS within Step 02A scope**.
Owner acceptance remains pending. Stop before Step 02B.

## 1. Development baseline

Existing frontend: `/Users/neoscoder/shadcn-admin`, main,
`de00d9aecf83d50a2aba9770fdf25c4811b39281`. Existing backend:
`/Users/neoscoder/Projects/biho-live-backend`, main,
`5b77997517b6d3f0ebceb1f7c0982d5bb4985521` at implementation start.
The frontend initially contained only the nine untracked Step 01 audit artifacts.
Backend was already dirty and continued changing externally. No backend writes,
migrations, service requests, database access, commit or push were performed.

Dependencies were already installed. Node 22.21.1, pnpm 12.23.0, Vite 8.1.6 and
the existing lockfile were retained. CI specifies Node 24; it was not installed.
Corepack 0.34.0 has the previously confirmed pnpm entry-point mismatch.

All pnpm operations used `npm exec --yes --package=pnpm@12.23.0 -- pnpm`.
The sandbox's default npm registry lookup initially failed; reuse of the already
cached exact package was made offline with the environment prefix
`npm_config_cache=/tmp/biho-step01-npm-cache npm_config_offline=true`.
No project dependencies were reinstalled or upgraded.

| Baseline check, before application changes | Actual result |
| --- | --- |
| `exec tsc -p tsconfig.app.json --noEmit --incremental false` | PASS, exit 0 |
| `exec tsc -p tsconfig.node.json --noEmit --incremental false` | PASS, exit 0 |
| `lint` | PASS, exit 0 |
| `build` | PASS, exit 0; original large-chunk warning retained |
| `test` | Initial local-listener EPERM; permitted rerun found missing Chromium; after matching browser installation PASS, 21 files/130 tests, 6.79s |

Only the installed Playwright version's Chromium headless shell/FFmpeg runtime
was provisioned, with `exec playwright install chromium --only-shell`.
Browser/listener access required a sandbox exception for local test execution.
The [baseline log](BASELINE_TESTS.txt) records the successful unchanged-source run.

## 2. Implemented features

- Centralized Biho Live / Biho Live Admin branding and browser metadata.
- Responsive public access-information page with working light/dark/system theme.
- Unconditionally closed protected route boundary; no layout preview bypass.
- Memory-only session structure without fake users, role claims or token cookies.
- Typed transport factory with runtime data-schema validation and safe failures.
- Empty production navigation with the authorized future group architecture.
- Preserved reusable UI infrastructure and archived original feature patterns.
- Safe public configuration example, architecture/operation guidance and evidence.

No live login, effective-capability retrieval, user directory or business feature
is connected. The unavailable sign-in message is intentional. There is no
production mock API, direct database access or invented business contract.

## 3. Architecture

```text
src/config/             branding and future navigation groups
src/features/auth/      closed route gate and public access information
src/lib/api/            configuration, JSON guard, envelopes, HTTP client/errors
src/stores/             memory-only session structure
src/router.ts           existing TanStack router composition
src/routes/             file routes and inherited closed protected boundary
src/components/         preserved UI/layout/table/form/dialog infrastructure
src/context/            existing theme/font/direction/layout/search providers
src/styles/             centralized tokens and production-only Tailwind scanning
examples/shadcn-admin/  original non-production examples, tests and assets
```

React/Vite/TypeScript/TanStack Query/Router/Table/Zustand/Tailwind/shadcn remain.
No empty domain folders, alternate framework, new backend or database was added.
TanStack regenerated `src/routeTree.gen.ts`; it was not manually authored.

## 4. Removed demo functionality

Production routes for Tasks, Apps, Chats, fake Users, demo settings/help/error
showcase, signup, OTP, password recovery and alternate mock sign-in were removed.
The dashboard no longer imports fake statistics/revenue charts. Team switching,
demo identities, billing/upgrades, invite/create/delete actions and mock auth are
absent from production navigation and entry points.

Original feature sources and eleven feature-test files are retained under
`examples/shadcn-admin/`. Their old imports and fake behavior are educational
patterns, not application code. Active Vitest discovery is restricted to src/;
ESLint excludes the archive. Tailwind scans src/ only. Shared UI components,
data-table utilities, hooks, forms/dialogs/drawers, providers and error pages stay
in production source. Archived examples include chart/table/form patterns.

Original MIT LICENSE is unchanged. Main README attributes upstream author
satnaing and links the preserved original README. Original template branding
images/favicons are archived, with no fabricated replacement logo.

## 5. API foundation

Implementation evidence: `src/lib/api/{config,envelope,error,json,client}.ts`.
Relevant authority: the actual Go `internal/platform/response/response.go` and
`contracts/openapi/common.openapi.json`, read without modification.

- Optional public base; absent configuration never guesses an API address.
- Same-origin `/api/v1`, or HTTPS origin with optional prefix; HTTP only on
  explicit local development loopback hosts.
- Reject credentials, fragments, embedded queries, path traversal, encoded path
  ambiguity, absolute-resource escapes and repeated `/api/v1` prefixes.
- Encode explicit query values; reject credential-like query parameter names.
- Native fetch with omitted cookies, no-store and redirect rejection.
- Validated/generated request ID; response header/body correlation must match.
- Strict shared success/error shape, current backend error codes/status mapping,
  validated field errors and pagination; caller supplies a runtime data schema.
- Explicit 204/HEAD handling; HEAD failures use HTTP metadata without inventing
  a nonexistent backend JSON body.
- Reject HTML, missing/contradictory metadata, invalid UTF-8/JSON and oversized
  responses. Streaming reads are bounded to the existing 1 MiB response budget.
- Default 10s total timeout, configurable 1–60000ms; caller cancellation; timeout
  includes response-body consumption and retries. Timers/listeners are cleaned.
- No retry by default. Explicitly reviewed GET/HEAD reads can opt into at most
  two transient network/service retries with bounded delay; mutation retry is
  rejected even with an idempotency header. Auth/validation/rate/protocol failures
  are not retried. TanStack query/mutation defaults also disable retry.

The shared adapter is not a complete endpoint-contract validator. Domain schemas,
endpoint success-code expectations and any newly introduced backend codes must
be reviewed during each future integration. No HTTP request is made at startup.

## 6. Security improvements

The old auth store/cookie initialization and mocked successful sign-in are gone.
The new Zustand store starts with `session:null`, has no persistence or production
login setter, and carries no editable role authority. Protected access is denied
even after synthetic state injection; tests cover this explicitly.

No tokens enter localStorage/sessionStorage/JavaScript cookies. UI preference
cookies remain separate. No JWT decoding, installation/session issuance, refresh
or server logout is implemented yet. The retained cleanup dialog accurately says
it only clears local state/cache and is not exposed as a functional sign-out item.

Error UI uses fixed local messages and validated correlation rather than logging
request/response objects or displaying arbitrary exceptions. Development cache/
router overlays are removed from the public page. No persistent query plugin is
configured. No backend secrets appear in VITE configuration.

## 7. Design-system foundation

Retained existing centralized light/dark CSS variables, radius/spacing utilities,
responsive shell, RTL modifications, buttons, input/form/dialog/table primitives,
loading/error infrastructure and accessibility hooks. Theme color now follows
the resolved system theme. Typography uses local system fallbacks; the entry page
does not request external fonts. Branding uses text only, restrained borders and
clear hierarchy. No decorative image/logo, gradients or dashboard metrics added.

## 8. Exact integer strategy

`parseSafeJson` scans numeric lexemes outside quoted/escaped strings before
JSON.parse can round them. Only plain integer tokens within
`[-9007199254740991,9007199254740991]` are accepted. Nested unsafe int64 tokens,
fractional/exponent notation and invalid numeric input fail closed.

Outbound unsafe integers, non-finite/fractional numbers, negative zero and bigint
are rejected rather than coerced or converted to strings. String identifiers and
numeric-looking quoted strings remain unchanged. No financial arithmetic exists.

This intentionally conservative guard is not lossless JSON support. A separately
approved maintained parser/serialization strategy is required before handling
full int64 or exact decimal values. No new dependency was proposed or installed.

## 9. Files

[FILES.md](FILES.md) lists every created, modified, retired and archived path.
Archived original files are checked byte-for-byte against the initial snapshot.
package.json, pnpm-lock.yaml, pnpm-workspace.yaml, LICENSE and all nine Step 01
audit artifacts are unchanged. Backend external changes are recorded separately
in [VERIFICATION.json](VERIFICATION.json); this implementation made no backend write.

## 10. Final checks

All commands below used the same pinned launcher/cache configuration.

| Final command | Actual outcome |
| --- | --- |
| `exec tsc -p tsconfig.app.json --noEmit --incremental false` | PASS, exit 0 |
| `exec tsc -p tsconfig.node.json --noEmit --incremental false` | PASS, exit 0 |
| `lint` | PASS, exit 0 |
| `build` | PASS, exit 0; [build log](FINAL_BUILD.txt) |
| `test` | PASS, exit 0; 14 files/164 tests, 4.58s; [test log](FINAL_TESTS.txt) |
| `format:check` | PASS, exit 0 |
| `git diff --check` | PASS; untracked files separately inventoried |

Intermediate implementation runs exposed four TypeScript issues (unused import,
required route search argument and ES2020-incompatible string/array methods) and
three ESLint control-regex findings. They were corrected without upgrading the
compiler, loosening checks or changing dependency versions. Earlier 162-test and
159-test passes were superseded by the final 164-test run after adding more safety
coverage. Retiring example tests followed removal of their production features;
the unmodified baseline 130-test suite had passed before that change.

New tests cover configuration/URL escapes, schema/envelope/status mismatches,
pagination, request IDs, invalid content, numeric boundaries/nesting/quoted
strings, outbound coercion, cancellation, total/body timeout, mutation retry
denial, bounded read retries, closed routes, sanitized redirects, empty navigation,
memory-only state, safe error presentation and local cache cleanup.

## 11. Browser verification

The connected Browser execution tool was unavailable; the existing installed
Playwright infrastructure supplied local headless Chromium verification.
The provided 5173 URL initially refused connections, so this existing project was
started at `http://127.0.0.1:5173` using the pinned runner and strict port binding.

Verified root→sign-in denial, exact browser title, no protected shell/login form,
light/dark rendering, theme-menu interaction, desktop 1440×1000 and mobile 390×844
without horizontal overflow, eight retired routes returning not-found, zero
application page errors and zero backend API requests.

- [Light desktop](screenshots/light-desktop.png)
- [Dark desktop](screenshots/dark-desktop.png)
- [Light mobile](screenshots/light-mobile.png)
- [Dark mobile](screenshots/dark-mobile.png)
- [Browser outcomes](BROWSER_VERIFICATION.json)

All four screenshots were visually inspected. This is rendering/interaction
evidence, not an accessibility certification, device-fleet test or backend E2E.

## 12. Remaining limitations

- Protected access is intentionally unavailable until real authentication and
  authority are integrated; there is no preview bypass.
- No real backend, provider, database or production E2E was exercised.
- The backend continues changing externally. Revalidate the relevant stable
  contracts, runtime schema readiness and test account before Step 02B.
- Browser API origin/proxy/CORS arrangement and access credentials still need
  a non-production integration environment; no backend configuration was changed.
- Full int64/decimal transport remains deliberately blocked by the numeric guard.
- Existing example tests are archived; active tests verify current production
  code. Chromium-only screenshots do not establish all-browser accessibility.
- No production load/performance, deployment or final page-design acceptance claim.

## 13. Acceptance decision

**PASS for the authorized Step 02A foundation. Owner acceptance pending.**
All required prerequisite/final checks ran and passed after narrowly fixing test
environment blockers. No application defect remains open in the exercised scope.
Deferred authentication, dynamic authority and business integrations remain visible
and unavailable. No commit/push/deployment or backend write was performed.

## 14. Proposed Step 02B — real authentication only

After separate authorization:

1. Revalidate Identity/common/profile identity contracts and a reachable approved
   non-production runtime; agree API origin and existing staff test-account setup.
2. Implement username/E.164-phone password login using the real Identity DTOs.
   No email login, signup, SMS OTP, social provider or invented recovery flow.
3. Generate/reuse the non-secret installation identifier under a reviewed
   lifecycle and attach exact installation/bearer headers. Never treat the ID as
   device attestation. Keep access/refresh tokens in memory; reload requires login.
4. Retrieve and validate `/identity/me`; implement expiry handling and serialized
   single-flight refresh. Never retry ambiguous refresh or reuse consumed tokens.
5. Implement server logout/logout-all and clear local session/sensitive queries
   on completion/invalid session. Handle cancellation/account switches safely.
6. Replace the unconditional02A boundary only with the real session boundary;
   keep administrative domain navigation/actions unavailable until02C capability
   integration. No role-name or client owner shortcut.
7. Add contract-backed login/expiry/revocation/reload/refresh-concurrency/logout
   tests, rerun all quality checks and controlled browser acceptance.

Expected files: auth feature/access UI/tests, auth store/tests, Identity-specific
API adapters/schemas, request credential integration, router/context/query cleanup,
sign-out primitive/tests and integration documentation. No backend/schema change,
user directory, financial module, new auth system or persistent token storage.
Browser Google authentication and full effective-capability integration remain
separate scope unless explicitly authorized. Stop again at the02B gate.
