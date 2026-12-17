import type { ReactNode } from 'react'
import { formatSpeed } from '../../lib/format'
import { betaFromSliderPosition, SLIDER_MAX, sliderPositionFromBeta } from '../../lib/speedScale'
import { SPEED_PRESETS, type SpeedPreset } from '../../physics'
import { Button, Slider } from '../ui'

const REAL_PRESETS = SPEED_PRESETS.filter((preset) => preset.real)
const FUTURE_PRESETS = SPEED_PRESETS.filter((preset) => !preset.real)
const FASTEST_REAL = REAL_PRESETS[REAL_PRESETS.length - 1]

const TOO_FAST_NOTE = `No ship can go this fast yet. The fastest machine ever built, the ${FASTEST_REAL.label}, reached ${formatSpeed(FASTEST_REAL.beta)}.`
const REAL_SPEED_NOTE = 'A speed people really reach today. The effect is tiny, but clocks can measure it.'

/** The extra line under the controls: a warning for impossible speeds, or a hint for a real custom speed. */
function speedNote(tooFastForToday: boolean, isPreset: boolean): string | null {
  if (tooFastForToday) return TOO_FAST_NOTE
  return isPreset ? null : REAL_SPEED_NOTE
}

function PresetGroup({
  title,
  presets,
  activeId,
  onPick,
}: {
  title: string
  presets: readonly SpeedPreset[]
  activeId: string | null
  onPick: (preset: SpeedPreset) => void
}) {
  return (
    <div>
      <h3 className="mb-2 font-mono text-[0.7rem] uppercase tracking-[0.2em] text-dust">{title}</h3>
      <div className="flex flex-wrap gap-2">
        {presets.map((preset) => (
          <Button
            key={preset.id}
            size="sm"
            variant="ghost"
            pressed={preset.id === activeId}
            onClick={() => onPick(preset)}
          >
            {preset.label}
          </Button>
        ))}
      </div>
    </div>
  )
}

interface SpeedControlsProps {
  beta: number
  /** The picked speed button, or null after the slider moved. */
  presetId: string | null
  onChange: (beta: number, presetId: string | null) => void
  /** Lowest slider position. Pages that divide by the speed use 1, so the slider can't reach 0. */
  minPosition?: number
  /** More controls to show right under the speed slider. */
  children?: ReactNode
}

/**
 * The speed part of the flight controls, shared by the calculator and the trip planner: the "nines"
 * velocity slider, real and future speed buttons, and a note that warns when no ship can go that fast.
 */
export function SpeedControls({ beta, presetId, onChange, minPosition = 0, children }: SpeedControlsProps) {
  const preset = SPEED_PRESETS.find((p) => p.id === presetId)
  const tooFastForToday = beta > FASTEST_REAL.beta
  const pick = (picked: SpeedPreset) => onChange(picked.beta, picked.id)

  return (
    <div className="space-y-6">
      <Slider
        label="Velocity"
        value={sliderPositionFromBeta(beta)}
        min={minPosition}
        max={SLIDER_MAX}
        step={1}
        onChange={(position) => onChange(betaFromSliderPosition(position), null)}
        formatValue={() => formatSpeed(beta)}
        hint="Each quarter of the slider adds a nine: 90%, 99%, 99.9%, 99.99% of light."
      />
      {children}
      <PresetGroup title="Real speeds" presets={REAL_PRESETS} activeId={presetId} onPick={pick} />
      <PresetGroup title="Future speeds" presets={FUTURE_PRESETS} activeId={presetId} onPick={pick} />
      <p role="status" className={tooFastForToday ? 'text-sm text-flare' : 'text-sm text-neon-bright'}>
        {[preset?.note, speedNote(tooFastForToday, Boolean(preset))].filter(Boolean).join(' ')}
      </p>
    </div>
  )
}
