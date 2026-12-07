import { z } from 'zod'

const bytes = (value: string) => new TextEncoder().encode(value).length
export const installationSchema = z
  .string()
  .length(32)
  .regex(/^[0-9a-f]+$/)
const token = z
  .string()
  .length(43)
  .regex(/^[A-Za-z0-9_-]+$/)

export function normalizeIdentifier(value: string): string | null {
  if (bytes(value) > 128) return null
  if (value.startsWith('+'))
    return /^\+[1-9][0-9]{7,14}(?![\s\S])/.test(value) ? value : null
  if (Array.from(value).some((character) => character.charCodeAt(0) >= 128))
    return null
  const normalized = value.replace(/^[ \t\r\n]+|[ \t\r\n]+$/g, '').toLowerCase()
  return /^[a-z][a-z0-9_]{2,31}$/.test(normalized) &&
    bytes(normalized) === normalized.length
    ? normalized
    : null
}

export const loginFormSchema = z
  .object({
    identifier: z
      .string()
      .refine(
        (s) => normalizeIdentifier(s) !== null,
        'Enter a valid username or canonical phone number, such as +8801….'
      ),
    // This is login, not password creation. Never trim existing passwords.
    password: z
      .string()
      .refine(
        (s) => bytes(s) >= 1 && bytes(s) <= 128,
        'Enter your password (at most 128 UTF-8 bytes).'
      ),
  })
  .strict()
export type LoginInput = z.infer<typeof loginFormSchema>

export const loginRequestSchema = loginFormSchema
  .extend({ installation_id: installationSchema })
  .strict()
export const refreshRequestSchema = z
  .object({ installation_id: installationSchema, refresh_token: token })
  .strict()
export const tokensSchema = z
  .object({
    access_token: token,
    refresh_token: token,
    expires_in: z.number().int().min(1).max(900),
    account_id: installationSchema,
  })
  .strict()
export type Tokens = z.infer<typeof tokensSchema>

export const identitySchema = z
  .object({
    account_id: installationSchema,
    display_name: z.string().max(256),
    contact_email: z.string().max(320),
    avatar_url: z.string().max(2048),
    username: z.string().max(32),
    phone: z.string().max(16),
    phone_verified: z.literal(false),
  })
  .strict()
export type Identity = z.infer<typeof identitySchema>
export const logoutSchema = z.object({ logged_out: z.literal(true) }).strict()
