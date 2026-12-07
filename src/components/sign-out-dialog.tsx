import { useQueryClient } from '@tanstack/react-query'
import { useNavigate } from '@tanstack/react-router'
import { useAuthStore } from '@/stores/auth-store'
import { ConfirmDialog } from '@/components/confirm-dialog'

interface SignOutDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

// Local cleanup only; no sign-out action is exposed in 02A.
// Step 02B must revoke the server session before completing real logout.
export function SignOutDialog({ open, onOpenChange }: SignOutDialogProps) {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const clearSession = useAuthStore((state) => state.clearSession)
  return (
    <ConfirmDialog
      open={open}
      onOpenChange={onOpenChange}
      title='Clear local session'
      desc='Clear session information from this browser. This does not revoke a server session.'
      confirmText='Clear session'
      handleConfirm={async () => {
        await queryClient.cancelQueries()
        clearSession()
        queryClient.clear()
        await navigate({
          to: '/sign-in',
          search: { redirect: undefined },
          replace: true,
        })
      }}
    />
  )
}
