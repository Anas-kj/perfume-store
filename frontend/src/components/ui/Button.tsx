import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { cn } from '../../lib/cn'

type Variant = 'primary' | 'secondary'
type Size = 'sm' | 'md' | 'lg'

const VARIANTS: Record<Variant, string> = {
  primary: 'bg-ink text-ivory hover:opacity-90',
  secondary: 'border border-outline bg-white text-ink hover:border-ink',
}

const SIZES: Record<Size, string> = {
  sm: 'h-11 px-[18px] text-[13px]',
  md: 'h-12 px-[26px] text-[14px]',
  lg: 'h-[52px] px-[30px] text-[15px]',
}

type ButtonProps = {
  children: ReactNode
  variant?: Variant
  size?: Size
  className?: string
  to?: string
  type?: 'button' | 'submit'
  onClick?: () => void
  disabled?: boolean
  'aria-label'?: string
  'aria-expanded'?: boolean
}

export function Button({
  children,
  variant = 'primary',
  size = 'lg',
  className,
  to,
  type = 'button',
  onClick,
  disabled,
  ...rest
}: ButtonProps) {
  const classes = cn(
    'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full font-semibold transition-opacity transition-colors',
    VARIANTS[variant],
    SIZES[size],
    disabled && 'cursor-not-allowed opacity-60',
    className,
  )

  if (to) {
    return (
      <Link to={to} className={classes} {...rest}>
        {children}
      </Link>
    )
  }

  return (
    <button type={type} onClick={onClick} disabled={disabled} className={classes} {...rest}>
      {children}
    </button>
  )
}
