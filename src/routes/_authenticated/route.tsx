import { createFileRoute, Outlet } from '@tanstack/react-router'
import { denyProtectedRoute } from '@/features/auth/access'

export const Route = createFileRoute('/_authenticated')({
  beforeLoad: async ({ context, location, abortController }) => {
    if (!(await context.auth.ensureVerified(abortController.signal)))
      denyProtectedRoute(location.href)
  },
  component: Outlet,
})
