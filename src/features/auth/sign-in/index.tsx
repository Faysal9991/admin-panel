import { brand } from '@/config/brand'
import { ThemeSwitch } from '@/components/theme-switch'
import { LoginForm } from './login-form'

export function SignIn() {
  return (
    <div className='grid min-h-svh grid-rows-[auto_1fr] bg-background lg:grid-cols-2 lg:grid-rows-1'>
      <a
        href='#login'
        className='sr-only z-50 bg-background focus:not-sr-only focus:absolute focus:p-4'
      >
        Skip to sign in
      </a>
      <aside className='flex flex-col bg-auth-panel px-6 py-6 text-auth-panel-foreground sm:px-10 lg:min-h-svh lg:px-16 lg:py-12'>
        <div className='flex items-center justify-between gap-4'>
          <span className='text-xl font-semibold tracking-tight'>
            {brand.product}
          </span>
          <span className='rounded border border-auth-panel-border px-2.5 py-1 text-xs text-auth-panel-muted'>
            Administration
          </span>
        </div>
        <div className='hidden max-w-lg flex-1 flex-col justify-center py-20 lg:flex'>
          <p className='mb-7 text-xs font-medium tracking-[0.18em] text-auth-panel-muted uppercase'>
            Biho Live Admin Console
          </p>
          <h1 className='text-5xl leading-[1.12] font-semibold tracking-tight xl:text-6xl'>
            Your workspace.
            <br />A clear starting point.
          </h1>
          <div
            className='my-9 h-1 w-10 rounded-full bg-auth-accent'
            aria-hidden='true'
          />
          <p className='max-w-sm text-base leading-7 text-auth-panel-muted'>
            Sign in to verify your identity and continue to your account.
          </p>
        </div>
        <p className='hidden border-t border-auth-panel-border pt-6 text-xs text-auth-panel-muted lg:block'>
          {brand.console}
        </p>
      </aside>
      <section className='flex min-w-0 flex-col px-6 sm:px-10 lg:px-14'>
        <header className='flex h-20 shrink-0 items-center justify-end'>
          <ThemeSwitch />
        </header>
        <main
          id='login'
          className='mx-auto flex w-full max-w-sm flex-1 flex-col justify-center py-8 sm:py-12'
        >
          <div className='mb-9'>
            <h2 className='text-3xl font-semibold tracking-tight'>
              Welcome back
            </h2>
            <p className='mt-3 text-sm leading-6 text-muted-foreground'>
              Use your existing Biho Live account to sign in.
            </p>
          </div>
          <LoginForm />
        </main>
        <footer className='mx-auto w-full max-w-sm border-t py-6 text-xs leading-5 text-muted-foreground'>
          Identity verification does not grant administrative access.
        </footer>
      </section>
    </div>
  )
}
