import { useEffect, useRef } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useNavigate } from '@tanstack/react-router'
import { ArrowRight, LoaderCircle } from 'lucide-react'
import { useStore } from 'zustand'
import { Button } from '@/components/ui/button'
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import { PasswordInput } from '@/components/password-input'
import { holdingDestination } from '../access'
import { loginFormSchema, type LoginInput } from '../contracts'
import { useAuthController } from '../use-auth'

export function LoginForm() {
  const auth = useAuthController()
  const phase = useStore(auth.store, (s) => s.phase)
  const notice = useStore(auth.store, (s) => s.notice)
  const navigate = useNavigate()
  const submission = useRef<AbortController | null>(null)
  const form = useForm<LoginInput>({
    resolver: zodResolver(loginFormSchema),
    defaultValues: { identifier: '', password: '' },
  })
  const busy =
    form.formState.isSubmitting ||
    ['authenticating', 'verifying', 'refreshing', 'signing-out'].includes(phase)
  const disabled = busy || !auth.configured
  useEffect(
    () => () => {
      if (!auth.isVerified()) submission.current?.abort()
    },
    [auth]
  )

  return (
    <Form {...form}>
      <form
        noValidate
        className='space-y-6'
        aria-busy={busy}
        onSubmit={(event) => {
          void form.handleSubmit(async (values) => {
            if (submission.current || !auth.configured) return
            const request = new AbortController()
            submission.current = request
            try {
              await auth.login(values, request.signal)
              await navigate({ to: holdingDestination(), replace: true })
            } catch {
              /* Controller owns safe lifecycle notices, never raw exceptions. */
            } finally {
              submission.current = null
              form.resetField('password')
            }
          })(event)
        }}
      >
        {!auth.configured && (
          <p
            role='status'
            className='rounded-lg border bg-muted/40 p-3 text-sm leading-6 text-muted-foreground'
          >
            The sign-in service is not available. Please contact your
            administrator.
          </p>
        )}
        {notice && (
          <div
            role='alert'
            className='rounded-lg border bg-muted/40 p-3 text-sm leading-6'
          >
            <p>{notice.message}</p>
            {notice.requestId && (
              <p className='mt-1 text-xs text-muted-foreground'>
                Reference: {notice.requestId}
              </p>
            )}
          </div>
        )}
        <FormField
          control={form.control}
          name='identifier'
          render={({ field }) => (
            <FormItem>
              <FormLabel>Username or phone number</FormLabel>
              <FormControl>
                <Input
                  {...field}
                  className='h-11'
                  autoComplete='username'
                  autoCapitalize='none'
                  autoCorrect='off'
                  spellCheck={false}
                  maxLength={128}
                  disabled={disabled}
                  placeholder='Enter your username or phone number'
                />
              </FormControl>
              <FormDescription>
                Phone numbers must include the international + country code.
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name='password'
          render={({ field }) => (
            <FormItem>
              <FormLabel>Password</FormLabel>
              <FormControl>
                <PasswordInput
                  {...field}
                  className='[&_input]:h-11 [&_input]:pe-11'
                  autoComplete='current-password'
                  maxLength={128}
                  disabled={disabled}
                  placeholder='Enter your password'
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <Button
          type='submit'
          className='h-11 w-full gap-3 font-medium'
          disabled={disabled}
        >
          {busy ? (
            <>
              <LoaderCircle
                className='size-4 animate-spin'
                aria-hidden='true'
              />
              {phase === 'verifying' ? 'Verifying identity…' : 'Signing in…'}
            </>
          ) : (
            <>
              Sign in
              <ArrowRight className='size-4' aria-hidden='true' />
            </>
          )}
        </Button>
        <p className='text-center text-xs leading-5 text-muted-foreground'>
          This browser requires sign-in again after a page reload.
        </p>
      </form>
    </Form>
  )
}
