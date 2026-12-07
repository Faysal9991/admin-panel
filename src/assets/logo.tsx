import type { HTMLAttributes } from 'react'
import { brand } from '@/config/brand'
import { cn } from '@/lib/utils'

// Neutral text treatment until official brand assets are supplied.
export function Logo({ className, ...props }: HTMLAttributes<HTMLSpanElement>) {
  return (
    <span className={cn('font-semibold tracking-tight', className)} {...props}>
      {brand.product}
    </span>
  )
}
