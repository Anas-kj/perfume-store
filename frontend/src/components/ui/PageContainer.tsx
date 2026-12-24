import type { ReactNode } from 'react'
import { cn } from '../../lib/cn'

export function PageContainer({
  children,
  className = 'gap-10',
}: {
  children: ReactNode
  className?: string
}) {
  return (
    <div className="px-[5%] py-10 md:py-14">
      <div className={cn('mx-auto flex max-w-content flex-col', className)}>{children}</div>
    </div>
  )
}
