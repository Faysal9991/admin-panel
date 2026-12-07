# Session lifecycle and security decisions

## Components and responsibility

`src/lib/api` remains the single transport and numeric/envelope safety layer.
`features/auth/api.ts` is a domain adapter using that client. `contracts.ts` owns
strict Identity schemas. The existing Zustand auth store is extended without a
persistence middleware. `session-controller.ts` is the single production lifecycle
coordinator, injected into existing TanStack Router context with its QueryClient.
Store/controller factories enable isolated tests; production uses one store.
UI selects lifecycle/own identity, not token values. No transport→router cycle exists.

## Lifecycle

`signed-out → authenticating → verifying → verified` requires both a validated
token pair and validated matching own account ID. `verified → refreshing → verified`
atomically replaces the pair and rechecks identity. Failures end in `signed-out`,
`expired` or `unavailable`; sign-out passes through `signing-out`. The holding UI
hides identity while verification/refresh is pending. Focus/visibility rechecks
own identity. Unexpected 401 is terminal, without mutation replay.

A private generation counter and verified-generation marker prevent stale login,
identity or refresh results from restoring a terminated/replaced session. Direct
store population cannot establish the private verification marker. This guards
accidental state misuse, not malicious JavaScript already executing in the origin.
Each generation has an abort controller. Session termination cancels requests,
clears both tokens/identity and cancels/clears TanStack Query caches immediately.
Late known issued pairs receive best-effort bounded current-session revocation.
Failed incomplete identity verification denies access and attempts cleanup when
credentials are known; unconfirmed revocation is described accurately.

## Refresh concurrency and deadlines

One promise serializes refresh per session/tab; callers share it rather than
consume the same single-use token twice. Cancelling one waiter releases that
waiter without aborting the shared rotating request. Session termination aborts
the generation. Tokens are replaced together, account consistency/replacement
values are checked, and identity is fetched before verified state returns.

One expiry timer renews at the conservative local access deadline. Request start
plus returned seconds avoids granting extra time for network latency. A fixed
request-start+30days family deadline is never renewed. Backend expiry remains
source of truth; wall-clock jumps can conservatively end access or cause a server
401, never grant backend authority. Browser timer throttling is handled by route
and visibility verification. Every transport call is bounded (default10s; logout5s).
There are no auth retries, refresh loops, or failed-mutation replays. Lost refresh
responses require fresh login; the client cannot know the newly issued token.
Tabs do not share tokens or refresh families, so no cross-tab token coordination
or token broadcast is necessary. Other tabs discover server revocation on their
next identity/expiry check; immediate push-based revocation is not implemented.

## Installation identity policy

Only the non-secret `biho.installation-id` is in localStorage. A 16-byte
`crypto.getRandomValues` ID is encoded lowercase hex, validated and read back.
Web Locks serialize first-time generation across tabs where available. The fallback
uses synchronous storage but cannot guarantee atomic creation across processes;
storage changes terminate a mismatched active/pending session. Blocked/corrupt
storage fails closed rather than silently rotating. Logout preserves the ID;
manual site-data clearing changes browser identity, requires reauthentication,
and is never triggered automatically to evade restrictions. This persistent
pseudonymous ID can correlate sessions in this origin; it is not a physical device
fingerprint, secret, or proof of hardware ownership. No invasive fingerprinting.

## Logout acknowledgements

Current logout and logout-all are distinct server operations. All-session logout
requires explicit confirmation; cancelling sends nothing. Local access ends before
network completion. Only validated server acknowledgement permits a confirmed
current/all-revoked message. Network, expiry, refresh race or response failure
produces local-cleared/server-unconfirmed messaging. During refresh, the captured
old access may already be invalid; late known pairs get best-effort cleanup.
Unknown remote outcomes cannot be represented as confirmed revocation.

## Browser security boundary

Credential submission requires configured, validated public API URL and a secure
browser context (HTTPS or trusted loopback). Missing/invalid config makes no guessed
connection. Existing URL validation rejects unsafe paths/protocols/embedded secrets.
The transport omits browser credentials, disables response caching and retains
safe correlation and exact-integer guards. Authentication secrets never enter
localStorage, sessionStorage, cookies, IndexedDB, URLs, logs or persistent caches.
A full reload loses authentication. Non-secret theme/layout preferences may use
existing cookies. Any successful XSS could still steal memory-only tokens; this
implementation does not claim immunity from compromised origin scripts.

Redirects after login are allowlisted to `/`. No profile/username/package/role label
establishes administrative authority. Only own identity is shown; no admin shell,
business routes or dynamic staff capabilities are integrated before Step 02C.
