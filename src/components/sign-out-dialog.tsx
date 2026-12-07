import { useNavigate } from '@tanstack/react-router'
import { useStore } from 'zustand'
import { ConfirmDialog } from '@/components/confirm-dialog'
import { useAuthController } from '@/features/auth/use-auth'

interface SignOutDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function SignOutDialog({ open, onOpenChange }: SignOutDialogProps) {
  const auth = useAuthController()
  const phase = useStore(auth.store, (state) => state.phase)
  const navigate = useNavigate()
  return (
    <ConfirmDialog
      open={open}
      onOpenChange={onOpenChange}
      title='Sign out all sessions?'
      desc='This requests revocation of every session for your account, including this browser.'
      confirmText='Sign out all sessions'
      destructive
      isLoading={phase === 'signing-out'}
      handleConfirm={async () => {
        await auth.logout('all', true)
        onOpenChange(false)
        await navigate({
          to: '/sign-in',
          search: { redirect: undefined },
          replace: true,
        })
      }}
    />
  )
}
