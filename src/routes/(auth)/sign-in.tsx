import { z } from 'zod'
import { createFileRoute } from '@tanstack/react-router'
import { safeReturnPath } from '@/features/auth/access'
import { SignIn } from '@/features/auth/sign-in'

const searchSchema = z.object({
  redirect: z.unknown().transform(safeReturnPath),
})

export const Route = createFileRoute('/(auth)/sign-in')({
  component: SignIn,
  validateSearch: searchSchema,
})
