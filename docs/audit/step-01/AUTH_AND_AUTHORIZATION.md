# Authentication and authorization audit

## Existing authentication contract

Identity is the only authentication system. There is no separate admin-login route. An existing account authenticates through Identity; current Access permissions determine administrative access. Browser routes must fail closed when permissions cannot be established.

| Step | Actual backend contract | Frontend implication |
| --- | --- | --- |
| Password login | POST `/api/v1/auth/password/login` with `installation_id`, `identifier`, `password` | Identifier is username or canonical E.164 phone; email login is unsupported |
| Installation | Client-generated lowercase 32-hex identifier | Keep it stable for its session; it is binding context, not physical-device proof |
| Tokens | Opaque random access/refresh tokens returned in JSON | No JWT payload decoding or fake client role claims; access expires in 900 seconds |
| Protected REST | `Authorization: Bearer <access_token>` plus `X-Installation-ID` | Attach the bound installation consistently; headers must not be duplicated |
| Current identity | GET `/api/v1/identity/me` | Returns backend account/profile/contact/alias projection, not template AuthUser |
| Staff projection | GET `/api/v1/identity/me/permissions` | Current staff permissions and `protected_owner`; not the full room/package capability view |
| Full capabilities | GET `/api/v1/identity/me/powers`, optionally `room_id` | Server-resolved grants/denies/policy version; resource-specific actions need matching scope |
| Refresh | POST `/api/v1/auth/refresh` with installation and single-use refresh token | Serialize rotation; reuse revokes family; old access is replaced immediately |
| Logout | POST `/api/v1/auth/logout` or `/auth/logout-all`, protected empty object | Revoke on backend, then clear local session and sensitive query data |
| Password setup/change/recovery | Existing linked-Google proof or current-password path in PUT `/identity/password` | Successful change revokes all sessions and requires reauthentication |

Sessions have a 30-day absolute family lifetime. Serialize refresh within the client and coordinate browser tabs if durable sessions are approved. Do not automatically replay a refresh after a timeout/ambiguous failure; the server provides no retry grace. Generic query retries must exclude authentication failures; financial mutations require their own idempotent recovery semantics. The storage model is an unresolved implementation decision, not an approved localStorage/cookie design.

The current backend returns tokens in JSON and does not implement an HttpOnly browser-cookie login flow. Do not pretend an HttpOnly cookie can be created by frontend JavaScript. The current template writes a token to a JavaScript-readable cookie; that demo is not a reviewed Biho session-storage policy. A frontend-only in-memory session is possible within current APIs but loses continuity on reload. Durable refresh storage needs a concrete threat-model decision at the next gate; no new authentication backend is proposed.

Google challenge/login uses a nonce-bound ID token and an approved backend OAuth audience. No browser Google flow has been exercised here. Existing username/phone credentials can use the verified password endpoint. Public sign-up, email/SMS password reset, GitHub/Facebook login and OTP verification are not supported contracts. Password creation uses 12–128 UTF-8 bytes without trimming; login retains its own documented coarse/generic-failure semantics. Template character-count validation must not be treated as server policy.

Evidence: `identity.openapi.json`, `IDENTITY_AUTH.md`, Identity HTTP/service implementation, ADR0008, and Access capabilities resolver.

## Permission map for candidate admin screens

Protected owner is a persisted backend property, not an editable role. Owners inherit catalog permissions but remain subject to mandatory account/install/live restrictions and protected-target constraints. A named admin/manager/moderator role does not imply arbitrary permissions.

| Operation | Current required authority | Important condition |
| --- | --- | --- |
| User list/basic detail | `users.read` | Cursor directory; public fields plus active/restricted status |
| User private detail | `users.read` AND `users.private.read` | Separate explicit read; no credentials or session secrets |
| Admin profile edit | `users.profile.update` | Only display_name/bio; required safe reason |
| Account restrict/lift | `users.restrict` | Cannot restrict protected owner; restriction revokes sessions; lifting restores none |
| Role CRUD and assignment read/replace | Protected owner | Cannot alter own/protected-owner assignments; exact replacement semantics |
| Capability catalog and room-role policy | `capabilities.manage` | Immutable policy publication with predecessor CAS |
| Direct capability overrides and Moderator role preset creation | Protected owner | Scoped/expiring allow or deny; fixed server catalog |
| Economic policy history | `economy.policies.read` | Bounded immutable versions |
| Economic policy publication | `economy.policies.write` AND protected owner | Explicit settings, predecessor and effective timestamp |
| Financial operation detail | `wallet.operations.read` | Known operation ID; no global list route |
| Wallet adjustment | `wallet.adjust` AND protected owner | Audited issuance/retirement, reference/reason/idempotency; single ledger writer |
| Withdrawal queue/review/full receiver detail | `withdrawals.review` | Full receiver read is specific and audited; approval is not settlement |
| Withdrawal method catalog management | `withdrawals.methods.manage` | Not in staff presets; versioned CAS; logo assignment/upload needs media authority |
| Financial host associations, including history | `agency.hosts.manage` AND protected owner | This financial endpoint is stricter than Live host-history/classification authority |
| Agency directory/profile moderation | `agencies.manage` | Manager delegation also enforces own-agency/resource checks |
| Host applications/decisions/classification/history | `agency.hosts.manage` or supported intrinsic agency authority | Exact endpoint/action checks apply; staff self-approval/classification denied |
| Room admin list/detail/close/reconcile | `live.rooms.moderate` | Global live ban removes applicable live authority even for owners |
| Activity inspection | `live.activity.read` | Evidence inspection does not imply qualifying-time completeness |
| Live policy read/publication | `live.policies.manage` | Distinct from Wallet economic/activity-policy authority |
| Global live-ban status/change | `live.participant.global_ban` | Separate from account restriction and room ban |
| Room moderation/settings/seats/locks | Corresponding `room.*` current capability | Scope, hierarchy, room state, media restrictions and policy still apply |
| Room text comment mute/delete | `room.comment.mute` / `room.comment.delete` | Dedicated capabilities; not implicit in Moderator/Room Admin presets |
| Gift admin catalog/recipient policy/history | `gifts.manage` | Room gifting also binds current room/session/recipient policy and Wallet |
| Package catalog/history/subscribers/visuals | `packages.manage` | Assigning nonempty visuals additionally needs `media.manage` and valid asset ownership |
| Package administrative purchase list | `packages.purchases.read` | Bounded purchase projection |
| Package free grant/extension | `packages.grant` | Separate from legacy `packages.entitlements.manage` |
| Package revocation | `packages.revoke` | Root/grant/legacy resource semantics differ; no automatic refund |
| Administrative grant history | Either `packages.grant` or `packages.revoke` | Does not imply authority to perform both writes |
| Media upload/assignment | Purpose-dependent `media.manage` plus target-domain permission | READY, exact purpose/target/uploader checks; use per-purpose contract |
| Fixed-template announcement | `notifications.announce` | At most 100 explicit accounts, audited/idempotent |
| Delivery inspection/retry | `deliveries.read` / `deliveries.retry` | Retrying does not re-post a financial operation |
| Social, Messenger, personal notifications/presence | Current account/participant only | No staff surveillance bypass or admin message-content reader |

Use this table to design visibility, then use the endpoint/repository contract for each request. Permission presence alone does not bypass target, resource, account status, policy, audit or owner constraints. A 403 must remove/disable the action and refresh authority as appropriate; cached navigation is never the security boundary.

## Realtime protocol

When `WS_ENABLED` is enabled, connect to `/api/v1/realtime` using WSS in the deployed browser. Authentication is the first bounded JSON frame within five seconds: current `access_token`, `installation_id`, `type: auth`, `client: browser`, and optional supported replay cursor. Follow `realtime.openapi.json` for exact frame schemas.

Tokens are forbidden in URLs and subprotocols. Exact browser Origin allowlisting is required. Session/account/installation validity is rechecked throughout the connection. The gateway accepts defined ACK/control messages, while business mutations use REST. Notifications are recipient-only, at least once, deduplicated by notification ID. Stale/foreign/evicted cursors require a fresh snapshot. Personal presence is not global user presence. Messenger's current outbound typing/event extension does not create staff access to private messages.

No socket client, new session mechanism, permission cache authority or route guard was implemented in this audit.
