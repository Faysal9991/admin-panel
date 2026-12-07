import { QueryClientProvider } from '@tanstack/react-query'
import { createMemoryHistory, RouterProvider } from '@tanstack/react-router'
import { createAppRouter } from '@/router'
import { testAuth, testLogin } from '@/test-utils/auth'
import { afterEach, describe, expect, it } from 'vitest'
import { render } from 'vitest-browser-react'
import { userEvent } from 'vitest/browser'
import { ApiError } from '@/lib/api/error'
import { ThemeProvider } from '@/context/theme-provider'

const fixtures: ReturnType<typeof testAuth>[] = []
afterEach(() => fixtures.splice(0).forEach(({ auth }) => auth.dispose()))
async function holding() {
  const fixture = testAuth()
  fixtures.push(fixture)
  await fixture.auth.login(testLogin())
  const router = createAppRouter(
    createMemoryHistory({ initialEntries: ['/'] }),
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

describe('server logout controls', () => {
  it('requires explicit confirmation and permits cancellation before logout-all', async () => {
    const { screen, api, auth } = await holding()
    await userEvent.click(
      screen.getByRole('button', { name: 'Sign out all sessions', exact: true })
    )
    await expect.element(screen.getByRole('alertdialog')).toBeVisible()
    expect(api.logout).not.toHaveBeenCalled()
    await userEvent.click(
      screen.getByRole('button', { name: 'Cancel', exact: true })
    )
    expect(api.logout).not.toHaveBeenCalled()
    expect(auth.isVerified()).toBe(true)
  })
  it('performs confirmed logout-all and clears local session/query state', async () => {
    const { screen, api, queryClient, store } = await holding()
    queryClient.setQueryData(['sensitive'], { private: true })
    await userEvent.click(
      screen.getByRole('button', { name: 'Sign out all sessions', exact: true })
    )
    await userEvent.click(
      screen
        .getByRole('alertdialog')
        .getByRole('button', { name: 'Sign out all sessions', exact: true })
    )
    await expect
      .element(
        screen.getByText(
          'All account sessions were revoked. You are signed out.'
        )
      )
      .toBeInTheDocument()
    expect(api.logout).toHaveBeenCalledOnce()
    expect(api.logout.mock.calls[0][1]).toBe(true)
    expect(store.getState().session).toBeNull()
    expect(queryClient.getQueryCache().getAll()).toHaveLength(0)
  })
  it('distinguishes local-only sign-out when server revocation fails', async () => {
    const { screen, api, store } = await holding()
    api.logout.mockRejectedValue(
      new ApiError('network', 'CLIENT_NETWORK_ERROR', 'Unavailable')
    )
    await userEvent.click(
      screen.getByRole('button', { name: 'Sign out', exact: true })
    )
    await expect
      .element(
        screen.getByText(
          'Local access was cleared. Server session revocation could not be confirmed.'
        )
      )
      .toBeInTheDocument()
    expect(store.getState().session).toBeNull()
    expect(api.logout).toHaveBeenCalledOnce()
    expect(api.logout.mock.calls[0][1]).toBe(false)
  })
})
