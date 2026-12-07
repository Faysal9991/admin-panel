import { describe, expect, it, vi } from 'vitest'
import { apiBaseFromEnvironment, apiUrl, normalizeApiBase } from './config'

describe('public API configuration', () => {
  it.each([
    ['/api/v1', '/api/v1'],
    ['/api/v1/', '/api/v1'],
    ['https://api.example.test', 'https://api.example.test/api/v1'],
    ['https://api.example.test/api/v1/', 'https://api.example.test/api/v1'],
  ])('normalizes %s', (input, expected) =>
    expect(normalizeApiBase(input)).toBe(expected)
  )

  it.each([
    '',
    ' https://api.example.test',
    '//evil.test',
    '/other',
    'javascript:alert(1)',
    'https://user:secret@api.example.test',
    'https://api.example.test/?key=secret',
    'https://api.example.test/#fragment',
    'https://api.example.test/a/../api/v1',
    'https://api.example.test/%61pi/v1',
    'http://api.example.test',
    'http://localhost:8080',
  ])('rejects an invalid or insecure base: %s', (base) =>
    expect(() => normalizeApiBase(base)).toThrow()
  )

  it('allows HTTP only on explicit local development hosts', () => {
    expect(normalizeApiBase('http://127.0.0.1:8080', true)).toBe(
      'http://127.0.0.1:8080/api/v1'
    )
    expect(() => normalizeApiBase('http://remote.test', true)).toThrow()
  })

  it('has no guessed backend when environment configuration is absent', () => {
    vi.stubEnv('VITE_API_BASE_URL', '')
    expect(apiBaseFromEnvironment()).toBeNull()
  })

  it('validates public environment configuration', () => {
    vi.stubEnv('VITE_API_BASE_URL', 'https://api.example.test')
    expect(apiBaseFromEnvironment()).toBe('https://api.example.test/api/v1')
    vi.stubEnv('VITE_API_BASE_URL', 'https://user:secret@api.example.test')
    expect(() => apiBaseFromEnvironment()).toThrow()
  })
})

describe('API resource composition', () => {
  it('adds the API prefix exactly once and encodes query values', () => {
    for (const resource of ['/profiles/me', '/api/v1/profiles/me']) {
      expect(
        apiUrl('/api/v1', resource, { cursor: 'a+b/c', limit: '20' })
      ).toBe('/api/v1/profiles/me?cursor=a%2Bb%2Fc&limit=20')
    }
  })

  it.each([
    '//evil.test/x',
    'https://evil.test/x',
    '/x?token=secret',
    '/x#fragment',
    '/x/../auth',
    '/x/./auth',
    '/%2e%2e/auth',
    '/x\\auth',
    '/api/v1/api/v1/users',
    '/x//users',
  ])('rejects URL escapes/ambiguous resource %s', (path) =>
    expect(() => apiUrl('/api/v1', path)).toThrow()
  )

  it('does not accept credentials in query parameters', () => {
    expect(() =>
      apiUrl('/api/v1', '/resource', { access_token: 'secret' })
    ).toThrow()
  })
})
