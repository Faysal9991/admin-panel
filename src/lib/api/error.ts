export type FieldError = { field: string; code: string; message: string }

export type ErrorKind =
  | 'configuration'
  | 'validation'
  | 'authentication'
  | 'authorization'
  | 'conflict'
  | 'rate-limit'
  | 'unavailable'
  | 'http'
  | 'protocol'
  | 'numeric'
  | 'network'
  | 'timeout'
  | 'cancelled'

export function httpErrorKind(status: number): ErrorKind {
  if ([400, 413, 415, 422].includes(status)) return 'validation'
  if (status === 401) return 'authentication'
  if (status === 403) return 'authorization'
  if (status === 409) return 'conflict'
  if (status === 429) return 'rate-limit'
  if (status >= 500) return 'unavailable'
  return 'http'
}

// No response body, request URL, headers, credentials or raw cause is retained.
export class ApiError extends Error {
  readonly name = 'ApiError'
  constructor(
    readonly kind: ErrorKind,
    readonly code: string,
    message: string,
    readonly status?: number,
    readonly requestId?: string,
    readonly fields: readonly FieldError[] = [],
    readonly retryAfter?: string
  ) {
    super(message)
  }
}

export function protocolError(requestId?: string, status?: number) {
  return new ApiError(
    'protocol',
    'CLIENT_INVALID_RESPONSE',
    'The server returned an invalid response.',
    status,
    requestId
  )
}

// Presentation uses fixed local text, never arbitrary server/provider details.
export function errorMessage(error: unknown): string {
  if (!(error instanceof ApiError))
    return 'Something went wrong. Please try again.'
  switch (error.kind) {
    case 'configuration':
      return 'The service connection is not configured.'
    case 'authentication':
      return 'Your session is unavailable. Please sign in again.'
    case 'authorization':
      return 'You do not have permission to perform this action.'
    case 'validation':
      return 'Please review the submitted information.'
    case 'conflict':
      return 'This resource has changed. Refresh it before trying again.'
    case 'rate-limit':
      return 'Too many requests. Please wait before trying again.'
    case 'unavailable':
      return 'The service is temporarily unavailable.'
    case 'network':
      return 'The service could not be reached.'
    case 'timeout':
      return 'The request timed out.'
    case 'cancelled':
      return 'The request was cancelled.'
    case 'numeric':
      return 'This response requires numeric handling that is not available yet.'
    default:
      return 'The service returned an unexpected response.'
  }
}
