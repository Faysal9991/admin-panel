import { QueryClientProvider } from '@tanstack/react-query'
import { createMemoryHistory, RouterProvider } from '@tanstack/react-router'
import { createAppRouter } from '@/router'
import {
  deferred,
  testAuth,
  testIdentity,
  testLogin,
  testTokens,
} from '@/test-utils/auth'
import { afterEach, describe, expect, it } from 'vitest'
import { render } from 'vitest-browser-react'
import { userEvent } from 'vitest/browser'
import { ApiError } from '@/lib/api/error'
import { ThemeProvider } from '@/context/theme-provider'
import type { Identity, Tokens } from '../contracts'

const active: ReturnType<typeof testAuth>[] = []
afterEach(() => active.splice(0).forEach(({ auth }) => auth.dispose()))
async function loginPage() {
  const fixture = testAuth()
  active.push(fixture)
  const router = createAppRouter(
    createMemoryHistory({
      initialEntries: ['/sign-in?redirect=https://evil.example.test'],
    }),
    fixture.auth
  )
  await router.load()
  const screen = await render(
    <QueryClientProvider client={fixture.queryClient}>
      <ThemeProvider>
        <RouterProvider router={router} />
      </ThemeProvider>
    </QueryClientProvider>
  )
  return { ...fixture, router, screen }
}
async function fill(
  screen: Awaited<ReturnType<typeof loginPage>>['screen'],
  identifier = 'fixture_user'
) {
  await userEvent.fill(
    screen.getByLabelText('Username or phone number', { exact: true }),
    identifier
  )
  await userEvent.fill(
    screen.getByLabelText('Password', { exact: true }),
    testLogin().password
  )
}

describe('real login interface', () => {
  it('validates required fields and rejects email without a request', async () => {
    const { screen, api } = await loginPage()
    await userEvent.click(
      screen.getByRole('button', { name: 'Sign in', exact: true })
    )
    await expect
      .element(
        screen.getByText('Enter your password (at most 128 UTF-8 bytes).')
      )
      .toBeInTheDocument()
    await fill(screen, 'person@example.test')
    await userEvent.click(
      screen.getByRole('button', { name: 'Sign in', exact: true })
    )
    expect(api.login).not.toHaveBeenCalled()
    await expect
      .element(
        screen.getByText(
          'Enter a valid username or canonical phone number, such as +8801….'
        )
      )
      .toBeInTheDocument()
  })
  it.each(['fixture_user', '+8801234567890'])(
    'supports keyboard submission for %s and opens only the holding page',
    async (identifier) => {
      const { screen, api, router } = await loginPage()
      await fill(screen, identifier)
      await userEvent.keyboard('{Enter}')
      await expect
        .element(screen.getByText('Identity verified', { exact: true }))
        .toBeInTheDocument()
      expect(api.login).toHaveBeenCalledOnce()
      expect(api.login.mock.calls[0][0].identifier).toBe(identifier)
      expect(router.state.location.pathname).toBe('/')
      expect(document.querySelector('[data-sidebar="sidebar"]')).toBeNull()
      await expect
        .element(
          screen.getByText(
            'You are signed in. Administrative features are not available for this session. Signing in does not grant administrative access.'
          )
        )
        .toBeInTheDocument()
      expect(router.routesByPath).not.toHaveProperty('/admin/users')
      expect(router.routesByPath).not.toHaveProperty('/users')
    }
  )
  it('supports password visibility without changing or submitting its value', async () => {
    const { screen, api } = await loginPage()
    await fill(screen)
    await userEvent.click(
      screen.getByRole('button', { name: 'Show password', exact: true })
    )
    await expect
      .element(screen.getByLabelText('Password', { exact: true }))
      .toHaveAttribute('type', 'text')
    await userEvent.click(
      screen.getByRole('button', { name: 'Hide password', exact: true })
    )
    await expect
      .element(screen.getByLabelText('Password', { exact: true }))
      .toHaveAttribute('type', 'password')
    expect(api.login).not.toHaveBeenCalled()
  })
  it('does not open an administrative route for an ordinary verified account', async () => {
    const { screen, router, api } = await loginPage()
    await fill(screen)
    await userEvent.click(
      screen.getByRole('button', { name: 'Sign in', exact: true })
    )
    await expect
      .element(screen.getByText('Identity verified', { exact: true }))
      .toBeInTheDocument()
    router.history.push('/admin/users')
    await router.load()
    await expect
      .element(screen.getByText('Oops! Page Not Found!', { exact: true }))
      .toBeInTheDocument()
    expect(document.querySelector('[data-sidebar="sidebar"]')).toBeNull()
    expect(api.login).toHaveBeenCalledOnce()
    expect(api.current).toHaveBeenCalledOnce()
  })
  it('disables duplicate submissions and distinguishes identity verification from login', async () => {
    const { screen, api } = await loginPage()
    const tokens = deferred<Tokens>()
    const identity = deferred<Identity>()
    api.login.mockReturnValue(tokens.promise)
    api.current.mockReturnValue(identity.promise)
    await fill(screen)
    await userEvent.click(
      screen.getByRole('button', { name: 'Sign in', exact: true })
    )
    await expect
      .element(screen.getByRole('button', { name: 'Signing in…', exact: true }))
      .toBeDisabled()
    expect(api.login).toHaveBeenCalledOnce()
    tokens.resolve(testTokens)
    await expect
      .element(
        screen.getByRole('button', { name: 'Verifying identity…', exact: true })
      )
      .toBeDisabled()
    expect(document.querySelector('[data-sidebar="sidebar"]')).toBeNull()
    identity.resolve(testIdentity)
    await expect
      .element(screen.getByText('Identity verified', { exact: true }))
      .toBeInTheDocument()
  })
  it('shows safe errors, clears the password and never exposes backend exception text', async () => {
    const { screen, api } = await loginPage()
    api.login.mockRejectedValue(
      new ApiError(
        'authentication',
        'UNAUTHENTICATED',
        'private provider exception',
        401,
        'safe-reference'
      )
    )
    await fill(screen)
    await userEvent.click(
      screen.getByRole('button', { name: 'Sign in', exact: true })
    )
    await expect
      .element(screen.getByRole('alert'))
      .toHaveTextContent(
        'The username or phone number and password could not be verified.'
      )
    await expect
      .element(screen.getByText('Reference: safe-reference'))
      .toBeInTheDocument()
    await expect
      .element(screen.getByLabelText('Password', { exact: true }))
      .toHaveValue('')
    expect(document.body.textContent).not.toContain(
      'private provider exception'
    )
    expect(api.login).toHaveBeenCalledOnce()
  })
})
