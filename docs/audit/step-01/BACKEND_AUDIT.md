# Backend implementation audit

## Evidence and architecture

Repository: `/Users/neoscoder/Projects/biho-live-backend`, branch `main`, HEAD `5b77997517b6d3f0ebceb1f7c0982d5bb4985521`. The worktree contains existing modified and untracked files. Findings include those changes and cannot be reproduced from HEAD alone. See [source evidence](SOURCE_EVIDENCE.md).

The backend is a Go modular monolith (`github.com/Faysal9991/mega-backend`; `go.mod` declares Go 1.26.3). It uses Chi/net/http, PostgreSQL/pgx/sqlc, Goose, optional Redis, LiveKit, S3-compatible storage and Firebase delivery adapters. Database queries and migrations remain backend-owned. The frontend must use HTTP contracts, never direct database access.

`cmd/api/main.go` composes the existing services and repositories. `internal/platform/httpserver/router.go` mounts business handlers under `/api/v1`; health probes remain at root. Authentication/authorization and financial state resolve through PostgreSQL. Modules coordinate through existing adapters and transactional guards. `cmd/worker` processes persisted delivery/provider intents; UI success does not prove provider delivery.

The opening paragraphs of `SYSTEM_ARCHITECTURE.md`, `TESTING_STRATEGY.md`, historical migration documents and some earlier feature rows describe old foundation phases. Later sections/ADRs and current executable code supersede those historical descriptions. For example, required-media qualification remains blocked, but ordinary hosting, room locks, social relationships and package visuals now have implementations. Do not translate an old “no service implemented” sentence or an old “lock deferred” row into current feature status. ADR0024 and `MESSENGER_CALL_EXTENSION_POINTS.md` appeared during this audit; they explicitly retain participant privacy, block voice pending secure validation, and defer calls/paid-call settlement.

## Actual module ownership

| Owner | Existing implementation | Admin implications |
| --- | --- | --- |
| Identity | Google challenge/login/proofs, username/phone password login, session rotation/revocation, installation binding, restrictions | Reuse the existing account/session protocol; no admin-only credential store |
| Profiles | Own/public profile projections, allowlisted display_name/bio changes; avatar attachment through Delivery | Directory data differs from template first/last-name/email/role model |
| Access | Persisted staff roles/assignments, protected owner, one effective capability engine, direct overrides, room policies, append-only audit | Navigation and action visibility mirror current server decisions; never authorize by role name |
| Wallet | One diamond ledger, available/held balances, transfers, gifts, policies, adjustments, reservations/reviews, dynamic methods | No local settlement, price, fee, eligibility or balance calculations as authority |
| Agency | Association/classification/history and activity-context rules, trusted activity calculation | Business classifications do not grant staff access; leaving/rejoining has explicit context semantics |
| Live | Rooms, provider membership/seats, moderation, policies, agency workflows, locks, comments and reconciliation | Explicit staff and room-scoped APIs; provider state can converge asynchronously |
| Delivery | Gift catalog/history, uploads/asset validation, attachments, announcements, notifications, push and delivery inspection/retry | Reuse media lifecycle; retry delivers persisted intent without posting money again |
| Packages | Versioned catalog/visuals, purchases, subscribers, free grants/extensions/revocations, effective visuals | Dynamic package names; current terms, paid snapshots and free grants remain distinct |
| Realtime | Optional first-frame-authenticated personal WSS, unread/ACK/presence REST | Recipient-only events; no generic command socket or admin surveillance API |
| Social | Own friendship/follow/block/privacy/counts and authorized online friends | No staff graph/presence bypass or global social administration API |
| Messenger, uncommitted | Canonical private conversations, messages/events/commands, typing/presence and private image access | Latest working-tree contract exists; participant-only access, no admin content reader; review/verification remains separate |

Primary implementation evidence: `internal/modules/*/httpapi/handler.go`, `internal/modules/access/{access.go,capabilities.go}`, Access PostgreSQL capability/authorization adapters, Wallet `postgres/{repository.go,commands.go}`, Live `postgres/{repository.go,reads.go}`, Package `postgres/{repository.go,reads.go}` and `cmd/api/main.go`.

## Administrative surface

| Area | Existing operations | Boundaries |
| --- | --- | --- |
| Users | Directory/basic detail, private detail, profile PATCH, restrict/lift | No generic account-create/delete/invite endpoint; private projection has additional permission |
| Staff | Role CRUD, exact role assignment replacement, Moderator-role preset, capability catalog/policy and direct overrides | Protected-owner checks on role/assignment/override administration; preset name is not authority |
| Financial | Policy history/publication, operation detail by known ID, issuance/retirement adjustment, withdrawal queue/review, host associations | No global transaction-list, global balance-list, reconciliation HTTP API or payout provider operation found |
| Withdrawal methods | List/create/versioned update including enabled/order/field definitions/logo metadata | Immutable versions, predecessor CAS, masks in lists, audited full receiver read on specific withdrawal |
| Agencies/hosts | Admin agency directory/profile decisions, delegated managers, host applications/decisions, classifications/history/activity | Several staff operations use non-admin paths and additional agency/resource checks |
| Rooms | Admin list/detail/close/reconcile; scoped moderation, lock/settings/seats/global live bans/comments | Staff permission and room capabilities differ; no invented ownership-transfer/host-handover endpoint |
| Gifts | Admin catalog create/update, recipient mode policy, gift history | Separate non-room financial gift and room catalog gift flows; no client-authored price |
| Packages | Catalog/history/subscribers/purchases, visuals/history, grants/extensions/revocation/history | Package-safe benefits are allowlisted; package management cannot grant staff/financial power |
| Delivery | Fixed-template announcements, delivery inspection/retry, protected media lifecycle | No arbitrary global broadcast, unbounded recipient list or provider-secret projection |

The [API inventory](API_INVENTORY.md) gives exact methods, paths, request/response schema pointers and handler registrations. It includes non-admin endpoints to prevent mistaken assumptions about missing resource actions.

## Financial invariants affecting UI

1. Whole diamonds are checked int64 JSON integer tokens. JSON.parse and ordinary JavaScript numbers cannot represent every int64 exactly. A future transport must preserve integer lexemes and serialize exact integers without changing the contract to strings. Existing Axios installation alone does not solve this.
2. Wallet is the single writer. Server resolves prices, applicable policy, fees, eligibility, distribution and protected authority. A UI can show previews only when supported; it cannot manufacture trusted totals.
3. Financial command keys are actor/operation scoped and bind canonical input. Same key plus changed input conflicts. Retrying an ambiguous commit must preserve the original key and exact request; a new key may create a new effect.
4. Withdrawal requests reserve funds. `pending`/`approved` are review states, not payment confirmation. Reject/cancel releases once under existing transitions. Approval retains the reservation; actual settlement is `not_configured`.
5. Dynamic method fees are metadata-only. Existing Wallet policy controls charged fees. Do not add method fees or infer provider-specific calculations.
6. Policy/version edits use documented predecessor CAS. Conflict requires refresh and deliberate resubmission; a frontend must not silently overwrite a newer policy.
7. Full receiver details are available only on the specific audited reviewer read. Lists, ordinary history and retries are masked. Avoid persisting plaintext in browser storage, query persistence, logs, analytics or URLs.
8. Agency qualifying activity needs trusted continuous evidence when required media is enabled. Stock provider snapshots do not establish qualifying minutes. Missing evidence must remain unavailable/blocked, with no client reconstruction.

Evidence: `FINANCIAL_ENGINE.md`, ADR0010/0011/0013/0017/0022, Wallet command/read adapters, wallet.openapi.json and current permission matrix.

## Runtime and integration dependencies

Business handlers require successful configured database/schema initialization. Startup checks are read-only; migrations are explicit operations. The uncommitted Messenger composition now adds schema readiness requirements for migration 22. No runtime migration or database connection was attempted in this audit.

Live/agency routes mount only when `LIVEKIT_ENABLED` enables the Live service. All four Realtime routes mount only when `WS_ENABLED` enables the gateway, including its unread/ACK/presence REST resources. Media/push/provider operations have their own configuration gates and worker dependencies. Contract existence does not establish availability in a running environment. Actual environment values were not inspected.

There is no REST CORS middleware in the inspected router, and Vite has no API proxy configured. A browser needs an agreed same-origin proxy arrangement or a separately reviewed backend CORS configuration. WebSocket Origin validation is a different existing mechanism and does not supply REST CORS.

Keep Google/LiveKit/storage/push/database/encryption credentials server-side. A later frontend public API base setting may contain only a public URL; no backend secret belongs in a `VITE_*` variable. Uploads must use existing intents, checksum/content validators, approved asset metadata and purpose/ownership checks. Presigned URLs are transient secrets.

Historical verification documents report scoped passes and unresolved historical 403/503/timeouts, missing trusted activity collection, independent reviews and provider/load gates. This audit does not reclassify those backend capabilities as production-ready or independently verified.
