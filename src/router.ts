import { createRouter, type RouterHistory } from '@tanstack/react-router'
import { createApiClient } from '@/lib/api/client'
import { apiBaseFromEnvironment } from '@/lib/api/config'
import { createAppQueryClient } from '@/lib/api/query-client'
import { createIdentityApi } from '@/features/auth/api'
import {
  createAuthController,
  type AuthController,
} from '@/features/auth/session-controller'
import { routeTree } from './routeTree.gen'

export function createAppRouter(
  history?: RouterHistory,
  providedAuth?: AuthController
) {
  const queryClient = providedAuth?.queryClient ?? createAppQueryClient()
  let api = null
  try {
    const baseUrl = apiBaseFromEnvironment()
    if (baseUrl && globalThis.isSecureContext)
      api = createIdentityApi(
        createApiClient({ baseUrl, development: import.meta.env.DEV })
      )
  } catch {
    /* Missing/invalid configuration fails closed without a guessed URL. */
  }
  const auth = providedAuth ?? createAuthController({ api, queryClient })
  return createRouter({
    routeTree,
    history,
    context: { queryClient, auth },
    defaultPreload: 'intent',
    defaultPreloadStaleTime: 0,
  })
}

declare module '@tanstack/react-router' {
  interface Register {
    router: ReturnType<typeof createAppRouter>
  }
}
