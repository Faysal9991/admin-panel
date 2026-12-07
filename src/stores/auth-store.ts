import { create } from 'zustand'
import type { Identity } from '@/features/auth/contracts'
import type { AuthNotice } from '@/features/auth/notice'

export type SessionSecrets = {
  accessToken: string
  refreshToken: string
  installationId: string
  accountId: string
  expiresAt: number
  familyExpiresAt: number
}
export type AuthPhase =
  | 'signed-out'
  | 'authenticating'
  | 'verifying'
  | 'verified'
  | 'refreshing'
  | 'signing-out'
  | 'expired'
  | 'unavailable'
export type AuthState = {
  phase: AuthPhase
  session: SessionSecrets | null
  identity: Identity | null
  notice: AuthNotice | null
  clearSession: () => void
}

// One production store. Factory exists for isolated tests; no persistence or
// public token/login setters. Components select public lifecycle/identity only.
export function createAuthStore() {
  return create<AuthState>()((set) => ({
    phase: 'signed-out',
    session: null,
    identity: null,
    notice: null,
    clearSession: () =>
      set({ phase: 'signed-out', session: null, identity: null, notice: null }),
  }))
}
export const useAuthStore = createAuthStore()
