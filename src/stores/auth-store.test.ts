import { beforeEach, describe, expect, it, vi } from 'vitest'
import { useAuthStore } from './auth-store'

beforeEach(() => useAuthStore.getState().clearSession())

describe('in-memory session foundation', () => {
  it('starts signed out and has no fake account, role or login setters', () => {
    expect(useAuthStore.getState().session).toBeNull()
    expect(useAuthStore.getState()).not.toHaveProperty('user')
    expect(useAuthStore.getState()).not.toHaveProperty('setAccessToken')
  })

  it('stores no secrets in browser storage and resets on module reload', async () => {
    const local = vi.spyOn(Storage.prototype, 'setItem')
    const syntheticSession = {
      accessToken: 'synthetic-access',
      refreshToken: 'synthetic-refresh',
      installationId: 'a'.repeat(32),
      expiresAt: 1,
      accountId: 'a'.repeat(32),
      familyExpiresAt: 2,
    }
    useAuthStore.setState({ session: syntheticSession })
    expect(local).not.toHaveBeenCalled()
    useAuthStore.getState().clearSession()
    expect(useAuthStore.getState().session).toBeNull()
    vi.resetModules()
    const fresh = await import('./auth-store')
    expect(fresh.useAuthStore.getState().session).toBeNull()
    expect(local).not.toHaveBeenCalled()
    local.mockRestore()
  })
})
