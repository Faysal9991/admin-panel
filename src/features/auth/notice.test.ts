import { describe, expect, it } from 'vitest'
import { ApiError } from '@/lib/api/error'
import { authFailure } from './notice'

describe('authentication-safe presentation', () => {
  it('does not echo credentials or private provider text', () => {
    const detail = 'private request body'
    const notice = authFailure(
      new ApiError('authentication', 'UNAUTHENTICATED', detail, 401, 'safe-id'),
      'login'
    )
    expect(notice.message).toBe(
      'The username or phone number and password could not be verified.'
    )
    expect(JSON.stringify(notice)).not.toContain(detail)
    expect(notice.requestId).toBe('safe-id')
  })
  it('does not turn generic backend failures into invented account-status diagnoses', () => {
    const error = new ApiError(
      'authentication',
      'UNAUTHENTICATED',
      'Authentication required',
      401
    )
    expect(authFailure(error, 'refresh').message).toContain('no longer valid')
    expect(authFailure(error, 'refresh').message).not.toContain('restricted')
  })
  it('bounds correlation display and preserves a distinct rate-limit message', () => {
    const notice = authFailure(
      new ApiError(
        'rate-limit',
        'RATE_LIMITED',
        'Too many requests',
        429,
        'invalid reference'
      ),
      'login'
    )
    expect(notice.requestId).toBeUndefined()
    expect(notice.message).toContain('wait before trying again')
  })
})
