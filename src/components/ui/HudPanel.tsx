import type { ReactNode } from 'react'
import { cx } from '../../lib/cx'

type Tone = 'neon' | 'pulse'

interface HudPanelProps {
  /** Small uppercase label shown at the top of the panel. */
  title?: string
  tone?: Tone
  className?: string
  children: ReactNode
}

const toneClasses: Record<Tone, { border: string; corner: string; title: string }> = {
  neon: { border: 'border-neon-dim', corner: 'border-neon', title: 'text-neon' },
  pulse: { border: 'border-pulse/50', corner: 'border-pulse', title: 'text-pulse-soft' },
}

const corners = [
  'left-0 top-0 border-l-2 border-t-2',
  'right-0 top-0 border-r-2 border-t-2',
  'bottom-0 left-0 border-b-2 border-l-2',
  'bottom-0 right-0 border-b-2 border-r-2',
]

/** A dark see-through panel with glowing corner brackets, like a spaceship screen. */
export function HudPanel({ title, tone = 'neon', className, children }: HudPanelProps) {
  const colors = toneClasses[tone]
  return (
    <section
      className={cx(
        'relative rounded-md border bg-panel/80 p-4 backdrop-blur-sm sm:p-5',
        colors.border,
        className,
      )}
    >
      {corners.map((position) => (
        <span
          key={position}
          aria-hidden="true"
          className={cx('pointer-events-none absolute size-3', position, colors.corner)}
        />
      ))}
      {title && (
        <h2 className={cx('mb-3 font-mono text-xs uppercase tracking-[0.2em]', colors.title)}>{title}</h2>
      )}
      {children}
    </section>
  )
}
