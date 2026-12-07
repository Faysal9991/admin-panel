import { useEffect, useState } from 'react'
import { useNavigate } from '@tanstack/react-router'
import { brand } from '@/config/brand'
import { Check, LoaderCircle, LogOut } from 'lucide-react'
import { useStore } from 'zustand'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { SignOutDialog } from '@/components/sign-out-dialog'
import { ThemeSwitch } from '@/components/theme-switch'
import { useAuthController } from './use-auth'

export function AuthenticatedHolding() {
  const auth = useAuthController()
  const phase = useStore(auth.store, (s) => s.phase)
  const identity = useStore(auth.store, (s) => s.identity)
  const [confirmAll, setConfirmAll] = useState(false)
  const navigate = useNavigate()
  const pending = ['refreshing', 'verifying', 'signing-out'].includes(phase)
  useEffect(() => {
    if (!pending && !auth.isVerified())
      void navigate({
        to: '/sign-in',
        search: { redirect: '/' },
        replace: true,
      })
  }, [auth, pending, phase, navigate])

  return (
    <div className='flex min-h-svh flex-col bg-background'>
      <header className='border-b'>
        <div className='mx-auto flex h-20 max-w-6xl items-center justify-between px-6'>
          <span className='text-lg font-semibold tracking-tight'>
            {brand.console}
          </span>
          <ThemeSwitch />
        </div>
      </header>
      <main className='mx-auto flex w-full max-w-xl flex-1 items-center px-6 py-14'>
        <Card className='w-full shadow-sm'>
          <CardHeader className='gap-4'>
            <div className='flex size-11 items-center justify-center rounded-xl bg-primary/10 text-primary'>
              {pending ? (
                <LoaderCircle
                  className='size-5 animate-spin'
                  aria-hidden='true'
                />
              ) : (
                <Check className='size-5' aria-hidden='true' />
              )}
            </div>
            <CardTitle>
              {pending
                ? phase === 'signing-out'
                  ? 'Signing out'
                  : 'Verifying your session'
                : 'Identity verified'}
            </CardTitle>
          </CardHeader>
          <CardContent className='space-y-6'>
            {pending ? (
              <p role='status' className='text-sm text-muted-foreground'>
                Please wait while your session is updated.
              </p>
            ) : identity && auth.isVerified() ? (
              <>
                <p className='text-lg font-medium'>
                  {identity.display_name || identity.username || 'Your account'}
                </p>
                <p className='text-sm leading-6 text-muted-foreground'>
                  You are signed in. Administrative features are not available
                  for this session. Signing in does not grant administrative
                  access.
                </p>
              </>
            ) : null}
            <div className='flex flex-wrap gap-3 border-t pt-5'>
              <Button
                disabled={phase === 'signing-out'}
                onClick={async () => {
                  await auth.logout('current')
                  await navigate({
                    to: '/sign-in',
                    search: { redirect: undefined },
                    replace: true,
                  })
                }}
              >
                <LogOut className='size-4' />
                Sign out
              </Button>
              <Button
                variant='outline'
                disabled={pending || !auth.isVerified()}
                onClick={() => setConfirmAll(true)}
              >
                Sign out all sessions
              </Button>
            </div>
          </CardContent>
        </Card>
      </main>
      <SignOutDialog open={confirmAll} onOpenChange={setConfirmAll} />
    </div>
  )
}
