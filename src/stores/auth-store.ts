import { create } from 'zustand'

// Populated exclusively by real Identity integration in Step 02B.
// No persistence, cookie initialization, JWT claims or editable role authority.
export type SessionSecrets = {
  accessToken: string
  refreshToken: string
  installationId: string
  expiresAt: number
}

type AuthState = {
  session: SessionSecrets | null
  clearSession: () => void
}

export const useAuthStore = create<AuthState>()((set) => ({
  session: null,
  clearSession: () => set({ session: null }),
}))
