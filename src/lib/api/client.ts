import type { z } from 'zod'
import { apiUrl, normalizeApiBase } from './config'
import {
  errorEnvelope,
  backendErrorStatus,
  requestIdSchema,
  successEnvelope,
  type SuccessEnvelope,
} from './envelope'
import { ApiError, httpErrorKind, protocolError } from './error'
import { parseSafeJson, stringifySafeJson } from './json'

type Method = 'GET' | 'HEAD' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'
type RequestOptions<T> = {
  schema: z.ZodType<T>
  method?: Method
  body?: unknown
  query?: Record<string, string>
  headers?: HeadersInit
  requestId?: string
  signal?: AbortSignal
  timeoutMs?: number
  /** Explicitly opt in only for reviewed safe reads. All requests default to 0. */
  retries?: 0 | 1 | 2
}

export type ApiResult<T> =
  | {
      kind: 'success'
      status: number
      requestId: string
      envelope: SuccessEnvelope<T>
    }
  | { kind: 'empty'; status: number; requestId: string }

const MAX_BYTES = 1 << 20 // Existing backend shared response cap.

async function readBody(
  response: Response,
  signal: AbortSignal
): Promise<string> {
  if (Number(response.headers.get('Content-Length')) > MAX_BYTES) {
    await response.body?.cancel()
    throw protocolError()
  }
  if (!response.body) return ''
  const reader = response.body.getReader()
  const abort = () => {
    void reader.cancel().catch(() => undefined)
  }
  signal.addEventListener('abort', abort, { once: true })
  if (signal.aborted) abort()
  const decoder = new TextDecoder('utf-8', { fatal: true })
  let bytes = 0
  let text = ''
  try {
    while (true) {
      const { value, done } = await reader.read()
      if (done) break
      bytes += value.byteLength
      if (bytes > MAX_BYTES) throw protocolError()
      text += decoder.decode(value, { stream: true })
    }
    return text + decoder.decode()
  } catch (error) {
    await reader.cancel().catch(() => undefined)
    throw error instanceof ApiError ? error : protocolError()
  } finally {
    reader.releaseLock()
    signal.removeEventListener('abort', abort)
  }
}

function wait(ms: number, signal: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    const abort = () => {
      clearTimeout(timer)
      reject(new DOMException('Aborted', 'AbortError'))
    }
    const timer = setTimeout(() => {
      signal.removeEventListener('abort', abort)
      resolve()
    }, ms)
    if (signal.aborted) abort()
    else signal.addEventListener('abort', abort, { once: true })
  })
}

export function createApiClient(config: {
  baseUrl: string
  development?: boolean
  fetch?: typeof fetch
}) {
  const base = normalizeApiBase(config.baseUrl, config.development)
  const send = config.fetch ?? globalThis.fetch.bind(globalThis)

  return {
    async request<T>(
      path: string,
      options: RequestOptions<T>
    ): Promise<ApiResult<T>> {
      const method = options.method ?? 'GET'
      const retries = options.retries ?? 0
      const timeout = options.timeoutMs ?? 10_000
      if (
        !Number.isInteger(timeout) ||
        timeout < 1 ||
        timeout > 60_000 ||
        ![0, 1, 2].includes(retries) ||
        (retries > 0 && !['GET', 'HEAD'].includes(method)) ||
        (options.body !== undefined && ['GET', 'HEAD'].includes(method))
      ) {
        throw new ApiError(
          'configuration',
          'CLIENT_INVALID_REQUEST',
          'Invalid request options.'
        )
      }
      const url = apiUrl(base, path, options.query)
      const body =
        options.body === undefined ? undefined : stringifySafeJson(options.body)
      if (body && new TextEncoder().encode(body).length > MAX_BYTES)
        throw new ApiError(
          'validation',
          'CLIENT_BODY_TOO_LARGE',
          'The request body is too large.'
        )
      const headers = new Headers(options.headers)
      const outgoingId =
        options.requestId ?? crypto.randomUUID().replace(/-/g, '')
      if (!requestIdSchema.safeParse(outgoingId).success)
        throw new ApiError(
          'configuration',
          'CLIENT_INVALID_REQUEST_ID',
          'Invalid request correlation.'
        )
      headers.set('Accept', 'application/json')
      headers.set('X-Request-ID', outgoingId)
      if (body !== undefined) headers.set('Content-Type', 'application/json')
      const controller = new AbortController()
      let timedOut = false
      const abort = () => controller.abort()
      options.signal?.addEventListener('abort', abort, { once: true })
      if (options.signal?.aborted) abort()
      const timer = setTimeout(() => {
        timedOut = true
        abort()
      }, timeout)
      try {
        for (let attempt = 0; ; attempt++) {
          try {
            if (controller.signal.aborted)
              throw new DOMException('Aborted', 'AbortError')
            const response = await send(url, {
              method,
              headers,
              body,
              signal: controller.signal,
              credentials: 'omit',
              cache: 'no-store',
              redirect: 'error',
            })
            const rawId = response.headers.get('X-Request-ID')
            const requestId = requestIdSchema.safeParse(rawId).success
              ? rawId!
              : undefined
            let text: string
            try {
              text = await readBody(response, controller.signal)
            } catch {
              throw protocolError(requestId, response.status)
            }
            if (!requestId) throw protocolError(undefined, response.status)
            // Go suppresses every HEAD body, including failures. Do not expect
            // a JSON error envelope from an intentionally bodyless HEAD.
            if (method === 'HEAD' && !response.ok) {
              if (text) throw protocolError(requestId, response.status)
              throw new ApiError(
                httpErrorKind(response.status),
                'CLIENT_HTTP_ERROR',
                'The HTTP request failed.',
                response.status,
                requestId
              )
            }
            if ((method === 'HEAD' || response.status === 204) && response.ok) {
              if (text) throw protocolError(requestId, response.status)
              return { kind: 'empty', status: response.status, requestId }
            }
            if (
              !text ||
              !/^application\/json(?:\s*;|$)/i.test(
                response.headers.get('Content-Type') ?? ''
              )
            )
              throw protocolError(requestId, response.status)
            let parsed: unknown
            try {
              parsed = parseSafeJson(text)
            } catch (error) {
              if (error instanceof ApiError && error.kind === 'numeric')
                throw new ApiError(
                  'numeric',
                  error.code,
                  error.message,
                  response.status,
                  requestId
                )
              throw protocolError(requestId, response.status)
            }
            if (response.ok) {
              if (![200, 201, 202].includes(response.status))
                throw protocolError(requestId, response.status)
              const envelope = successEnvelope.safeParse(parsed)
              if (
                !envelope.success ||
                !Object.prototype.hasOwnProperty.call(parsed, 'data') ||
                envelope.data.request_id !== requestId
              )
                throw protocolError(requestId, response.status)
              const data = options.schema.safeParse(envelope.data.data)
              if (!data.success) throw protocolError(requestId, response.status)
              return {
                kind: 'success',
                status: response.status,
                requestId,
                envelope: { ...envelope.data, data: data.data },
              }
            }
            const failure = errorEnvelope.safeParse(parsed)
            if (
              !failure.success ||
              failure.data.request_id !== requestId ||
              backendErrorStatus[failure.data.code] !== response.status
            )
              throw protocolError(requestId, response.status)
            throw new ApiError(
              httpErrorKind(response.status),
              failure.data.code,
              failure.data.message,
              response.status,
              requestId,
              failure.data.error?.fields,
              response.headers.get('Retry-After') ?? undefined
            )
          } catch (error) {
            if (controller.signal.aborted)
              throw new ApiError(
                timedOut ? 'timeout' : 'cancelled',
                timedOut ? 'CLIENT_TIMEOUT' : 'CLIENT_CANCELLED',
                timedOut
                  ? 'The request timed out.'
                  : 'The request was cancelled.'
              )
            const failure =
              error instanceof ApiError
                ? error
                : new ApiError(
                    'network',
                    'CLIENT_NETWORK_ERROR',
                    'The service could not be reached.'
                  )
            if (
              attempt >= retries ||
              !(
                failure.kind === 'network' ||
                (failure.kind === 'unavailable' &&
                  [502, 503, 504].includes(failure.status ?? 0))
              )
            )
              throw failure
            await wait(100 * (attempt + 1), controller.signal)
          }
        }
      } catch (error) {
        if (controller.signal.aborted)
          throw new ApiError(
            timedOut ? 'timeout' : 'cancelled',
            timedOut ? 'CLIENT_TIMEOUT' : 'CLIENT_CANCELLED',
            timedOut ? 'The request timed out.' : 'The request was cancelled.'
          )
        throw error
      } finally {
        clearTimeout(timer)
        options.signal?.removeEventListener('abort', abort)
      }
    },
  }
}
