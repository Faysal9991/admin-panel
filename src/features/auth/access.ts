import { redirect } from '@tanstack/react-router'
import { hasControlCharacters } from '@/lib/text'

export function safeReturnPath(value: unknown): string | undefined {
  if (
    typeof value !== 'string' ||
    !value.startsWith('/') ||
    value.startsWith('//') ||
    /[\\\s]/.test(value) ||
    hasControlCharacters(value) ||
    value.length > 2048
  )
    return undefined
  return value
}

// Administrative destinations remain unavailable until Step 02C. The only
// post-login destination in Step 02B is the own-identity holding page.
export function holdingDestination(_value?: unknown): '/' {
  return '/'
}

export function denyProtectedRoute(href: string): never {
  throw redirect({
    to: '/sign-in',
    search: { redirect: safeReturnPath(href) },
    replace: true,
  })
}
