import { createFileRoute } from '@tanstack/react-router'
import { AuthenticatedHolding } from '@/features/auth/holding'

export const Route = createFileRoute('/_authenticated/')({
  component: AuthenticatedHolding,
})
