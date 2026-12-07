import { QueryClientProvider } from '@tanstack/react-query'
import { createMemoryHistory, RouterProvider } from '@tanstack/react-router'
import { productionNavigation } from '@/config/navigation'
import { createAppRouter } from '@/router'
import { testIdentity, testTokens } from '@/test-utils/auth'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { render } from 'vitest-browser-react'
import { useAuthStore } from '@/stores/auth-store'
import { ThemeProvider } from '@/context/theme-provider'
import { safeReturnPath } from './access'

beforeEach(() => useAuthStore.getState().clearSession())

describe('production route boundary', () => {
  it.each(['/', '/?preview=true'])(
    'denies %s even if browser state is tampered with',
    async (path) => {
      useAuthStore.setState({
        phase: 'verified',
        identity: testIdentity,
        session: {
          accessToken: testTokens.access_token,
          refreshToken: testTokens.refresh_token,
          installationId: 'a'.repeat(32),
          expiresAt: Date.now() + 10000,
          accountId: 'a'.repeat(32),
          familyExpiresAt: Date.now() + 20000,
        },
      })
      const router = createAppRouter(
        createMemoryHistory({ initialEntries: [path] })
      )
      await router.load()
      const screen = await render(
        <QueryClientProvider client={router.options.context.queryClient}>
          <ThemeProvider>
            <RouterProvider router={router} />
          </ThemeProvider>
        </QueryClientProvider>
      )
      await expect
        .element(screen.getByRole('heading', { name: 'Welcome back' }))
        .toBeInTheDocument()
      expect(router.state.location.pathname).toBe('/sign-in')
      expect(document.querySelector('[data-sidebar="sidebar"]')).toBeNull()
      expect(document.querySelector('input[type="password"]')).not.toBeNull()
      router.options.context.queryClient.clear()
    }
  )

  it.each([
    '/tasks',
    '/apps',
    '/chats',
    '/users',
    '/sign-up',
    '/otp',
    '/forgot-password',
    '/sign-in-2',
    '/settings',
  ])('does not expose retired route %s', async (path) => {
    const router = createAppRouter(
      createMemoryHistory({ initialEntries: [path] })
    )
    await router.load()
    expect(
      router.state.matches[router.state.matches.length - 1]?.routeId
    ).not.toBe('/_authenticated/')
    expect(router.routesByPath).not.toHaveProperty(path)
    router.options.context.queryClient.clear()
  })

  it('has no functional domain navigation or authority inferred from role names', () => {
    expect(productionNavigation).toEqual([])
  })

  it.each([
    'https://evil.test',
    '//evil.test',
    '/\\evil.test',
    '/a\nb',
    'javascript:alert(1)',
  ])('rejects unsafe redirect %s', (value) =>
    expect(safeReturnPath(value)).toBeUndefined()
  )

  it('retains an ordinary internal return path without executing a request', () => {
    expect(safeReturnPath('/rooms?cursor=abc')).toBe('/rooms?cursor=abc')
  })

  it('renders public access information without authentication or business requests', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch')
    const router = createAppRouter(
      createMemoryHistory({ initialEntries: ['/sign-in'] })
    )
    await router.load()
    const screen = await render(
      <QueryClientProvider client={router.options.context.queryClient}>
        <ThemeProvider>
          <RouterProvider router={router} />
        </ThemeProvider>
      </QueryClientProvider>
    )
    await expect
      .element(screen.getByRole('heading', { level: 2 }))
      .toHaveTextContent('Welcome back')
    await expect
      .element(screen.getByRole('button', { name: 'Sign in', exact: true }))
      .toBeInTheDocument()
    expect(document.querySelector('form')).not.toBeNull()
    const businessCalls = fetchSpy.mock.calls.filter(([url]) =>
      String(url).includes('/api/v1')
    )
    expect(businessCalls).toEqual([])
    fetchSpy.mockRestore()
    router.options.context.queryClient.clear()
  })
})
