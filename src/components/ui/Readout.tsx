import { useEffect, useRef, useState } from 'react'
import { useReducedMotion } from '../../hooks/useReducedMotion'
import { cx } from '../../lib/cx'
import { formatNumber } from '../../lib/format'
import { ScientificText } from './ScientificText'

type Tone = 'white' | 'neon' | 'pulse'

interface ReadoutProps {
  label: string
  value: number
  /** Text after the number, like "yr". */
  unit?: string
  format?: (value: number) => string
  tone?: Tone
  size?: 'md' | 'lg'
  /** How long the number takes to roll to a new value, in milliseconds. */
  duration?: number
}

const toneClasses: Record<Tone, string> = {
  white: 'text-white',
  neon: 'text-neon text-glow',
  pulse: 'text-pulse-soft text-glow',
}

function easeOutCubic(t: number): number {
  return 1 - (1 - t) ** 3
}

/** Rolls `display` toward `target` like a digital counter. Jumps straight there when motion is reduced. */
function useRollingNumber(target: number, duration: number, instant: boolean): number {
  const [display, setDisplay] = useState(target)
  const displayRef = useRef(target)

  useEffect(() => {
    const from = displayRef.current
    if (instant || !Number.isFinite(from) || !Number.isFinite(target) || from === target) {
      displayRef.current = target
      setDisplay(target)
      return
    }
    let frame = 0
    const start = performance.now()
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration)
      // Land exactly on the target: from + (target − from) can round to 0 when from is huge.
      const next = t < 1 ? from + (target - from) * easeOutCubic(t) : target
      displayRef.current = next
      setDisplay(next)
      if (t < 1) frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [target, duration, instant])

  return display
}

/** A big digital number with a small label, for results like "Earth clock: 21.3 yr". */
export function Readout({
  label,
  value,
  unit,
  format = formatNumber,
  tone = 'white',
  size = 'md',
  duration = 450,
}: ReadoutProps) {
  const reducedMotion = useReducedMotion()
  const display = useRollingNumber(value, duration, reducedMotion)

  return (
    <div>
      <div className="font-mono text-[0.7rem] uppercase tracking-[0.2em] text-dust">{label}</div>
      <div
        className={cx(
          'mt-1 font-mono tabular-nums leading-tight',
          size === 'lg' ? 'text-3xl sm:text-4xl' : 'text-xl sm:text-2xl',
          toneClasses[tone],
        )}
      >
        <ScientificText text={format(display)} />
        {unit && <span className="ml-1.5 text-[0.55em] text-dust">{unit}</span>}
      </div>
    </div>
  )
}
