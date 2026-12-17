import type { ButtonHTMLAttributes } from 'react'
import { cx } from '../../lib/cx'

type Variant = 'primary' | 'ghost'
type Size = 'sm' | 'md' | 'lg'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant
  size?: Size
  /** Marks a toggle button (like a selected speed preset) as on. */
  pressed?: boolean
}

const variantClasses: Record<Variant, string> = {
  primary:
    'border-neon bg-neon/15 text-neon-bright hover:bg-neon/25 hover:shadow-[0_0_18px_var(--color-neon)]',
  ghost: 'border-neon-dim bg-transparent text-dust hover:border-neon hover:text-starlight',
}

const sizeClasses: Record<Size, string> = {
  sm: 'px-3 py-1.5 text-[0.7rem]',
  md: 'px-4 py-2 text-xs',
  lg: 'px-6 py-3 text-sm',
}

/** Neon outline button with uppercase mono text. */
export function Button({
  variant = 'primary',
  size = 'md',
  pressed,
  className,
  type = 'button',
  ...rest
}: ButtonProps) {
  return (
    <button
      type={type}
      aria-pressed={pressed}
      className={cx(
        'inline-flex items-center justify-center gap-2 rounded-md border font-mono uppercase tracking-widest transition',
        'disabled:cursor-not-allowed disabled:opacity-50',
        variantClasses[variant],
        sizeClasses[size],
        // aria-pressed: styles use an attribute selector, so they win over the variant colors above.
        'aria-pressed:border-neon aria-pressed:bg-neon/20 aria-pressed:text-white aria-pressed:shadow-[0_0_14px_var(--color-neon)]',
        className,
      )}
      {...rest}
    />
  )
}
