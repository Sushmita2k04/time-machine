interface ClockDialProps {
  /** Seconds the clock has counted. The hand goes round once every 60 seconds. */
  seconds: number
  tone: 'neon' | 'pulse'
  /** True when the hand moves too fast to follow, so we draw a glowing blur instead of a hand. */
  blur?: boolean
}

const TICKS = Array.from({ length: 12 }, (_, i) => i)

const colors = {
  neon: { stroke: 'var(--color-neon)', soft: 'var(--color-neon-dim)' },
  pulse: { stroke: 'var(--color-pulse-soft)', soft: 'var(--color-pulse)' },
}

/** A round seconds dial in the HUD style. Purely visual: the numbers next to it carry the meaning. */
export function ClockDial({ seconds, tone, blur = false }: ClockDialProps) {
  const { stroke, soft } = colors[tone]
  const angle = ((seconds % 60) / 60) * 360

  return (
    <svg viewBox="0 0 100 100" className="size-28 shrink-0 sm:size-32" aria-hidden="true">
      <circle cx="50" cy="50" r="46" fill="var(--color-space)" stroke={soft} strokeWidth="1.5" />
      {TICKS.map((tick) => (
        <line
          key={tick}
          x1="50"
          y1="8"
          x2="50"
          y2={tick % 3 === 0 ? 15 : 12}
          stroke={stroke}
          strokeOpacity={tick % 3 === 0 ? 0.9 : 0.45}
          strokeWidth="1.5"
          transform={`rotate(${tick * 30} 50 50)`}
        />
      ))}
      {blur ? (
        <circle cx="50" cy="50" r="30" fill="none" stroke={stroke} strokeOpacity="0.55" strokeWidth="26" />
      ) : (
        <line
          x1="50"
          y1="50"
          x2="50"
          y2="14"
          stroke={stroke}
          strokeWidth="2.5"
          strokeLinecap="round"
          transform={`rotate(${angle} 50 50)`}
        />
      )}
      <circle cx="50" cy="50" r="3.5" fill={stroke} />
    </svg>
  )
}
