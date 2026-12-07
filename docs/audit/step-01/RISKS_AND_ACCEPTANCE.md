# Risks, verification and acceptance gate

## Prioritized findings

| ID | Priority | Evidence and consequence | Required resolution before affected work |
| --- | --- | --- | --- |
| AUD-01 | High | Backend changed externally during inspection: new Messenger contract/fixtures/validator and delivery/realtime contract edits. HEAD does not identify the audited working tree. | Recheck status/contracts before integration; establish a stable reviewed backend baseline. Preserve all concurrent work. |
| AUD-02 | High | Template login writes a mock token; authenticated layout has no auth guard; local logout does not revoke sessions. | Integrate existing Identity/Access and guard routes before exposing admin data/actions. |
| AUD-03 | High | Template cookie storage is JS-readable; backend returns rotating tokens in JSON, no cookie-auth contract. Browser/tab refresh can race and revoke families. | Approve browser storage/session continuity policy; implement serialized/coordinated refresh and ambiguous-failure reauthentication. |
| AUD-04 | High | Whole-diamond values are int64 JSON tokens; default JS parsing/number arithmetic loses precision above 2^53−1. | Verify exact numeric parsing, rendering, input and serialization before financial/catalog mutation integration. Do not alter backend wire types. |
| AUD-05 | High | Withdrawal approval is review-only; no payout settlement provider/API. Method fees are metadata-only. | Keep approved/held/not_configured visible; no paid/settled action or invented charges. |
| AUD-06 | High | Backend permission/owner/resource constraints differ from template roles. Several protected APIs are outside /admin paths. | Server-projected permission checks plus resource guards; no client role-name authority or package-to-staff mapping. |
| AUD-07 | High | REST router has no CORS support; current Vite config has no API proxy. WSS Origin allowlist is separate. | Choose public API origin and same-origin proxy or reviewed CORS solution at the integration gate. No backend change was made. |
| AUD-08 | Medium | Contracts mix embedded /api/v1 paths and servers prefixes. | Normalize exactly once; retain split contract ownership; verify every actual URL. |
| AUD-09 | Medium | Template tables assume local arrays/page numbers/counts and support role/status/name filters. User directory only accepts limit/cursor. | Server cursor adapter; no unsupported filter/sort parameters or invented totals. Local filtering must explicitly describe its loaded-page scope. |
| AUD-10 | High | Receiver details and presigned URLs are sensitive; generic query/dev logging can expose them. | Keep secrets out of logs/URL/persistent state; narrowly fetch and clear sensitive query data on exit/account switch. |
| AUD-11 | High | Trusted continuous agency media evidence remains blocked (AGY-004). Stock snapshots cannot prove qualifying minutes. | Preserve backend unavailable/blocked states; no browser-derived qualifying time or financial eligibility. |
| AUD-12 | Medium | Live/Realtime registration depends on configuration; worker/provider availability differs from database commit. | Verify enabled routes and worker/provider lifecycle in a controlled environment; distinguish committed, queued, accepted and received. |
| AUD-13 | Medium | Backend lacks aggregate analytics, generic audit browsing, global finance lists, account invite/delete/bulk and many discovered business modules. | Exclude unsupported screens/actions; separately specify backend work before frontend integration. |
| AUD-14 | High | Prior backend reports retain unresolved historical 403/503/timeouts and review/provider/load gates. | Do not relabel prior runs as resolved or production acceptance. Independently validate relevant endpoints after a stable baseline. |
| AUD-15 | Medium | No node_modules or pnpm available; active Node22 differs from CI Node24. Optional Python schema validators absent. | Install the declared toolchain/dependencies in a later authorized setup step and run actual quality checks. |

Priority describes impact on future admin integration, not a new claim of exploitable production defects. No backend fix was attempted.

## Actual verification performed

| Check | Outcome | What it establishes |
| --- | --- | --- |
| Both repository access, Git branch/HEAD/status, source reads | PASS | Correct existing projects and initial dirty backend baseline identified |
| Frontend source/configuration inspection | PASS | React/Vite/TanStack/shadcn architecture and demonstration seams identified |
| JSON parsing of current OpenAPI files | PASS: 11 | Syntactically readable contract documents |
| OpenAPI declared versions | PASS: all 3.1 | Version declarations only |
| Local $ref JSON-pointer resolution | PASS: 3,230 occurrences, zero unresolved | Referenced files/components exist; not semantic schema validity |
| Contract method/path → source registration | PASS: 178/178 | Registration coverage after prefix/placeholder normalization and bounded loop/map expansion |
| Source registrations without current contract | None observed in enumerated mounts | Includes eight newly observed Messenger operations; not a promise of runtime enablement |
| Operation ID uniqueness | PASS: zero duplicates | No duplicate identifiers in scanned operations |
| Backend worktree preservation | No writes by this audit; concurrent external changes detected | Initial status retained in evidence, external changes explicitly recorded; cannot claim entire worktree stayed byte-identical |
| Existing frontend application/config/dependency files | No audit changes | Only documentation added under docs/audit/step-01 |
| Full OpenAPI validation and shared fixtures | NOT RUN | jsonschema/openapi_spec_validator not installed in active Python; no dependency installation performed |
| Frontend lint/format/build/browser tests | NOT RUN | pnpm/node_modules absent; no runtime changes to test |
| Backend unit/race/vet/sqlc/migration/integration suites | NOT RUN | Audit-only scope; no code changes, generators, DB/test infrastructure or interference with concurrent backend work |
| Live API/browser/Google/LiveKit/S3/FCM/WSS E2E | NOT RUN | No server/provider environment or production system accessed |
| Performance/reconciliation/production readiness | NOT MEASURED | No guarantees or prior acceptance statuses changed |

The static audit follows local contract refs only and compares route declarations. It does not validate every schema instance, enforce custom UTF-8 extensions, prove every response matches its schema, test permission races or establish production availability. Implementation review examined representative security and financial owner boundaries; this is not a comprehensive independent backend security review.

## Decisions still needed

These are acceptance inputs, not permission requests to perform work during Step 01:

1. Accept the current foundation and backend-backed feature map; choose the first bounded integration slice. Proposed slice: real Identity session + current identity/permissions + guarded shell + read-only user directory/detail. Keep financial mutations for a later gate after exact-integer/idempotency handling is proven.
2. Select the intended development/staging API URL and browser origin arrangement. No production URL or secret is required in these documents.
3. Decide browser session continuity and token-storage policy, including cross-tab refresh behavior. Existing backend JSON-token protocol remains authoritative.
4. Pin/review the backend working tree after the ongoing Messenger changes stabilize. Validate current contracts and enabled routes against that state.
5. Confirm that missing aggregate/admin/private-content operations remain excluded until separate backend-owned authorization and contracts exist.

## Acceptance boundary

**Step 01 documentation is complete; acceptance is pending. No Step 02 implementation has started.**

The package is reviewable with known limitations: backend state changed concurrently, runtime tests were not executed, frontend dependencies are absent, and domain/provider/review gates remain open. Acceptance approves the audit and next bounded scope only; it is not production readiness or authorization for backend changes, new infrastructure, deployment, migrations, commit or push.
