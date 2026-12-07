import { beforeEach, describe, expect, it, vi } from 'vitest'
import { ApiError } from './api/error'
import { handleServerError } from './handle-server-error'

const toastError = vi.hoisted(() => vi.fn())
vi.mock('sonner', () => ({ toast: { error: toastError } }))
beforeEach(() => toastError.mockClear())

describe('safe error presentation', () => {
  it('does not echo arbitrary exception or server messages', () => {
    handleServerError(new Error('private credential'))
    expect(toastError).toHaveBeenLastCalledWith(
      'Something went wrong. Please try again.'
    )
    handleServerError(
      new ApiError(
        'unavailable',
        'SERVICE_UNAVAILABLE',
        'private detail',
        503,
        'safe-id'
      )
    )
    expect(toastError).toHaveBeenLastCalledWith(
      'The service is temporarily unavailable. Reference: safe-id.'
    )
  })
  it('keeps cancelled requests quiet', () => {
    handleServerError(
      new ApiError('cancelled', 'CLIENT_CANCELLED', 'Cancelled')
    )
    expect(toastError).not.toHaveBeenCalled()
  })
  it('does not log sensitive error objects in development or production', () => {
    const log = vi.spyOn(console, 'log').mockImplementation(() => {})
    const error = vi.spyOn(console, 'error').mockImplementation(() => {})
    handleServerError(new Error('sensitive request'))
    expect(log).not.toHaveBeenCalled()
    expect(error).not.toHaveBeenCalled()
    log.mockRestore()
    error.mockRestore()
  })
})
