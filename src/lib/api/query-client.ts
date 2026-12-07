import { QueryClient } from '@tanstack/react-query'
import { handleServerError } from '@/lib/handle-server-error'

export function createAppQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
        refetchOnWindowFocus: false,
        staleTime: 10_000,
      },
      mutations: { retry: false, onError: handleServerError },
    },
  })
}
