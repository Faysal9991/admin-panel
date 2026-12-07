import { ApiError } from '@/lib/api/error'
import { installationSchema } from './contracts'

export const INSTALLATION_KEY = 'biho.installation-id'

export async function getInstallationId(): Promise<string> {
  const load = () => {
    try {
      const existing = localStorage.getItem(INSTALLATION_KEY)
      if (existing !== null) {
        if (!installationSchema.safeParse(existing).success) throw new Error()
        return existing
      }
      const value = Array.from(
        crypto.getRandomValues(new Uint8Array(16)),
        (byte) => byte.toString(16).padStart(2, '0')
      ).join('')
      localStorage.setItem(INSTALLATION_KEY, value)
      // Persistence failure must not create a transient replacement identity.
      if (localStorage.getItem(INSTALLATION_KEY) !== value) throw new Error()
      return value
    } catch {
      throw new ApiError(
        'configuration',
        'CLIENT_INSTALLATION_UNAVAILABLE',
        'Browser installation storage is unavailable or invalid.'
      )
    }
  }
  // Serialize first-time setup across tabs on supported secure browser origins.
  if (navigator.locks) return navigator.locks.request(INSTALLATION_KEY, load)
  return load()
}
