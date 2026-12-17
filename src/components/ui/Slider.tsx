import { useId, type CSSProperties } from 'react'
import { spokenScientific } from '../../lib/scientific'
import { ScientificText } from './ScientificText'

interface SliderProps {
  label: string
  value: number
  min: number
  max: number
  step?: number
  onChange: (value: number) => void
  /** Turns the raw value into the text shown next to the slider, like "99.0% c". */
  formatValue?: (value: number) => string
  /** Optional small text under the slider. */
  hint?: string
}

/** A labelled neon range slider that shows its value and reads it out to screen readers. */
export function Slider({ label, value, min, max, step = 1, onChange, formatValue, hint }: SliderProps) {
  const id = useId()
  const hintId = `${id}-hint`
  const shown = formatValue ? formatValue(value) : String(value)
  const fill = max > min ? ((value - min) / (max - min)) * 100 : 0

  return (
    <div>
      <div className="mb-1 flex items-baseline justify-between gap-4">
        <label htmlFor={id} className="font-mono text-xs uppercase tracking-[0.2em] text-neon">
          {label}
        </label>
        {/* Hidden from screen readers: the slider already reads this value out through aria-valuetext. */}
        <output htmlFor={id} aria-hidden="true" className="font-mono text-sm text-white tabular-nums">
          <ScientificText text={shown} />
        </output>
      </div>
      <input
        id={id}
        type="range"
        className="hud-range"
        min={min}
        max={max}
        step={step}
        value={value}
        aria-valuetext={spokenScientific(shown)}
        aria-describedby={hint ? hintId : undefined}
        style={{ '--fill': `${fill}%` } as CSSProperties}
        onChange={(event) => onChange(Number(event.target.value))}
      />
      {hint && (
        <p id={hintId} className="mt-1 text-xs text-dust">
          {hint}
        </p>
      )}
    </div>
  )
}
