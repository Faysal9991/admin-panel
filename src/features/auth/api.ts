import type { createApiClient, ApiResult } from '@/lib/api/client'
import { ApiError, protocolError } from '@/lib/api/error'
import {
  identitySchema,
  installationSchema,
  loginRequestSchema,
  logoutSchema,
  normalizeIdentifier,
  refreshRequestSchema,
  tokensSchema,
  type Identity,
  type LoginInput,
  type Tokens,
} from './contracts'

export type BoundAccess = { accessToken: string; installationId: string }
export type IdentityApi = {
  login: (
    input: LoginInput,
    installationId: string,
    signal: AbortSignal
  ) => Promise<Tokens>
  current: (access: BoundAccess, signal: AbortSignal) => Promise<Identity>
  refresh: (
    refreshToken: string,
    installationId: string,
    signal: AbortSignal
  ) => Promise<Tokens>
  logout: (
    access: BoundAccess,
    all: boolean,
    signal: AbortSignal
  ) => Promise<void>
}

function data<T>(result: ApiResult<T>, code: string): T {
  if (
    result.kind !== 'success' ||
    result.status !== 200 ||
    result.envelope.code !== code
  )
    throw protocolError(result.requestId, result.status)
  return result.envelope.data
}
function invalidRequest(): never {
  throw new ApiError(
    'validation',
    'CLIENT_INVALID_AUTH_REQUEST',
    'Invalid authentication request.'
  )
}

export function createIdentityApi(
  client: ReturnType<typeof createApiClient>
): IdentityApi {
  function headers(access: BoundAccess) {
    if (
      !installationSchema.safeParse(access.installationId).success ||
      !/^[A-Za-z0-9_-]{43}$/.test(access.accessToken) ||
      access.accessToken.length !== 43
    )
      invalidRequest()
    return {
      Authorization: `Bearer ${access.accessToken}`,
      'X-Installation-ID': access.installationId,
    }
  }
  return {
    async login(input, installationId, signal) {
      const request = loginRequestSchema.safeParse({
        ...input,
        installation_id: installationId,
      })
      if (!request.success) invalidRequest()
      const body = {
        ...request.data,
        identifier: normalizeIdentifier(request.data.identifier)!,
      }
      return data(
        await client.request('/auth/password/login', {
          schema: tokensSchema,
          method: 'POST',
          body,
          signal,
          retries: 0,
        }),
        'AUTHENTICATED'
      )
    },
    async current(access, signal) {
      return data(
        await client.request('/identity/me', {
          schema: identitySchema,
          headers: headers(access),
          signal,
          retries: 0,
        }),
        'IDENTITY_FETCHED'
      )
    },
    async refresh(refreshToken, installationId, signal) {
      const request = refreshRequestSchema.safeParse({
        refresh_token: refreshToken,
        installation_id: installationId,
      })
      if (!request.success) invalidRequest()
      return data(
        await client.request('/auth/refresh', {
          schema: tokensSchema,
          method: 'POST',
          body: request.data,
          signal,
          retries: 0,
        }),
        'SESSION_REFRESHED'
      )
    },
    async logout(access, all, signal) {
      data(
        await client.request(all ? '/auth/logout-all' : '/auth/logout', {
          schema: logoutSchema,
          method: 'POST',
          body: {},
          headers: headers(access),
          signal,
          timeoutMs: 5000,
          retries: 0,
        }),
        'LOGGED_OUT'
      )
    },
  }
}
