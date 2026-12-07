import { afterEach, describe, expect, it, vi } from 'vitest'
import { getInstallationId, INSTALLATION_KEY } from './installation'

afterEach(() => {
  localStorage.removeItem(INSTALLATION_KEY)
  vi.restoreAllMocks()
})
describe('non-secret browser installation binding', () => {
  it('generates cryptographic 128-bit lowercase IDs once and reuses them', async () => {
    localStorage.removeItem(INSTALLATION_KEY)
    const entropy = vi.spyOn(crypto, 'getRandomValues')
    const values = await Promise.all([
      getInstallationId(),
      getInstallationId(),
      getInstallationId(),
    ])
    expect(values[0]).toMatch(/^[0-9a-f]{32}$/)
    expect(new Set(values).size).toBe(1)
    expect(entropy).toHaveBeenCalledOnce()
    expect(localStorage.getItem(INSTALLATION_KEY)).toBe(values[0])
  })
  it('does not silently replace a corrupt persisted identifier', async () => {
    localStorage.setItem(INSTALLATION_KEY, 'invalid')
    await expect(getInstallationId()).rejects.toMatchObject({
      code: 'CLIENT_INSTALLATION_UNAVAILABLE',
    })
    expect(localStorage.getItem(INSTALLATION_KEY)).toBe('invalid')
  })
  it('fails closed when stable storage is unavailable', async () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new DOMException('Unavailable')
    })
    await expect(getInstallationId()).rejects.toMatchObject({
      kind: 'configuration',
    })
  })
})
