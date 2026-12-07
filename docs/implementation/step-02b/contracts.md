# Authentication contract evidence

Evidence is the actual Go handler/service/types/repository/SQL and OpenAPI snapshot,
not an invented admin-specific authentication API. See the full paths and SHA-256
values in [fingerprints](evidence/contract-fingerprints.json). All eight matched
the initial worktree bytes. Backend HEAD alone does not identify its dirty worktree.

Every route below is under `/api/v1`. Successful envelopes require HTTP 200,
`success: true`, the exact listed code and a schema-validated `data`. The existing
transport validates error/success envelopes, bounded matching request correlation,
content type, JSON and exact safe integers before the adapter accepts domain data.

| Method and route | Request | Exact success code / data |
| --- | --- | --- |
| POST `/auth/password/login` | JSON `installation_id`, `identifier`, `password` | `AUTHENTICATED` / token pair |
| GET `/identity/me` | Bearer access token and `X-Installation-ID` | `IDENTITY_FETCHED` / own identity |
| POST `/auth/refresh` | JSON `installation_id`, `refresh_token` | `SESSION_REFRESHED` / replacement token pair |
| POST `/auth/logout` | Bearer + installation header, JSON `{}` | `LOGGED_OUT` / `{logged_out:true}` |
| POST `/auth/logout-all` | Bearer + installation header, JSON `{}` | `LOGGED_OUT` / `{logged_out:true}` |

Installation/account IDs are 32 lowercase hexadecimal characters; opaque tokens
are 43 base64url characters. No JWT decoding or token claims exist. Token data is
strictly `{access_token, refresh_token, expires_in, account_id}`; expires_in is an
integer from 1 through 900. Identity data strictly includes account_id, display_name
(max256), contact_email(max320), avatar_url(max2048), username(max32), phone(max16)
and phone_verified(false in this contract). Additional/malformed fields fail closed.
Avatar URLs are not loaded by the holding UI.

## Identifier and password validation

The raw identifier is at most 128 UTF-8 bytes. A leading `+` selects canonical phone
validation: `+`, nonzero country prefix, total 8–15 digits, no trailing whitespace.
Otherwise reject non-ASCII before lowercasing, trim only ASCII space/tab/CR/LF,
lowercase, then accept `[a-z][a-z0-9_]{2,31}`. Email is unsupported. The frontend
mirrors this, including rejecting Unicode case-fold lookalikes.

Login passwords are 1–128 UTF-8 bytes, without trimming. The backend's separate
new-password minimum is not applied to existing-account login. Passwords remain
in form/request memory only and clear when an attempted submission settles.

## Session semantics and errors

SQL sets access lifetime to 15 minutes and an absolute refresh-family deadline of
30 days. Returned expires_in may be lower near the family boundary. Refresh
rotates both tokens immediately; old access is replaced. Consumed-refresh reuse
revokes the family. There is no retry grace or safe blind refresh retry. The
frontend conservatively anchors deadlines to request start and never extends the
family clock after rotation. The backend caps live families at five.

Unknown credentials/wrong passwords/passwordless accounts produce generic 401.
Correct credentials for restricted accounts/installations may produce 403.
Own-identity SQL filters inactive/restricted installations and invalid sessions;
a generic 401 cannot distinguish restriction from expiry/revocation. The UI does
not invent that diagnosis. Invalid payloads, rate limits, network/service failures,
and malformed responses remain distinct safe failures. Rate windows include
30/IP,10/installation,5/identifier per minute; connected tests must avoid bursts.

Common correlation and the actual response helper bound request IDs to 64
characters; the Identity specification's looser 128-character limit is not used
to weaken the existing transport. Header/body correlation must match. All auth
numeric fields fit the existing safe-integer guard; no number coercion was added.
