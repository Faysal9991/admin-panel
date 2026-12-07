import { useRouter } from '@tanstack/react-router'

export function useAuthController() {
  return useRouter().options.context.auth
}
