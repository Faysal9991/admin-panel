import { hasControlCharacters } from '@/lib/text'
import { ApiError } from './error'

function invalidConfiguration(): never {
  throw new ApiError(
    'configuration',
    'CLIENT_INVALID_CONFIGURATION',
    'A valid public API base URL is required.'
  )
}

export function normalizeApiBase(value: unknown, development = false): string {
  if (
    typeof value !== 'string' ||
    !value ||
    value !== value.trim() ||
    /[\\\s?#%]/.test(value) ||
    hasControlCharacters(value) ||
    /(?:^|\/)\.\.?(?:\/|$)/.test(value)
  )
    return invalidConfiguration()
  if (/^\/api\/v1\/?$/.test(value)) return '/api/v1'
  let url: URL
  try {
    url = new URL(value)
  } catch {
    return invalidConfiguration()
  }
  const local = ['localhost', '127.0.0.1', '[::1]'].includes(url.hostname)
  if (
    (url.protocol !== 'https:' &&
      !(development && local && url.protocol === 'http:')) ||
    url.username ||
    url.password ||
    !['/', '/api/v1', '/api/v1/'].includes(url.pathname)
  )
    return invalidConfiguration()
  return `${url.origin}/api/v1`
}

export function apiBaseFromEnvironment(): string | null {
  const value: unknown = import.meta.env.VITE_API_BASE_URL
  return value === undefined || value === ''
    ? null
    : normalizeApiBase(value, import.meta.env.DEV)
}

export function apiUrl(
  base: string,
  path: string,
  query?: Record<string, string>
): string {
  // Relative resources only. Reject normalization ambiguities and URL escapes.
  if (
    !path.startsWith('/') ||
    path.startsWith('//') ||
    /[\\\s?#%]/.test(path) ||
    hasControlCharacters(path) ||
    path.split('/').some((part) => part === '.' || part === '..') ||
    path.includes('//')
  )
    return invalidConfiguration()
  const resource =
    path === '/api/v1' ? '' : path.startsWith('/api/v1/') ? path.slice(7) : path
  if (resource === '/api/v1' || resource.startsWith('/api/v1/'))
    return invalidConfiguration()
  const params = new URLSearchParams()
  for (const [key, value] of Object.entries(query ?? {})) {
    if (/token|authorization|password|secret/i.test(key))
      return invalidConfiguration()
    params.set(key, value)
  }
  const suffix = params.size ? `?${params}` : ''
  return `${base}${resource}${suffix}`
}
