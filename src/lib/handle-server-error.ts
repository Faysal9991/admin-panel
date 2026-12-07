import { toast } from 'sonner'
import { ApiError, errorMessage } from '@/lib/api/error'

export function handleServerError(error: unknown) {
  if (error instanceof ApiError && error.kind === 'cancelled') return
  const reference =
    error instanceof ApiError && error.requestId
      ? ` Reference: ${error.requestId}.`
      : ''
  toast.error(`${errorMessage(error)}${reference}`)
}
