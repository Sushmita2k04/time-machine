import { cx } from '../../lib/cx'

export type ButtonVariant = 'primary' | 'ghost'
export type ButtonSize = 'sm' | 'md' | 'lg'

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    'border-neon bg-neon/15 text-neon-bright hover:bg-neon/25 hover:shadow-[0_0_18px_var(--color-neon)]',
  ghost: 'border-neon-dim bg-transparent text-dust hover:border-neon hover:text-starlight',
}

const sizeClasses: Record<ButtonSize, string> = {
  sm: 'px-3 py-1.5 text-[0.7rem]',
  md: 'px-4 py-2 text-xs',
  lg: 'px-6 py-3 text-sm',
}

/** The neon outline look, shared by Button and LinkButton so a link can look exactly like a button. */
export function buttonClasses(variant: ButtonVariant, size: ButtonSize, className?: string): string {
  return cx(
    'inline-flex items-center justify-center gap-2 rounded-md border font-mono uppercase tracking-widest transition',
    variantClasses[variant],
    sizeClasses[size],
    className,
  )
}
