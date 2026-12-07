import { beforeEach, describe, expect, it, vi } from 'vitest'
import { render } from 'vitest-browser-react'
import { ThemeProvider, useTheme } from './theme-provider'

function Probe() {
  const { resolvedTheme } = useTheme()
  return <p>{resolvedTheme}</p>
}
beforeEach(() => vi.restoreAllMocks())
describe('system theme synchronization', () => {
  it('updates resolved context and root appearance on an OS theme change', async () => {
    let listener: (() => void) | undefined
    const media = {
      matches: false,
      addEventListener: (_type: string, callback: () => void) => {
        listener = callback
      },
      removeEventListener: vi.fn(),
    }
    vi.spyOn(window, 'matchMedia').mockReturnValue(
      media as unknown as MediaQueryList
    )
    const screen = await render(
      <ThemeProvider defaultTheme='system' storageKey='biho-theme-test'>
        <Probe />
      </ThemeProvider>
    )
    await expect
      .element(screen.getByText('light', { exact: true }))
      .toBeInTheDocument()
    media.matches = true
    listener?.()
    await expect
      .element(screen.getByText('dark', { exact: true }))
      .toBeInTheDocument()
    expect(document.documentElement.classList.contains('dark')).toBe(true)
  })
})
