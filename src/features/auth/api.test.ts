import { z } from 'zod'
import {
  rotatedTokens,
  testIdentity,
  testInstallation,
  testLogin,
  testTokens,
} from '@/test-utils/auth'
import { describe, expect, it, vi } from 'vitest'
import { createApiClient } from '@/lib/api/client'
import { createIdentityApi } from './api'
import { loginFormSchema, normalizeIdentifier } from './contracts'

function reply(code: string, data: unknown, status = 200) {
  return new Response(
    JSON.stringify({ success: true, code, data, request_id: 'fixture' }),
    {
      status,
      headers: {
        'Content-Type': 'application/json',
        'X-Request-ID': 'fixture',
      },
    }
  )
}
function fixture() {
  const send = vi.fn<typeof fetch>()
  return {
    send,
    api: createIdentityApi(
      createApiClient({ baseUrl: 'https://identity.example.test', fetch: send })
    ),
  }
}

describe('Identity contract adapter', () => {
  it.each([' Fixture_User ', '+8801234567890'])(
    'uses the actual password login DTO for %s',
    async (identifier) => {
      const { api, send } = fixture()
      send.mockResolvedValue(reply('AUTHENTICATED', testTokens))
      const input = { ...testLogin(), identifier }
      expect(
        await api.login(input, testInstallation, new AbortController().signal)
      ).toEqual(testTokens)
      expect(send).toHaveBeenCalledOnce()
      expect(send.mock.calls[0][0]).toBe(
        'https://identity.example.test/api/v1/auth/password/login'
      )
      const request = send.mock.calls[0][1]!
      expect(JSON.parse(request.body as string)).toEqual({
        installation_id: testInstallation,
        identifier: normalizeIdentifier(identifier),
        password: input.password,
      })
      expect(request.method).toBe('POST')
    }
  )
  it.each([
    'person@example.test',
    'ab',
    'éclair',
    'Key',
    '+1234567',
    '+0123456789',
    ' +8801234567890',
    '+8801234567890\n',
  ])('rejects unsupported identifier %s', (identifier) =>
    expect(normalizeIdentifier(identifier)).toBeNull()
  )
  it('applies login byte limits without imposing password-creation policy or trimming', () => {
    expect(
      loginFormSchema.safeParse({ identifier: 'valid_name', password: ' ' })
        .success
    ).toBe(true)
    expect(
      loginFormSchema.safeParse({
        identifier: 'valid_name',
        password: 'ব'.repeat(42),
      }).success
    ).toBe(true)
    expect(
      loginFormSchema.safeParse({
        identifier: 'valid_name',
        password: 'ব'.repeat(43),
      }).success
    ).toBe(false)
    expect(
      loginFormSchema.safeParse({ identifier: 'valid_name', password: '' })
        .success
    ).toBe(false)
  })
  it('validates current identity and bound headers without deriving roles', async () => {
    const { api, send } = fixture()
    send.mockResolvedValue(reply('IDENTITY_FETCHED', testIdentity))
    expect(
      await api.current(
        {
          accessToken: testTokens.access_token,
          installationId: testInstallation,
        },
        new AbortController().signal
      )
    ).toEqual(testIdentity)
    const headers = new Headers(send.mock.calls[0][1]!.headers)
    expect(headers.get('Authorization')).toBe(
      `Bearer ${testTokens.access_token}`
    )
    expect(headers.get('X-Installation-ID')).toBe(testInstallation)
    expect(testIdentity).not.toHaveProperty('role')
  })
  it('uses single-use rotation DTOs and the distinct logout paths', async () => {
    const { api, send } = fixture()
    send.mockResolvedValueOnce(reply('SESSION_REFRESHED', rotatedTokens))
    expect(
      await api.refresh(
        testTokens.refresh_token,
        testInstallation,
        new AbortController().signal
      )
    ).toEqual(rotatedTokens)
    expect(JSON.parse(send.mock.calls[0][1]!.body as string)).toEqual({
      installation_id: testInstallation,
      refresh_token: testTokens.refresh_token,
    })
    for (const all of [false, true]) {
      send.mockResolvedValueOnce(reply('LOGGED_OUT', { logged_out: true }))
      await api.logout(
        {
          accessToken: testTokens.access_token,
          installationId: testInstallation,
        },
        all,
        new AbortController().signal
      )
      expect(send.mock.calls[send.mock.calls.length - 1][0]).toBe(
        `https://identity.example.test/api/v1/auth/${all ? 'logout-all' : 'logout'}`
      )
    }
  })
  it.each([
    { ...testTokens, expires_in: 0 },
    { ...testTokens, expires_in: 901 },
    { ...testTokens, access_token: 'invalid' },
    { ...testTokens, role: 'owner' },
    { ...testTokens, account_id: testTokens.account_id + '\n' },
  ])('fails closed on malformed token responses', async (tokens) => {
    const { api, send } = fixture()
    send.mockResolvedValue(reply('AUTHENTICATED', tokens))
    await expect(
      api.login(testLogin(), testInstallation, new AbortController().signal)
    ).rejects.toMatchObject({ kind: 'protocol' })
  })
  it('requires the endpoint success code, strict own projection and logout acknowledgement', async () => {
    const { api, send } = fixture()
    send.mockResolvedValue(reply('WRONG_SUCCESS', testTokens))
    await expect(
      api.login(testLogin(), testInstallation, new AbortController().signal)
    ).rejects.toMatchObject({ kind: 'protocol' })
    send.mockResolvedValue(
      reply('IDENTITY_FETCHED', { ...testIdentity, permission: 'owner' })
    )
    await expect(
      api.current(
        {
          accessToken: testTokens.access_token,
          installationId: testInstallation,
        },
        new AbortController().signal
      )
    ).rejects.toMatchObject({ kind: 'protocol' })
    send.mockResolvedValue(reply('LOGGED_OUT', { logged_out: false }))
    await expect(
      api.logout(
        {
          accessToken: testTokens.access_token,
          installationId: testInstallation,
        },
        false,
        new AbortController().signal
      )
    ).rejects.toMatchObject({ kind: 'protocol' })
  })
  it('does not weaken the integer guard for authentication', async () => {
    const { send } = fixture()
    send.mockResolvedValue(
      new Response(
        '{"success":true,"code":"AUTHENTICATED","data":{"expires_in":9007199254740993},"request_id":"fixture"}',
        {
          headers: {
            'Content-Type': 'application/json',
            'X-Request-ID': 'fixture',
          },
        }
      )
    )
    const client = createApiClient({
      baseUrl: 'https://identity.example.test',
      fetch: send,
    })
    await expect(
      client.request('/auth/password/login', {
        schema: z.unknown(),
        method: 'POST',
        body: {},
      })
    ).rejects.toMatchObject({ kind: 'numeric' })
  })
})
