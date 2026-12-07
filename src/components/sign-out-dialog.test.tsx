import { QueryClientProvider } from '@tanstack/react-query'
import { beforeEach, expect, it, vi } from 'vitest'
import { render } from 'vitest-browser-react'
import { userEvent } from 'vitest/browser'
import { useAuthStore } from '@/stores/auth-store'
import { createAppQueryClient } from '@/lib/api/query-client'
import { SignOutDialog } from './sign-out-dialog'

const navigate = vi.fn()
vi.mock('@tanstack/react-router', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@tanstack/react-router')>()),
  useNavigate: () => navigate,
}))
beforeEach(() => vi.clearAllMocks())

it('clears local session and sensitive cached data without claiming server revocation', async () => {
  const client = createAppQueryClient()
  client.setQueryData(['sensitive'], { private: true })
  useAuthStore.setState({
    session: {
      accessToken: 'synthetic',
      refreshToken: 'synthetic',
      installationId: 'a'.repeat(32),
      expiresAt: 1,
    },
  })
  const screen = await render(
    <QueryClientProvider client={client}>
      <SignOutDialog open onOpenChange={vi.fn()} />
    </QueryClientProvider>
  )
  await expect
    .element(
      screen.getByText(
        'Clear session information from this browser. This does not revoke a server session.'
      )
    )
    .toBeInTheDocument()
  await userEvent.click(
    screen.getByRole('button', { name: 'Clear session', exact: true })
  )
  await vi.waitFor(() =>
    expect(navigate).toHaveBeenCalledWith({
      to: '/sign-in',
      search: { redirect: undefined },
      replace: true,
    })
  )
  expect(useAuthStore.getState().session).toBeNull()
  expect(client.getQueryData(['sensitive'])).toBeUndefined()
})
