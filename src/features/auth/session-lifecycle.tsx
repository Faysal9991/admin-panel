import { useEffect } from 'react'
import { INSTALLATION_KEY } from './installation'
import { useAuthController } from './use-auth'

export function SessionLifecycle() {
  const auth = useAuthController()
  useEffect(() => {
    const visibility = () => {
      if (
        document.visibilityState === 'visible' &&
        ['verified', 'refreshing'].includes(auth.store.getState().phase)
      )
        void auth.revalidate()
    }
    const storage = (event: StorageEvent) => {
      if (
        event.storageArea === localStorage &&
        (event.key === INSTALLATION_KEY || event.key === null)
      )
        auth.installationChanged(event.newValue)
    }
    document.addEventListener('visibilitychange', visibility)
    window.addEventListener('storage', storage)
    return () => {
      document.removeEventListener('visibilitychange', visibility)
      window.removeEventListener('storage', storage)
    }
  }, [auth])
  return null
}
