import type { QueryClient } from '@tanstack/react-query'
import {
  type createAuthStore,
  useAuthStore,
  type AuthPhase,
  type SessionSecrets,
} from '@/stores/auth-store'
import { ApiError, protocolError } from '@/lib/api/error'
import type { IdentityApi, BoundAccess } from './api'
import {
  loginFormSchema,
  type Identity,
  type LoginInput,
  type Tokens,
} from './contracts'
import { getInstallationId } from './installation'
import { authFailure, type AuthNotice } from './notice'

function changed() {
  return new ApiError(
    'cancelled',
    'CLIENT_SESSION_CHANGED',
    'The session operation was cancelled.'
  )
}
function waitFor<T>(promise: Promise<T>, signal?: AbortSignal): Promise<T> {
  if (!signal) return promise
  if (signal.aborted) return Promise.reject(changed())
  return new Promise((resolve, reject) => {
    const abort = () => {
      signal.removeEventListener('abort', abort)
      reject(changed())
    }
    signal.addEventListener('abort', abort, { once: true })
    promise.then(
      (value) => {
        signal.removeEventListener('abort', abort)
        resolve(value)
      },
      (error: unknown) => {
        signal.removeEventListener('abort', abort)
        reject(error)
      }
    )
  })
}

export type SignOutOutcome =
  | 'current-confirmed'
  | 'all-confirmed'
  | 'unconfirmed'

export function createAuthController(options: {
  api: IdentityApi | null
  queryClient: QueryClient
  store?: ReturnType<typeof createAuthStore>
  installation?: () => Promise<string>
  now?: () => number
}) {
  const { api, queryClient } = options
  const store = options.store ?? useAuthStore
  const now = options.now ?? Date.now
  const installation = options.installation ?? getInstallationId
  let epoch = 0
  let verifiedEpoch = -1
  let disposed = false
  let lifetime = new AbortController()
  let timer: ReturnType<typeof setTimeout> | undefined
  let loginFlight: Promise<void> | undefined
  let refreshFlight: Promise<void> | undefined
  let identityFlight: Promise<boolean> | undefined

  function reset(phase: AuthPhase, notice: AuthNotice | null = null) {
    epoch++
    verifiedEpoch = -1
    clearTimeout(timer)
    lifetime.abort()
    lifetime = new AbortController()
    loginFlight = undefined
    refreshFlight = undefined
    identityFlight = undefined
    void queryClient.cancelQueries()
    queryClient.clear()
    store.setState({ phase, session: null, identity: null, notice })
    return epoch
  }
  function current(expected: number) {
    if (disposed || epoch !== expected || lifetime.signal.aborted)
      throw changed()
  }
  function isVerified() {
    const state = store.getState()
    return (
      !disposed &&
      verifiedEpoch === epoch &&
      state.phase === 'verified' &&
      !!state.session &&
      !!state.identity &&
      state.identity.account_id === state.session.accountId &&
      state.session.expiresAt > now() &&
      state.session.familyExpiresAt > now()
    )
  }
  function credentials(session: SessionSecrets): BoundAccess {
    return {
      accessToken: session.accessToken,
      installationId: session.installationId,
    }
  }
  async function revoke(access: BoundAccess): Promise<boolean> {
    if (!api) return false
    try {
      await api.logout(access, false, new AbortController().signal)
      return true
    } catch {
      return false
    }
  }
  function applyTokens(
    tokens: Tokens,
    id: string,
    started: number,
    familyExpiresAt: number
  ): SessionSecrets {
    const expiresAt = Math.min(
      started + tokens.expires_in * 1000,
      familyExpiresAt
    )
    if (expiresAt <= now())
      throw new ApiError(
        'authentication',
        'CLIENT_SESSION_EXPIRED',
        'The session has expired.'
      )
    return {
      accessToken: tokens.access_token,
      refreshToken: tokens.refresh_token,
      accountId: tokens.account_id,
      installationId: id,
      expiresAt,
      familyExpiresAt,
    }
  }
  function verified(expected: number, identity: Identity) {
    current(expected)
    const session = store.getState().session
    if (
      !session ||
      identity.account_id !== session.accountId ||
      session.expiresAt <= now()
    )
      throw protocolError()
    verifiedEpoch = expected
    store.setState({ phase: 'verified', identity, notice: null })
    clearTimeout(timer)
    // Exactly one scheduled renewal; no early-refresh loop at the family limit.
    timer = setTimeout(() => {
      void refresh().catch(() => undefined)
    }, session.expiresAt - now())
  }

  async function login(input: LoginInput, signal?: AbortSignal): Promise<void> {
    if (disposed || signal?.aborted) throw changed()
    if (loginFlight || store.getState().phase === 'signing-out')
      throw new ApiError(
        'validation',
        'CLIENT_AUTH_BUSY',
        'A sign-in operation is already running.'
      )
    if (!loginFormSchema.safeParse(input).success)
      throw new ApiError(
        'validation',
        'CLIENT_INVALID_AUTH_REQUEST',
        'Invalid authentication request.'
      )
    if (!api) {
      reset('unavailable', {
        message:
          'The sign-in service is not configured. Please contact your administrator.',
      })
      throw new ApiError(
        'configuration',
        'CLIENT_INVALID_CONFIGURATION',
        'Sign-in is unavailable.'
      )
    }
    const prior = store.getState().session
    const expected = reset('authenticating')
    if (prior) void revoke(credentials(prior))
    const controllerForSession = lifetime
    const signalForSession = controllerForSession.signal
    const abort = () => controllerForSession.abort()
    signal?.addEventListener('abort', abort, { once: true })
    const operation = (async () => {
      let issued: BoundAccess | undefined
      let stage: 'login' | 'identity' = 'login'
      try {
        const id = await installation()
        current(expected)
        const started = now()
        const tokens = await api.login(input, id, signalForSession)
        issued = { accessToken: tokens.access_token, installationId: id }
        if (expected !== epoch || disposed) {
          await revoke(issued)
          throw changed()
        }
        current(expected)
        store.setState({
          session: applyTokens(
            tokens,
            id,
            started,
            started + 30 * 24 * 60 * 60 * 1000
          ),
          phase: 'verifying',
        })
        stage = 'identity'
        const identity = await api.current(issued, signalForSession)
        verified(expected, identity)
      } catch (error) {
        if (expected === epoch && !disposed) {
          const notice = authFailure(error, stage)
          const terminal =
            error instanceof ApiError &&
            (error.status === 401 || error.status === 403)
              ? 'signed-out'
              : 'unavailable'
          const ended = reset(terminal, notice)
          if (issued) {
            const confirmed = await revoke(issued)
            if (!confirmed && epoch === ended)
              store.setState({
                notice: {
                  ...notice,
                  message: `${notice.message} Server sign-out could not be confirmed.`,
                },
              })
          }
        }
        throw error
      } finally {
        signal?.removeEventListener('abort', abort)
      }
    })()
    loginFlight = operation
    operation.then(
      () => {
        if (loginFlight === operation) loginFlight = undefined
      },
      () => {
        if (loginFlight === operation) loginFlight = undefined
      }
    )
    return operation
  }

  function refresh(signal?: AbortSignal): Promise<void> {
    if (refreshFlight) return waitFor(refreshFlight, signal)
    if (signal?.aborted) return Promise.reject(changed())
    const session = store.getState().session
    if (!api || !session || verifiedEpoch !== epoch || disposed)
      return Promise.reject(changed())
    if (session.familyExpiresAt <= now()) {
      reset('expired', {
        message: 'Your session has expired. Please sign in again.',
      })
      return Promise.reject(
        new ApiError(
          'authentication',
          'CLIENT_SESSION_EXPIRED',
          'The session has expired.'
        )
      )
    }
    clearTimeout(timer)
    const expected = epoch
    const signalForSession = lifetime.signal
    store.setState({ phase: 'refreshing', notice: null })
    const operation = (async () => {
      let issued: BoundAccess | undefined
      try {
        const started = now()
        const tokens = await api.refresh(
          session.refreshToken,
          session.installationId,
          signalForSession
        )
        issued = {
          accessToken: tokens.access_token,
          installationId: session.installationId,
        }
        if (expected !== epoch || disposed) {
          await revoke(issued)
          throw changed()
        }
        current(expected)
        if (
          tokens.account_id !== session.accountId ||
          tokens.refresh_token === session.refreshToken ||
          tokens.access_token === session.accessToken
        )
          throw protocolError()
        // Replace the pair together before doing any request with the new access.
        store.setState({
          session: applyTokens(
            tokens,
            session.installationId,
            started,
            session.familyExpiresAt
          ),
          identity: null,
        })
        const identity = await api.current(issued, signalForSession)
        verified(expected, identity)
      } catch (error) {
        if (expected === epoch && !disposed) {
          reset(
            error instanceof ApiError &&
              (error.status === 401 || error.status === 403)
              ? 'expired'
              : 'unavailable',
            authFailure(error, 'refresh')
          )
          if (issued) await revoke(issued)
        }
        throw error
      }
    })()
    refreshFlight = operation
    operation.then(
      () => {
        if (refreshFlight === operation) refreshFlight = undefined
      },
      () => {
        if (refreshFlight === operation) refreshFlight = undefined
      }
    )
    // A cancelled waiter does not cancel/consume the shared rotating operation.
    return waitFor(operation, signal)
  }

  async function ensureVerified(signal?: AbortSignal): Promise<boolean> {
    if (signal?.aborted) return false
    try {
      if (loginFlight) await waitFor(loginFlight, signal)
      if (refreshFlight) await waitFor(refreshFlight, signal)
      const state = store.getState()
      if (
        verifiedEpoch === epoch &&
        state.phase === 'verified' &&
        state.session &&
        state.session.expiresAt <= now()
      )
        await refresh(signal)
      return !signal?.aborted && isVerified()
    } catch {
      return false
    }
  }

  function revalidate(): Promise<boolean> {
    if (identityFlight) return identityFlight
    const operation = (async () => {
      if (!(await ensureVerified()) || !api) return false
      const expected = epoch
      const session = store.getState().session!
      try {
        const identity = await api.current(
          credentials(session),
          lifetime.signal
        )
        if (
          expected !== epoch ||
          session.accessToken !== store.getState().session?.accessToken
        )
          return false
        verified(expected, identity)
        return true
      } catch (error) {
        if (expected === epoch && refreshFlight) return ensureVerified()
        if (
          expected === epoch &&
          session.accessToken === store.getState().session?.accessToken
        )
          reset(
            error instanceof ApiError && [401, 403].includes(error.status ?? 0)
              ? 'expired'
              : 'unavailable',
            authFailure(error, 'identity')
          )
        return false
      }
    })()
    identityFlight = operation
    operation.then(
      () => {
        if (identityFlight === operation) identityFlight = undefined
      },
      () => {
        if (identityFlight === operation) identityFlight = undefined
      }
    )
    return operation
  }

  async function logout(
    scope: 'current' | 'all',
    confirmed = false
  ): Promise<SignOutOutcome> {
    if (scope === 'all' && !confirmed)
      throw new ApiError(
        'validation',
        'CLIENT_CONFIRMATION_REQUIRED',
        'Confirm signing out all sessions first.'
      )
    const session = store.getState().session
    const expected = reset('signing-out') // Local access ends before any network wait.
    let outcome: SignOutOutcome = 'unconfirmed'
    try {
      if (api && session) {
        await api.logout(
          credentials(session),
          scope === 'all',
          new AbortController().signal
        )
        outcome = scope === 'all' ? 'all-confirmed' : 'current-confirmed'
      }
    } catch {
      /* Local cleanup is unconditional; never claim uncertain revocation. */
    }
    if (expected === epoch && !disposed)
      store.setState({
        phase: 'signed-out',
        notice: {
          message:
            outcome === 'all-confirmed'
              ? 'All account sessions were revoked. You are signed out.'
              : outcome === 'current-confirmed'
                ? 'This server session was revoked. You are signed out.'
                : 'Local access was cleared. Server session revocation could not be confirmed.',
        },
      })
    return outcome
  }

  function installationChanged(value: string | null) {
    const session = store.getState().session
    if (
      (session && value !== session.installationId) ||
      (!session && store.getState().phase === 'authenticating')
    )
      reset('expired', {
        message:
          'Browser installation information changed. Please sign in again.',
      })
  }
  function dispose() {
    reset('signed-out')
    disposed = true
  }

  return {
    store,
    queryClient,
    configured: api !== null,
    login,
    refresh,
    ensureVerified,
    isVerified,
    revalidate,
    logout,
    installationChanged,
    dispose,
  }
}

export type AuthController = ReturnType<typeof createAuthController>
