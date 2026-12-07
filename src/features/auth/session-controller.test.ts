import {
  deferred,
  rotatedTokens,
  testAuth,
  testIdentity,
  testLogin,
  testTokens,
} from '@/test-utils/auth'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { ApiError } from '@/lib/api/error'
import type { Identity, Tokens } from './contracts'

const active: ReturnType<typeof testAuth>[] = []
function fixture(now?: () => number) {
  const value = testAuth(now)
  active.push(value)
  return value
}
afterEach(() => {
  active.splice(0).forEach(({ auth }) => auth.dispose())
  vi.useRealTimers()
})
const failure = (status: number) =>
  new ApiError(
    status === 401
      ? 'authentication'
      : status === 403
        ? 'authorization'
        : 'unavailable',
    status === 401
      ? 'UNAUTHENTICATED'
      : status === 403
        ? 'FORBIDDEN'
        : 'SERVICE_UNAVAILABLE',
    'Safe failure',
    status
  )

describe('verified session lifecycle', () => {
  it('requires validated current identity after the token response', async () => {
    const { auth, api, store } = fixture()
    const identity = deferred<Identity>()
    api.current.mockReturnValue(identity.promise)
    const signingIn = auth.login(testLogin())
    await vi.waitFor(() => expect(store.getState().phase).toBe('verifying'))
    expect(auth.isVerified()).toBe(false)
    expect(store.getState().identity).toBeNull()
    identity.resolve(testIdentity)
    await signingIn
    expect(auth.isVerified()).toBe(true)
    expect(store.getState().identity).toEqual(testIdentity)
    expect(store.getState().session?.accessToken).toBe(testTokens.access_token)
  })
  it.each([401, 403])(
    'denies HTTP %s without rotating the installation or retrying login',
    async (status) => {
      const { auth, api, store, installation } = fixture()
      api.login.mockRejectedValue(failure(status))
      await expect(auth.login(testLogin())).rejects.toMatchObject({ status })
      expect(store.getState().session).toBeNull()
      expect(store.getState().identity).toBeNull()
      expect(auth.isVerified()).toBe(false)
      expect(api.login).toHaveBeenCalledOnce()
      expect(api.refresh).not.toHaveBeenCalled()
      expect(installation).toHaveBeenCalledOnce()
      expect(store.getState().notice?.message).toContain(
        status === 401 ? 'could not be verified' : 'not permitted'
      )
    }
  )
  it('clears an incomplete session and attempts bounded revocation if identity verification fails', async () => {
    const { auth, api, store } = fixture()
    api.current.mockRejectedValue(failure(503))
    api.logout.mockRejectedValue(
      new ApiError('network', 'CLIENT_NETWORK_ERROR', 'Unreachable')
    )
    await expect(auth.login(testLogin())).rejects.toMatchObject({ status: 503 })
    expect(store.getState().session).toBeNull()
    expect(store.getState().identity).toBeNull()
    expect(api.logout).toHaveBeenCalledOnce()
    expect(store.getState().notice?.message).toContain(
      'Server sign-out could not be confirmed'
    )
  })
  it('rejects identity/account mismatches rather than establishing a session', async () => {
    const { auth, api } = fixture()
    api.current.mockResolvedValue({
      ...testIdentity,
      account_id: 'f'.repeat(32),
    })
    await expect(auth.login(testLogin())).rejects.toMatchObject({
      kind: 'protocol',
    })
    expect(auth.isVerified()).toBe(false)
    expect(api.logout).toHaveBeenCalledOnce()
  })
  it('prevents duplicate login requests', async () => {
    const { auth, api } = fixture()
    const pending = deferred<Tokens>()
    api.login.mockReturnValue(pending.promise)
    const first = auth.login(testLogin())
    await vi.waitFor(() => expect(api.login).toHaveBeenCalledOnce())
    await expect(auth.login(testLogin())).rejects.toMatchObject({
      code: 'CLIENT_AUTH_BUSY',
    })
    pending.resolve(testTokens)
    await first
    expect(api.login).toHaveBeenCalledOnce()
  })
  it('rejects an already cancelled login without sending or altering a verified session', async () => {
    const { auth, api } = fixture()
    const controller = new AbortController()
    controller.abort()
    await expect(
      auth.login(testLogin(), controller.signal)
    ).rejects.toMatchObject({ kind: 'cancelled' })
    expect(api.login).not.toHaveBeenCalled()
  })
  it('discards late login results after sign-out or account switching', async () => {
    const { auth, api, store } = fixture()
    const old = deferred<Tokens>()
    api.login
      .mockReturnValueOnce(old.promise)
      .mockResolvedValueOnce(rotatedTokens)
    const first = auth.login(testLogin())
    const rejected = expect(first).rejects.toMatchObject({ kind: 'cancelled' })
    await vi.waitFor(() => expect(api.login).toHaveBeenCalledOnce())
    await auth.logout('current')
    await auth.login(testLogin())
    old.resolve(testTokens)
    await rejected
    expect(auth.isVerified()).toBe(true)
    expect(store.getState().session?.accessToken).toBe(
      rotatedTokens.access_token
    )
    expect(api.logout).toHaveBeenCalledWith(
      expect.objectContaining({ accessToken: testTokens.access_token }),
      false,
      expect.any(AbortSignal)
    )
  })
  it('an old request cancellation cannot abort a replacement session', async () => {
    const { auth, api } = fixture()
    const old = deferred<Tokens>()
    const external = new AbortController()
    api.login
      .mockReturnValueOnce(old.promise)
      .mockResolvedValueOnce(rotatedTokens)
    const first = auth.login(testLogin(), external.signal)
    const rejected = expect(first).rejects.toMatchObject({ kind: 'cancelled' })
    await vi.waitFor(() => expect(api.login).toHaveBeenCalledOnce())
    await auth.logout('current')
    await auth.login(testLogin())
    external.abort()
    old.resolve(testTokens)
    await rejected
    expect(api.current.mock.calls[0][1].aborted).toBe(false)
    expect(auth.isVerified()).toBe(true)
  })
  it('never persists tokens/identity and a fresh store requires authentication again', async () => {
    const { auth } = fixture()
    const storage = vi.spyOn(Storage.prototype, 'setItem')
    await auth.login(testLogin())
    expect(storage).not.toHaveBeenCalled()
    const fresh = fixture()
    expect(await fresh.auth.ensureVerified()).toBe(false)
    expect(fresh.store.getState().session).toBeNull()
    storage.mockRestore()
  })
})

describe('single-use refresh coordination', () => {
  it('serializes concurrent renewals and atomically replaces the token pair', async () => {
    const { auth, api, store } = fixture()
    await auth.login(testLogin())
    const pending = deferred<Tokens>()
    api.refresh.mockReturnValue(pending.promise)
    const pairs: Array<[string, string]> = []
    const unsubscribe = store.subscribe((s) => {
      if (s.session) pairs.push([s.session.accessToken, s.session.refreshToken])
    })
    const requests = [auth.refresh(), auth.refresh(), auth.ensureVerified()]
    expect(api.refresh).toHaveBeenCalledOnce()
    expect(store.getState().phase).toBe('refreshing')
    pending.resolve(rotatedTokens)
    await Promise.all(requests)
    expect(api.refresh.mock.calls[0][0]).toBe(testTokens.refresh_token)
    expect(api.current).toHaveBeenCalledTimes(2)
    expect(
      pairs.every(
        ([a, b]) =>
          (a === testTokens.access_token && b === testTokens.refresh_token) ||
          (a === rotatedTokens.access_token &&
            b === rotatedTokens.refresh_token)
      )
    ).toBe(true)
    expect(auth.isVerified()).toBe(true)
    unsubscribe()
  })
  it('cancels one waiting consumer without consuming the shared refresh twice', async () => {
    const { auth, api } = fixture()
    await auth.login(testLogin())
    const pending = deferred<Tokens>()
    api.refresh.mockReturnValue(pending.promise)
    const external = new AbortController()
    const waiter = auth.refresh(external.signal)
    const other = auth.refresh()
    external.abort()
    await expect(waiter).rejects.toMatchObject({ kind: 'cancelled' })
    expect(api.refresh.mock.calls[0][2].aborted).toBe(false)
    pending.resolve(rotatedTokens)
    await other
    expect(api.refresh).toHaveBeenCalledOnce()
    expect(auth.isVerified()).toBe(true)
  })
  it('renews ordinary local access expiry without a refresh loop', async () => {
    vi.useFakeTimers()
    const { auth, api, store } = fixture()
    api.login.mockResolvedValue({ ...testTokens, expires_in: 2 })
    await auth.login(testLogin())
    await vi.advanceTimersByTimeAsync(2001)
    expect(api.refresh).toHaveBeenCalledOnce()
    expect(store.getState().session?.accessToken).toBe(
      rotatedTokens.access_token
    )
    expect(auth.isVerified()).toBe(true)
  })
  it('preserves and enforces the absolute family lifetime rather than resetting it on rotation', async () => {
    let clock = Date.now()
    const { auth, api, store } = fixture(() => clock)
    await auth.login(testLogin())
    const deadline = store.getState().session!.familyExpiresAt
    await auth.refresh()
    expect(store.getState().session?.familyExpiresAt).toBe(deadline)
    clock = deadline + 1
    await expect(auth.refresh()).rejects.toMatchObject({
      code: 'CLIENT_SESSION_EXPIRED',
    })
    expect(api.refresh).toHaveBeenCalledOnce()
    expect(store.getState().session).toBeNull()
  })
  it.each([401, 403])(
    'handles refresh HTTP %s as invalid/restricted with no retry',
    async (status) => {
      const { auth, api, store } = fixture()
      await auth.login(testLogin())
      api.refresh.mockRejectedValue(failure(status))
      await expect(auth.refresh()).rejects.toMatchObject({ status })
      expect(store.getState().phase).toBe('expired')
      expect(store.getState().session).toBeNull()
      expect(api.refresh).toHaveBeenCalledOnce()
      expect(await auth.ensureVerified()).toBe(false)
    }
  )
  it('treats a lost refresh response as ambiguous and requires fresh authentication', async () => {
    const { auth, api, store } = fixture()
    await auth.login(testLogin())
    api.refresh.mockRejectedValue(
      new ApiError('timeout', 'CLIENT_TIMEOUT', 'Timed out')
    )
    await expect(auth.refresh()).rejects.toMatchObject({ kind: 'timeout' })
    expect(store.getState().session).toBeNull()
    expect(store.getState().notice?.message).toContain(
      'renewal could not be confirmed'
    )
    expect(await auth.ensureVerified()).toBe(false)
    expect(api.refresh).toHaveBeenCalledOnce()
  })
  it('rejects reused token pairs and rechecks current identity after rotation', async () => {
    const { auth, api } = fixture()
    await auth.login(testLogin())
    api.refresh.mockResolvedValue(testTokens)
    await expect(auth.refresh()).rejects.toMatchObject({ kind: 'protocol' })
    expect(auth.isVerified()).toBe(false)
    expect(api.logout).toHaveBeenCalledOnce()
  })
  it('does not restore a session from a refresh that finishes after logout', async () => {
    const { auth, api, store } = fixture()
    await auth.login(testLogin())
    const pending = deferred<Tokens>()
    api.refresh.mockReturnValue(pending.promise)
    const rejected = expect(auth.refresh()).rejects.toMatchObject({
      kind: 'cancelled',
    })
    api.logout.mockRejectedValueOnce(failure(401))
    expect(await auth.logout('current')).toBe('unconfirmed')
    expect(store.getState().session).toBeNull()
    pending.resolve(rotatedTokens)
    await rejected
    expect(store.getState().session).toBeNull()
    expect(store.getState().identity).toBeNull()
    expect(store.getState().notice?.message).toContain('could not be confirmed')
    expect(api.refresh).toHaveBeenCalledOnce()
  })
})

describe('logout, revocation and cache isolation', () => {
  it('clears local secrets/cache and cancels session requests before awaiting server revocation', async () => {
    const { auth, api, store, queryClient } = fixture()
    await auth.login(testLogin())
    queryClient.setQueryData(['sensitive'], { private: true })
    const pending = deferred<void>()
    api.logout.mockReturnValue(pending.promise)
    const accessSignal = api.current.mock.calls[0][1]
    const signingOut = auth.logout('current')
    expect(store.getState().session).toBeNull()
    expect(store.getState().identity).toBeNull()
    expect(queryClient.getQueryCache().getAll()).toHaveLength(0)
    expect(accessSignal.aborted).toBe(true)
    pending.resolve()
    expect(await signingOut).toBe('current-confirmed')
    expect(store.getState().notice?.message).toContain(
      'This server session was revoked'
    )
  })
  it('requires explicit logout-all confirmation and keeps its outcome distinct', async () => {
    const { auth, api, store } = fixture()
    await auth.login(testLogin())
    await expect(auth.logout('all')).rejects.toMatchObject({
      code: 'CLIENT_CONFIRMATION_REQUIRED',
    })
    expect(auth.isVerified()).toBe(true)
    expect(api.logout).not.toHaveBeenCalled()
    expect(await auth.logout('all', true)).toBe('all-confirmed')
    expect(api.logout.mock.calls[0][1]).toBe(true)
    expect(store.getState().notice?.message).toContain(
      'All account sessions were revoked'
    )
  })
  it('does not claim all-session revocation when the service cannot confirm it', async () => {
    const { auth, api, store } = fixture()
    await auth.login(testLogin())
    api.logout.mockRejectedValue(failure(503))
    expect(await auth.logout('all', true)).toBe('unconfirmed')
    expect(store.getState().session).toBeNull()
    expect(store.getState().notice?.message).toContain(
      'Server session revocation could not be confirmed'
    )
  })
  it('revalidates restrictions and never refreshes/replays an unexpected 401 request', async () => {
    const { auth, api, store } = fixture()
    await auth.login(testLogin())
    api.current.mockRejectedValue(failure(401))
    expect(await auth.revalidate()).toBe(false)
    expect(store.getState().session).toBeNull()
    expect(api.refresh).not.toHaveBeenCalled()
    expect(api.current).toHaveBeenCalledTimes(2)
  })
  it('invalidates the session when the non-secret installation binding changes', async () => {
    const { auth, store } = fixture()
    await auth.login(testLogin())
    auth.installationChanged('c'.repeat(32))
    expect(store.getState().phase).toBe('expired')
    expect(store.getState().identity).toBeNull()
    expect(await auth.ensureVerified()).toBe(false)
  })
})
