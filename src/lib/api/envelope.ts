import { z } from 'zod'
import { hasControlCharacters } from '@/lib/text'

export const requestIdSchema = z.string().regex(/^[A-Za-z0-9_-]{1,64}$/)
const code = z.string().regex(/^[A-Z][A-Z0-9_]{0,63}$/)
const safeMessage = z
  .string()
  .min(1)
  .refine(
    (s) =>
      s === s.trim() &&
      new TextEncoder().encode(s).length <= 256 &&
      !hasControlCharacters(s)
  )

// Existing common.openapi.json registry; unknown future codes fail closed until
// the reviewed contract adapter is updated. No client-invented business codes.
export const backendErrorCode = z.enum([
  'INVALID_REQUEST',
  'INVALID_JSON',
  'UNSUPPORTED_MEDIA_TYPE',
  'VALIDATION_FAILED',
  'UNAUTHENTICATED',
  'FORBIDDEN',
  'NOT_FOUND',
  'METHOD_NOT_ALLOWED',
  'CONFLICT',
  'PAYLOAD_TOO_LARGE',
  'RATE_LIMITED',
  'SERVICE_UNAVAILABLE',
  'REQUEST_TIMEOUT',
  'INTERNAL_ERROR',
  'FINANCIAL_CONFIGURATION_REQUIRED',
  'INSUFFICIENT_DIAMONDS',
  'VERIFIED_ACTIVITY_UNAVAILABLE',
  'WITHDRAWAL_NOT_ELIGIBLE',
  'LIVE_LIST_RESTART_REQUIRED',
])

// Mirrors response.Status in the existing Go response writer.
export const backendErrorStatus: Record<
  z.infer<typeof backendErrorCode>,
  number
> = {
  INVALID_REQUEST: 400,
  INVALID_JSON: 400,
  UNSUPPORTED_MEDIA_TYPE: 415,
  VALIDATION_FAILED: 422,
  UNAUTHENTICATED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  METHOD_NOT_ALLOWED: 405,
  CONFLICT: 409,
  PAYLOAD_TOO_LARGE: 413,
  RATE_LIMITED: 429,
  SERVICE_UNAVAILABLE: 503,
  REQUEST_TIMEOUT: 504,
  INTERNAL_ERROR: 500,
  FINANCIAL_CONFIGURATION_REQUIRED: 409,
  INSUFFICIENT_DIAMONDS: 409,
  VERIFIED_ACTIVITY_UNAVAILABLE: 503,
  WITHDRAWAL_NOT_ELIGIBLE: 403,
  LIVE_LIST_RESTART_REQUIRED: 409,
}

const pagination = z
  .object({
    limit: z.number().int().min(1).max(1000),
    next_cursor: z
      .string()
      .min(1)
      .refine(
        (s) =>
          new TextEncoder().encode(s).length <= 1024 &&
          !/\s/.test(s) &&
          !hasControlCharacters(s)
      )
      .nullable(),
    has_more: z.boolean(),
  })
  .strict()
  .refine((p) => (p.has_more ? p.next_cursor !== null : p.next_cursor === null))

export const successEnvelope = z
  .object({
    success: z.literal(true),
    code: code.refine((s) => !backendErrorCode.safeParse(s).success),
    data: z.unknown(),
    request_id: requestIdSchema,
    message: safeMessage.optional(),
    meta: z.object({ pagination }).strict().optional(),
  })
  .strict()

export const errorEnvelope = z
  .object({
    success: z.literal(false),
    code: backendErrorCode,
    message: safeMessage,
    request_id: requestIdSchema,
    error: z
      .object({
        fields: z
          .array(
            z
              .object({
                field: z.string().regex(/^[a-z0-9_.]{1,64}$/),
                code,
                message: safeMessage,
              })
              .strict()
          )
          .min(1)
          .max(20),
      })
      .strict()
      .optional(),
  })
  .strict()

export type SuccessEnvelope<T> = Omit<
  z.infer<typeof successEnvelope>,
  'data'
> & { data: T }
