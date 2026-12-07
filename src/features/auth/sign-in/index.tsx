import { brand } from '@/config/brand'
import { LockKeyhole } from 'lucide-react'
import { apiBaseFromEnvironment } from '@/lib/api/config'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { ThemeSwitch } from '@/components/theme-switch'

export function SignIn() {
  let configurationError = false
  try {
    apiBaseFromEnvironment()
  } catch {
    configurationError = true
  }
  return (
    <div className='flex min-h-svh flex-col bg-background'>
      <a href='#main' className='sr-only focus:not-sr-only focus:p-4'>
        Skip to main content
      </a>
      <header className='border-b'>
        <div className='mx-auto flex h-20 max-w-7xl items-center justify-between px-6 sm:px-10'>
          <div className='flex items-center gap-4'>
            <span className='text-lg font-semibold tracking-tight'>
              {brand.product}
            </span>
            <span className='hidden h-5 border-l sm:block' aria-hidden='true' />
            <span className='hidden text-sm text-muted-foreground sm:block'>
              Administration
            </span>
          </div>
          <ThemeSwitch />
        </div>
      </header>
      <main
        id='main'
        className='mx-auto grid w-full max-w-7xl flex-1 items-center gap-12 px-6 py-16 sm:px-10 lg:grid-cols-2 lg:gap-24 lg:py-24'
      >
        <section aria-labelledby='console-title' className='max-w-lg'>
          <p className='mb-6 text-xs font-semibold tracking-[0.18em] text-muted-foreground uppercase'>
            Administration console
          </p>
          <h1
            id='console-title'
            className='text-4xl leading-[1.1] font-semibold tracking-tight sm:text-5xl lg:text-6xl'
          >
            {brand.product}
            <br />
            Administration.
          </h1>
          <p className='mt-6 max-w-sm text-base leading-7 text-muted-foreground'>
            A dedicated workspace for authorized operations. Access is limited
            to approved administrators.
          </p>
        </section>
        <Card className='w-full max-w-md justify-self-start border shadow-sm lg:justify-self-end'>
          <CardHeader className='gap-5 px-7 pt-8'>
            <div className='flex items-center justify-between'>
              <div className='flex size-11 items-center justify-center rounded-xl border bg-muted/40'>
                <LockKeyhole className='size-5' aria-hidden='true' />
              </div>
              <Badge variant='outline' className='font-normal'>
                Access restricted
              </Badge>
            </div>
            <CardTitle className='text-xl tracking-tight'>
              Administrator sign-in
            </CardTitle>
          </CardHeader>
          <CardContent className='space-y-6 px-7 pb-8'>
            {configurationError && (
              <p role='alert' className='text-sm text-destructive'>
                Service configuration requires attention. Please contact your
                administrator.
              </p>
            )}
            <p className='text-sm leading-6 text-muted-foreground'>
              Sign-in is not available yet. Please contact your project
              administrator for access information.
            </p>
            <div className='border-t pt-5 text-xs leading-5 text-muted-foreground'>
              Your account credentials will only be requested when administrator
              sign-in is available.
            </div>
          </CardContent>
        </Card>
      </main>
      <footer className='border-t'>
        <div className='mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-6 py-5 text-xs text-muted-foreground sm:px-10'>
          <span>{brand.console}</span>
          <span>Authorized access only</span>
        </div>
      </footer>
    </div>
  )
}
