# Biho Live Admin

Production frontend foundation for the Biho Live V2 administration console.
Built on the existing React, Vite, TypeScript, TanStack Router/Query/Table,
Zustand, Tailwind and shadcn/ui project.

## Current boundary

Step 02B implements password login, validated own identity, rotating memory-only
sessions and server logout on the Step 02A foundation. Authentication opens only
a holding screen. Administrative routes and capabilities remain unavailable.
Connected non-production verification is pending; see the Step 02B report.

## Local development

Use Node 24 to match CI. The tested local Node 22.21.1 also passes the current
checks. Keep pnpm pinned to 12.23.0 and preserve pnpm-lock.yaml.
Corepack 0.34.0 cannot launch this pnpm version. Use the verified runner:

```sh
npm exec --yes --package=pnpm@12.23.0 -- pnpm dev
npm exec --yes --package=pnpm@12.23.0 -- pnpm lint
npm exec --yes --package=pnpm@12.23.0 -- pnpm build
npm exec --yes --package=pnpm@12.23.0 -- pnpm test
```

On a fresh checkout only, install with that same runner and
`pnpm install --frozen-lockfile`. Browser tests need the matching Playwright
Chromium headless shell; install with `pnpm exec playwright install chromium --only-shell`.
Do not reinstall or upgrade existing dependencies to fix unrelated failures.

## Public environment

See [.env.example](.env.example). VITE_API_BASE_URL may be `/api/v1` (same-origin)
or an HTTPS API origin with optional `/api/v1`. HTTP is accepted only for explicit
localhost/127.0.0.1/IPv6-loopback development origins. Empty configuration makes no
connection and guesses no backend address. No proxy or backend CORS is configured
by this implementation; an operator must supply the approved integration arrangement.
Credential submission also requires a secure browser context (HTTPS or loopback).

VITE values are public browser data. Never place database, provider, encryption,
Google-private, LiveKit, storage or push credentials in them.

## Structure and security

Production code lives in src/. Feature routes stay in src/routes and reusable
primitives remain in src/components. src/lib/api owns transport, envelope validation,
number safety and conservative retry behavior. Domain data schemas must be supplied
by a future reviewed feature adapter; the transport does not invent endpoints.

The numeric guard checks tokens before JSON.parse and accepts only plain safe
integers. Unsafe int64, fractional and exponent tokens fail closed. It is not a
lossless parser; a dependency proposal/approval is needed before supporting those
values. Outbound unsafe numbers and bigint are rejected without coercion.

There is no token persistence; reload requires sign-in. Only validated own identity
can reach the holding screen; business routes require future effective authority.
Authentication adapters supply strict Identity schemas. Requests default to
no retries; explicitly opted-in transient GET/HEAD retries are bounded. Mutations
cannot opt into retries. No backend integration occurs at startup.

## Documentation and preserved examples

- Step 01: [audit package](docs/audit/step-01/README.md).
- Step 02A: [implementation and acceptance](docs/implementation/step-02a/README.md).
- Step 02B: [authentication implementation and acceptance](docs/implementation/step-02b/README.md).
- Original feature patterns: [archived examples](examples/shadcn-admin/README.md).

Archived examples are outside the application, production routing, typecheck,
active test discovery and lint scope. Their fake identities/data/authentication
must never be imported into production. Original example tests remain archived.

## Attribution and license

Based on [shadcn-admin](https://github.com/satnaing/shadcn-admin) by
[satnaing](https://github.com/satnaing), under the [MIT License](LICENSE).
The original [upstream README](examples/shadcn-admin/UPSTREAM_README.md), notices,
source examples and repository LICENSE are retained.

# admin-panel
