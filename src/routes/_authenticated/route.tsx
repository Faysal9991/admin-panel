import { createFileRoute } from '@tanstack/react-router'
import { AuthenticatedLayout } from '@/components/layout/authenticated-layout'
import { denyProtectedRoute } from '@/features/auth/access'

export const Route = createFileRoute('/_authenticated')({
  beforeLoad: ({ location }) => denyProtectedRoute(location.href),
  component: AuthenticatedLayout,
})
