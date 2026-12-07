import { z } from 'zod'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { createApiClient } from './client'
import { createAppQueryClient } from './query-client'

const id = 'request-test'
const schema = z.object({ account_id: z.string() }).strict()
const success = {
  success: true,
  code: 'TEST_FETCHED',
  data: { account_id: 'account' },
  request_id: id,
}
function response(
  body: unknown = success,
  status = 200,
  headers: Record<string, string> = {}
) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json',
      'X-Request-ID': id,
      ...headers,
    },
  })
}
function setup() {
  const send = vi.fn<typeof fetch>()
  return {
    send,
    client: createApiClient({
      baseUrl: 'https://api.example.test',
      fetch: send,
    }),
  }
}
afterEach(() => vi.useRealTimers())

describe('typed HTTP transport', () => {
  it('validates success data, sends correlation, omits cookies and forbids redirects/cache', async () => {
    const { send, client } = setup()
    send.mockResolvedValue(response())
    const result = await client.request('/api/v1/test', {
      schema,
      requestId: 'outgoing',
    })
    expect(result).toEqual({
      kind: 'success',
      status: 200,
      requestId: id,
      envelope: success,
    })
    expect(send.mock.calls[0][0]).toBe('https://api.example.test/api/v1/test')
    const init = send.mock.calls[0][1]!
    expect(init).toMatchObject({
      credentials: 'omit',
      cache: 'no-store',
      redirect: 'error',
      method: 'GET',
    })
    expect(new Headers(init.headers).get('X-Request-ID')).toBe('outgoing')
  })

  it('keeps backend code, request correlation and validated field failures', async () => {
    const { send, client } = setup()
    const fields = [
      { field: 'display_name', code: 'TOO_LONG', message: 'Value is too long' },
    ]
    send.mockResolvedValue(
      response(
        {
          success: false,
          code: 'VALIDATION_FAILED',
          message: 'Invalid request data',
          error: { fields },
          request_id: id,
        },
        422
      )
    )
    await expect(client.request('/test', { schema })).rejects.toMatchObject({
      kind: 'validation',
      status: 422,
      code: 'VALIDATION_FAILED',
      fields,
      requestId: id,
    })
  })

  it.each([
    [401, 'UNAUTHENTICATED', 'authentication'],
    [403, 'FORBIDDEN', 'authorization'],
    [409, 'CONFLICT', 'conflict'],
    [429, 'RATE_LIMITED', 'rate-limit'],
    [503, 'SERVICE_UNAVAILABLE', 'unavailable'],
  ])('maps HTTP %s without automatic retry', async (status, code, kind) => {
    const { send, client } = setup()
    send.mockResolvedValue(
      response(
        {
          success: false,
          code,
          message: 'Safe public failure',
          request_id: id,
        },
        status,
        { 'Retry-After': '60' }
      )
    )
    await expect(client.request('/test', { schema })).rejects.toMatchObject({
      status,
      code,
      kind,
      retryAfter: '60',
    })
    expect(send).toHaveBeenCalledTimes(1)
  })

  it.each([
    { ...success, data: { wrong: true } },
    { ...success, request_id: 'different' },
    { ...success, unexpected: 'private' },
    { ...success, code: 'FORBIDDEN' },
    { success: true, code: 'TEST_FETCHED', request_id: id },
    {
      success: false,
      code: 'NOT_FOUND',
      message: 'Resource not found',
      request_id: id,
    },
  ])(
    'rejects malformed/status-inconsistent envelopes and data',
    async (body) => {
      const { send, client } = setup()
      send.mockResolvedValue(response(body))
      await expect(client.request('/test', { schema })).rejects.toMatchObject({
        kind: 'protocol',
      })
    }
  )

  it('rejects invalid or missing response IDs', async () => {
    const { send, client } = setup()
    for (const requestId of ['', 'bad id']) {
      send.mockResolvedValue(
        response(success, 200, { 'X-Request-ID': requestId })
      )
      await expect(client.request('/test', { schema })).rejects.toMatchObject({
        kind: 'protocol',
      })
    }
  })

  it('preserves valid empty-list pagination and rejects contradictory continuation metadata', async () => {
    const { send, client } = setup()
    const page = {
      ...success,
      data: [],
      meta: { pagination: { limit: 20, next_cursor: null, has_more: false } },
    }
    send.mockResolvedValue(response(page))
    await expect(
      client.request('/test', { schema: z.array(z.unknown()) })
    ).resolves.toMatchObject({ envelope: page })
    send.mockResolvedValue(
      response({
        ...page,
        meta: { pagination: { limit: 20, next_cursor: null, has_more: true } },
      })
    )
    await expect(
      client.request('/test', { schema: z.array(z.unknown()) })
    ).rejects.toMatchObject({ kind: 'protocol' })
  })

  it('rejects error-code/status mismatches and unknown server codes', async () => {
    const { send, client } = setup()
    for (const code of ['FORBIDDEN', 'INVENTED_CODE']) {
      send.mockResolvedValue(
        response(
          { success: false, code, message: 'Safe failure', request_id: id },
          401
        )
      )
      await expect(client.request('/test', { schema })).rejects.toMatchObject({
        kind: 'protocol',
      })
    }
  })

  it('rejects HTML/invalid JSON/empty ordinary success and oversized bodies', async () => {
    const { send, client } = setup()
    for (const [text, type] of [
      ['<html>private diagnostic</html>', 'text/html'],
      ['{', 'application/json'],
      ['', 'application/json'],
      ['x'.repeat((1 << 20) + 1), 'application/json'],
    ]) {
      send.mockResolvedValue(
        new Response(text, {
          headers: { 'Content-Type': type, 'X-Request-ID': id },
        })
      )
      await expect(client.request('/test', { schema })).rejects.toMatchObject({
        kind: 'protocol',
      })
    }
  })

  it('rejects an unsafe integer in any nested data field', async () => {
    const { send, client } = setup()
    send.mockResolvedValue(
      new Response(
        '{"success":true,"code":"TEST_FETCHED","data":{"n":[9223372036854775807]},"request_id":"request-test"}',
        { headers: { 'Content-Type': 'application/json', 'X-Request-ID': id } }
      )
    )
    await expect(
      client.request('/test', { schema: z.unknown() })
    ).rejects.toMatchObject({ kind: 'numeric', requestId: id })
  })

  it('handles 204 and HEAD explicitly without parsing an envelope', async () => {
    const { send, client } = setup()
    send.mockResolvedValue(
      new Response(null, { status: 204, headers: { 'X-Request-ID': id } })
    )
    await expect(client.request('/test', { schema })).resolves.toMatchObject({
      kind: 'empty',
      status: 204,
    })
    send.mockResolvedValue(
      new Response(null, { headers: { 'X-Request-ID': id } })
    )
    await expect(
      client.request('/test', { schema, method: 'HEAD' })
    ).resolves.toMatchObject({ kind: 'empty', status: 200 })
  })

  it('classifies bodyless HEAD failures by HTTP status without inventing a backend envelope', async () => {
    const { send, client } = setup()
    send.mockResolvedValue(
      new Response(null, { status: 403, headers: { 'X-Request-ID': id } })
    )
    await expect(
      client.request('/test', { schema, method: 'HEAD' })
    ).rejects.toMatchObject({
      kind: 'authorization',
      status: 403,
      requestId: id,
      code: 'CLIENT_HTTP_ERROR',
    })
  })

  it('never sends an unsafe request body', async () => {
    const { send, client } = setup()
    await expect(
      client.request('/test', {
        schema,
        method: 'POST',
        body: { n: Number.MAX_SAFE_INTEGER + 1 },
      })
    ).rejects.toMatchObject({ kind: 'numeric' })
    expect(send).not.toHaveBeenCalled()
  })

  it('refuses retries for all mutation methods, even with an idempotency header', async () => {
    const { send, client } = setup()
    for (const method of ['POST', 'PUT', 'PATCH', 'DELETE'] as const) {
      await expect(
        client.request('/test', {
          schema,
          method,
          retries: 1,
          headers: { 'Idempotency-Key': 'same' },
        })
      ).rejects.toMatchObject({ kind: 'configuration' })
    }
    expect(send).not.toHaveBeenCalled()
  })

  it('permits only bounded explicitly requested transient read retries', async () => {
    const { send, client } = setup()
    send
      .mockRejectedValueOnce(new TypeError('sensitive URL'))
      .mockResolvedValueOnce(response())
    await expect(
      client.request('/test', { schema, retries: 1 })
    ).resolves.toMatchObject({ kind: 'success' })
    expect(send).toHaveBeenCalledTimes(2)
  })

  it('bounds opt-in service failure retries and never retries malformed responses', async () => {
    const { send, client } = setup()
    send.mockImplementation(async () =>
      response(
        {
          success: false,
          code: 'SERVICE_UNAVAILABLE',
          message: 'Service temporarily unavailable',
          request_id: id,
        },
        503
      )
    )
    await expect(
      client.request('/test', { schema, retries: 1 })
    ).rejects.toMatchObject({ kind: 'unavailable' })
    expect(send).toHaveBeenCalledTimes(2)
    send
      .mockClear()
      .mockImplementation(async () => response({ malformed: true }))
    await expect(
      client.request('/test', { schema, retries: 2 })
    ).rejects.toMatchObject({ kind: 'protocol' })
    expect(send).toHaveBeenCalledTimes(1)
  })

  it('does not retry authorization, rate limiting or malformed data even when opted in', async () => {
    const { send, client } = setup()
    for (const [status, code] of [
      [403, 'FORBIDDEN'],
      [429, 'RATE_LIMITED'],
    ] as const) {
      send
        .mockClear()
        .mockResolvedValue(
          response(
            { success: false, code, message: 'Safe failure', request_id: id },
            status
          )
        )
      await expect(
        client.request('/test', { schema, retries: 2 })
      ).rejects.toMatchObject({ status })
      expect(send).toHaveBeenCalledTimes(1)
    }
  })

  it('supports already-cancelled requests without sending', async () => {
    const { send, client } = setup()
    const controller = new AbortController()
    controller.abort()
    await expect(
      client.request('/test', { schema, signal: controller.signal, retries: 2 })
    ).rejects.toMatchObject({ kind: 'cancelled' })
    expect(send).not.toHaveBeenCalled()
  })

  it('enforces the timeout across response body consumption, not just response headers', async () => {
    const { send, client } = setup()
    const cancel = vi.fn()
    send.mockResolvedValue(
      new Response(new ReadableStream({ cancel }), {
        headers: { 'Content-Type': 'application/json', 'X-Request-ID': id },
      })
    )
    await expect(
      client.request('/test', { schema, timeoutMs: 5 })
    ).rejects.toMatchObject({ kind: 'timeout' })
    expect(cancel).toHaveBeenCalledOnce()
  })

  it('cancels in-flight work and differentiates caller cancellation from timeout', async () => {
    const { send, client } = setup()
    send.mockImplementation(
      (_url, init) =>
        new Promise((_resolve, reject) => {
          init!.signal!.addEventListener(
            'abort',
            () => reject(new DOMException('Aborted', 'AbortError')),
            { once: true }
          )
        })
    )
    const controller = new AbortController()
    const cancelled = client.request('/test', {
      schema,
      signal: controller.signal,
    })
    controller.abort()
    await expect(cancelled).rejects.toMatchObject({ kind: 'cancelled' })
    await expect(
      client.request('/test', { schema, timeoutMs: 5 })
    ).rejects.toMatchObject({ kind: 'timeout' })
    expect(send).toHaveBeenCalledTimes(2)
  })

  it('has no TanStack retries or persistent cache by default', () => {
    const query = createAppQueryClient()
    expect(query.getDefaultOptions().queries?.retry).toBe(false)
    expect(query.getDefaultOptions().mutations?.retry).toBe(false)
    query.clear()
  })
})
