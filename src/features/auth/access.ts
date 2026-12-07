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

// Unconditional until real authentication (02B) and authority (02C) exist.
// Mutating Zustand/browser storage never unlocks the protected layout.
export function denyProtectedRoute(href: string): never {
  throw redirect({
    to: '/sign-in',
    search: { redirect: safeReturnPath(href) },
    replace: true,
  })
}
