# Backend-backed admin feature coverage

This is a frontend audit projection of current backend code/contracts, not an update to the backend's authoritative `docs/business/FEATURE_COVERAGE_MATRIX.md`. Backend status such as `implemented`, `verified` or `blocked` remains governed by that matrix and its later verification reports. **Every Biho admin integration in this frontend is currently unimplemented.** The template pages are UI examples.

“Contract-backed” below means source and HTTP contract exist. It does not mean deployed, enabled, independently reviewed or approved for production. Proposed screen names are planning labels, not new routes or approved implementation scope.

| Backend feature/reference | Candidate admin UI | Actual support and limits | Frontend disposition |
| --- | --- | --- | --- |
| IDN-001 / PRO-001 / ADM-001 | Session, user directory/detail/profile/restriction | Identity + profiles contracts; users.read and separate edit/private/restrict powers | Reuse auth and users UI patterns; replace demo model/actions |
| CAP-001 / MOD-002 | Staff roles, assignments, capability policies/overrides | Existing Access engine; protected-owner gates, scoped powers, explicit denies | Add only after real session/permission foundation |
| WAL-001 / TRF-001 | Financial operation inspection | Operation by ID exists; no global administrative wallet/history/balance list | Build only supported inspection; global explorer is a backend gap |
| WAL-001 | Audited wallet adjustment | Owner + wallet.adjust; issuance/retirement, exact amount, reference/reason/key | Sensitive separate action; no generic balance editing |
| WDR-001 | Withdrawal queue/detail/review | Review and reserve/release exist; specific full receiver read audited; no payout | Label states precisely; never expose “mark paid”/provider payout |
| WDR-002 | Withdrawal-method configuration | Versioned catalog/fields/enabled/order/metadata/logo; explicit permission; metadata-only fees | Contract-backed; exact validation and CAS required |
| WAL-001 / AGY-003 | Economic/activity policy administration | Immutable explicit versions and effective dates, owner checks; no guessed rates | Contract-backed sensitive forms; require all documented inputs |
| AGY-001 / AGY-002 / AGY-003 | Agencies, host applications/classifications/history/activity | Live/agency operations and separate financial association endpoints | Reuse tables/detail forms; respect differences in authority |
| AGY-004 | Required-media qualification | Trusted continuous collector remains blocked; snapshots earn no new required-media time | Show backend evidence/state; no calculated eligibility or “verified minutes” claim |
| ROM-001 / ROM-002 / MOD-002 | Room directory/detail/moderation/locks/seats/global live bans | Existing Live contracts, enablement and resource capability gates; physical provider convergence may lag | Contract-backed bounded tools; no invented handover/ownership transfer |
| Live comments / ADR0020 | Room comment history, delete/mute where authorized | Same-session bounded history and dedicated room.comment powers | Not a global comment archive; context and authority required |
| GFT-001 / delivery gift extension | Gift catalog/history/recipient policy | Catalog/version/idempotency, existing Wallet settlement and provider delivery separation | Contract-backed; do not merge room gifts with non-room /gifts financial contract |
| ENT-001 / ENT-002 / ENT-003 | Packages, visuals, subscribers/purchases/free grants/history | Dynamic packages and independent visuals; dedicated grant/revoke powers, safe benefits | Contract-backed; reuse forms/tables with current-version references |
| MED-001 / MED-002 / MED-003 | Purpose-specific asset upload/preview/assignment | Existing bounded JPEG/PNG/GIF/strict bitmap SVGA profiles depend on purpose | Integrate purpose-specific validators; no unrestricted upload manager or arbitrary SVGA promise |
| NTF-001 / NTF-003 / ADR0014/0021 | Own inbox, fixed announcements, delivery inspection/retry | Existing durable inbox/worker; explicit recipients, fixed templates; private WSS | Contract-backed within scope; no arbitrary global broadcasts or all-user inbox reading |
| SOC-001 / SOC-002 / PRS-002 / NTF-004 | No global social administration screen | Own graph/privacy/online friends only; no staff bypass | Keep out of admin navigation unless separate authorized operator use is defined |
| MSG-001 / MSG-002 / MSG-003 / CAL-001, ADR0024 | No admin message audit screen | 8 participant operations in newly observed uncommitted contract; no admin content reader; voice blocked, calls deferred; private image/realtime extension documented | Do not connect template Chats as administrative surveillance |
| LVL-001 | Levels | Discovered requirements; no module/HTTP contract found | Block implementation pending backend-defined scope |
| RSL-001 | Resellers/stock/recharge | Discovered requirements; no corresponding HTTP contract found | Backend gap; adjustment is not reseller recharge |
| LDR-001 | Financial/engagement leaderboards | No general leaderboard admin contract; ranked room discovery is a different feature | Do not invent leaderboard endpoints |
| ENG-001/002/003 | Gift Chain, Fireworks, Rocket | Requirements discovered; no executable admin contract found | Defer |
| GAM-001 / PKB-001 | Games / PK battles | Scope unspecified/discovered; no implementation evidence found | Defer; no assumed mechanics |
| FED-001 | Feed management | No implemented feed moderation/admin contract found | Defer |
| COS-001 | Standalone themes/effect ownership | Packages expose visual benefits; no independent theme marketplace/admin contract | Limit to existing package visuals |
| Moderation/device controls | Account restrictions and room/live restrictions | No general physical-device ban/appeal/content moderation console contract found | Support exact existing restriction types only |
| Analytics/dashboard | Business aggregates/revenue/online count/growth | No aggregate admin statistics API found; health endpoints are probes | No fake metrics or full-scan client aggregation |
| Support/help center | Ticket/support workflows | No corresponding domain API found | Template help page is not support infrastructure |
| Audit/history | Domain histories and request IDs | Domain-specific moderation, policy, grant and financial histories exist; no generic global audit query endpoint | Use existing histories; global audit viewer is a backend gap |
| Template tasks/apps/invite/delete | No Biho business mapping | Template-only fixtures/forms; no backend task, app marketplace, user invite/delete/bulk APIs | Omit unsupported actions from future production navigation |

Feature IDs above preserve recognizable backend IDs where documented. ADR references are used where this audit does not establish a stable feature ID. No new backend requirement, acceptance status or business rule is created by this table.
