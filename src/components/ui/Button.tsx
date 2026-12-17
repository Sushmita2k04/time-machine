import type { ButtonHTMLAttributes } from 'react'
import { cx } from '../../lib/cx'
import { buttonClasses, type ButtonSize, type ButtonVariant } from './buttonStyles'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant
  size?: ButtonSize
  /** Marks a toggle button (like a selected speed preset) as on. */
  pressed?: boolean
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
      className={buttonClasses(
        variant,
        size,
        cx(
          'disabled:cursor-not-allowed disabled:opacity-50',
          // aria-pressed: styles use an attribute selector, so they win over the variant colors above.
          'aria-pressed:border-neon aria-pressed:bg-neon/20 aria-pressed:text-white aria-pressed:shadow-[0_0_14px_var(--color-neon)]',
          className,
        ),
      )}
      {...rest}
    />
  )
}
