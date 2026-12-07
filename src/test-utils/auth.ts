import { vi } from 'vitest'
import { createAuthStore } from '@/stores/auth-store'
import { createAppQueryClient } from '@/lib/api/query-client'
import type { IdentityApi } from '@/features/auth/api'
import type { Identity, Tokens } from '@/features/auth/contracts'
import { createAuthController } from '@/features/auth/session-controller'

// Synthetic, non-production fixtures. Never imported by application code.
export const testInstallation = 'b'.repeat(32)
export const testIdentity: Identity = {
  account_id: 'a'.repeat(32),
  display_name: 'Test account',
  contact_email: '',
  avatar_url: '',
  username: 'fixture_user',
  phone: '',
  phone_verified: false,
}
export const testTokens: Tokens = {
  access_token: 'A'.repeat(43),
  refresh_token: 'B'.repeat(43),
  account_id: testIdentity.account_id,
  expires_in: 900,
}
export const rotatedTokens: Tokens = {
  ...testTokens,
  access_token: 'C'.repeat(43),
  refresh_token: 'D'.repeat(43),
}
export const testLogin = () => ({
  identifier: testIdentity.username,
  password: 'x'.repeat(12),
})

export function deferred<T>() {
  let resolve!: (value: T) => void
  let reject!: (reason?: unknown) => void
  const promise = new Promise<T>((yes, no) => {
    resolve = yes
    reject = no
  })
  return { promise, resolve, reject }
}
export function testAuth(now?: () => number) {
  const api = {
    login: vi.fn<IdentityApi['login']>().mockResolvedValue(testTokens),
    current: vi.fn<IdentityApi['current']>().mockResolvedValue(testIdentity),
    refresh: vi.fn<IdentityApi['refresh']>().mockResolvedValue(rotatedTokens),
    logout: vi.fn<IdentityApi['logout']>().mockResolvedValue(undefined),
  }
  const store = createAuthStore()
  const queryClient = createAppQueryClient()
  const installation = vi.fn(async () => testInstallation)
  const auth = createAuthController({
    api,
    store,
    queryClient,
    installation,
    now,
  })
  return { auth, api, store, queryClient, installation }
}
