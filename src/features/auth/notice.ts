import { requestIdSchema } from '@/lib/api/envelope'
import { ApiError } from '@/lib/api/error'

export type AuthNotice = { message: string; requestId?: string }
export function authFailure(
  error: unknown,
  stage: 'login' | 'identity' | 'refresh'
): AuthNotice {
  const api = error instanceof ApiError ? error : null
  let message = 'The sign-in service is unavailable. Please try again later.'
  if (api?.kind === 'configuration')
    message =
      'Sign-in cannot start in this browser. Please contact your administrator.'
  else if (api?.kind === 'cancelled')
    message = 'Sign-in was cancelled. Please try again.'
  else if (api?.status === 403)
    message =
      'Sign-in is not permitted for this account or browser installation.'
  else if (stage === 'login' && api?.status === 401)
    message = 'The username or phone number and password could not be verified.'
  else if (stage === 'refresh' && api?.status === 401)
    message = 'Your session is no longer valid. Please sign in again.'
  else if (stage === 'refresh')
    message = 'Session renewal could not be confirmed. Please sign in again.'
  else if (api?.status === 429)
    message = 'Too many sign-in attempts. Please wait before trying again.'
  else if (stage === 'identity')
    message =
      'Your identity could not be verified. Access remains closed. Please sign in again.'
  return {
    message,
    requestId: requestIdSchema.safeParse(api?.requestId).success
      ? api!.requestId
      : undefined,
  }
}
