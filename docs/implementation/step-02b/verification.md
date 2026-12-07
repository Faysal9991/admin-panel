# Verification and environment requirements

## Connected backend: BLOCKED / NOT TESTED

No approved non-production API URL, safe browser origin/proxy or provisioned test
account was supplied. No connected authentication request, backend write, database
operation, account creation, runtime startup or production request was performed.
The browser UI code is connected to real contract adapters; verification below
intercepts API requests and does not establish deployed integration success.

Source inspection: `internal/platform/config/{config,database,identity,redis}.go`
and `cmd/api/main.go` establish environment modes, HTTP binding/timeouts,
PostgreSQL-backed identity and optional integrations. Database host/name/user/secret
and SSL mode must be explicitly configured server-side. Development/test names
are isolated; staging requires certificate verification. No DB credentials belong
in VITE variables. Missing Google config disables Google exchange only; password
login does not require adding Google credentials. Composition loads other enabled
module/provider configuration; the operator must attest current runtime/schema
readiness and migration level. Redis settings apply if enabled. This review did
not reveal or print local backend secrets.

For connected acceptance, provide approved public VITE_API_BASE_URL and browser
origin or approved same-origin proxy, confirm non-production runtime/database and
Identity contract baseline, and authorize an existing test account. Credentials
should remain in ignored local configuration or be entered privately. Do not
alter schema/permissions, install wildcard CORS or bypass browser security.

## Commands and actual results

Every package operation used the existing launcher, without installation/upgrades:

```sh
npm_config_cache=/tmp/biho-step01-npm-cache npm_config_offline=true npm exec --yes --package=pnpm@12.23.0 -- pnpm <arguments>
```

Node v22.21.1, pnpm12.23.0. Corepack0.34.0's pnpm executable path remains unusable;
the approved pinned runner succeeds. No package.json/lockfile edits.

| Arguments / command | Exit | Result |
| --- | --- | --- |
| `exec tsc -p tsconfig.app.json --noEmit` | 0 | Application TypeScript passes |
| `exec tsc -p tsconfig.node.json --noEmit` | 0 | Vite configuration TypeScript passes |
| `lint` | 0 | ESLint passes |
| `build` | 0 | TypeScript build + Vite production build pass |
| `test` | 0 | 224 tests / 20 files, 4.44 seconds |
| `format:check` | 0 | Existing repository Prettier scope passes |
| `git diff --check` | 0 | No whitespace errors |
| `node /tmp/biho-step02b-browser.mjs` | 0 | Isolated Playwright Chromium checks pass |
| Production auth/persistence source scan | 0 | Reviewed allowed non-secret matches; no production mock login |

Final raw logs are in [evidence](evidence/). TypeScript success emits no text.
Prettier follows the existing .prettierignore, which excludes docs; no configuration
was changed. The baseline was164 tests/14files; all baseline checks passed.
An early development run failed on an obsolete sign-out test missing router
context; the test now exercises the real controller/router. Early lint findings
(type imports, unused import, event-time ref access) were corrected. Neither
coverage nor existing suites were removed to make the final run pass.

Added tests cover actual request binding/schema/validation, username/phone,
invalid/restricted credentials, malformed responses, installation storage,
identity mismatch/failure, expiry/family boundary, atomic rotating pairs,
single-flight refresh, cancelled waiter, ambiguous response, revoked token,
stale login/refresh/account switching, logout during refresh, immediate cache
cleanup, all-session confirmation, unconfirmed revocation, safe errors,
no persistence, reload, verified ordinary-account route denial and OS theme change.
Unsafe integer/transport tests remain active. No real test-account credentials
are stored in fixtures; all API fixtures are synthetic and test-only.

## Production-source scan

```sh
rg -n --glob '!*.test.*' --glob '!src/test-utils/**' 'localStorage|sessionStorage|indexedDB|persist\(|console\.|document.cookie|mock|faker|preview|testAuth|fixture|hardcoded' src
```

Reviewed matches: validated non-secret installation storage and storage-change
listener; existing theme/layout cookie utilities and sidebar preference; a layout
option's accessibility label containing “preview”. No secret persistence,
production fixture import, fake identity, token-derived authority or log call
was found. Existing devtools remain environment-gated. Tests and archived examples
are outside production routes; the production build succeeds without them.

## Isolated browser results

All `/api/v1/**` requests were intercepted within a fresh browser context; synthetic
password and tokens were generated at runtime, never printed. The temporary UI
server used a command-scoped `VITE_API_BASE_URL=/api/v1`, no proxy or env-file edits.
The driver is preserved in [browser-verification.mjs](evidence/browser-verification.mjs)
(import Playwright from this repository when rerunning). Start a loopback Vite
server on5174 with that command-scoped variable before running it; it writes only
/tmp evidence. This is an isolated verification harness, never application code.

At1440×1000 and390×844: light/dark layout, correct document title, anonymous denial,
no startup API request, no horizontal overflow, required validation, keyboard
Tab/Enter, visibility toggle, disabled submit/loading, pending identity before
holding, safe401 presentation/password clearing, own holding only and authenticated
`/admin/users`404 all passed. Refresh used a short synthetic expiry and produced
one renewal plus identity reread. Confirmed current logout, all-session cancel/
confirmation, reload reauthentication, stable installation ID, lost refresh response
with no retry, and failed server logout with accurate local-only result passed.

LocalStorage contained only `biho.installation-id`; sessionStorage was empty.
No passwords/tokens appeared in URL, rendered markup or captured logs/storage.
No unexpected console/page errors. Three expected simulated network failures
(401, aborted refresh response,503) were distinguished from application errors.
[Structured browser results](evidence/browser-results.json) record request counts.

Screenshots were visually inspected and contain no credentials or real users:

- [Desktop light](screenshots/light-desktop.png)
- [Desktop dark](screenshots/dark-desktop.png)
- [Mobile light](screenshots/light-mobile.png)
- [Mobile dark](screenshots/dark-mobile.png)
- [Safe error state](screenshots/safe-error-desktop.png)
- [Own-identity holding screen, synthetic account](screenshots/holding-desktop.png)

Manual screen-reader testing, browser-engine matrix and actual backend security
headers/runtime behavior are not certified by these isolated Chromium checks.
