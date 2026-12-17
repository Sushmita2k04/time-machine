import { useState } from 'react'
import { useReducedMotion } from '../../hooks/useReducedMotion'
import { useTwinClocks } from '../../hooks/useTwinClocks'
import { formatDuration, formatLength, formatNumber } from '../../lib/format'
import {
  HEIGHT_SLIDER_MAX,
  heightFromSliderPosition,
  MAX_HEIGHT,
  MIN_HEIGHT,
  sliderPositionFromHeight,
} from '../../lib/heightScale'
import {
  dilationFactorAtHeight,
  heightForDilationFactor,
  INTERSTELLAR_MILLER_FACTOR,
  SAGITTARIUS_A_MASS_SOLAR,
  schwarzschildRadius,
  SECONDS_PER_HOUR,
  SECONDS_PER_YEAR,
  SOLAR_MASS,
} from '../../physics'
import { Button, HudPanel, Readout, Slider } from '../ui'
import { ClockDial } from './ClockDial'
import { HeightDiagram } from './HeightDiagram'

interface HeightPreset {
  id: string
  label: string
  /** Height above the event horizon, in horizon radii. */
  height: number
  note: string
}

const HEIGHT_PRESETS: readonly HeightPreset[] = [
  {
    id: 'far',
    label: 'Far away',
    height: MAX_HEIGHT,
    note: 'Out here gravity is weak and the clock keeps almost perfect time with Earth.',
  },
  {
    id: 'disk-edge',
    label: 'Disk inner edge',
    height: 2,
    note: 'Three horizon radii from the centre: the closest place gas can orbit steadily.',
  },
  {
    id: 'photon-ring',
    label: 'Photon ring',
    height: 0.5,
    note: 'Here gravity is so strong that light itself can circle the black hole.',
  },
  {
    id: 'interstellar',
    label: 'Interstellar',
    height: heightForDilationFactor(INTERSTELLAR_MILLER_FACTOR),
    note: "The film's famous slowdown: 1 hour here is 7 years on Earth.",
  },
  {
    id: 'edge',
    label: 'Hair from the edge',
    height: MIN_HEIGHT,
    note: 'Time nearly stops. Right at the edge it would stop completely, as seen from Earth.',
  },
]

const DIAGRAM_MARKERS = HEIGHT_PRESETS.filter((preset) => ['disk-edge', 'photon-ring'].includes(preset.id))
const DEFAULT_PRESET = HEIGHT_PRESETS[2]

/** Above this speed-up Earth's second hand moves too fast to see between updates, so it's drawn as a blur. */
const BLUR_FACTOR = 100

/** One horizon radius of Sagittarius A*, the black hole at the centre of our galaxy, in metres. */
const SAG_A_RADIUS_M = schwarzschildRadius(SAGITTARIUS_A_MASS_SOLAR * SOLAR_MASS)

function formatHeight(height: number): string {
  const value = height >= 0.01 ? formatNumber(height) : formatNumber(height, 2)
  return `${value} horizon ${height === 1 ? 'radius' : 'radii'}`
}

/**
 * "Drop a clock": move a clock toward a black hole and watch it fall behind a clock on Earth.
 * Uses the hovering-clock formula from the physics engine, measured from the horizon so it stays exact
 * a hair's width from the edge.
 */
export function DropClock() {
  const reducedMotion = useReducedMotion()
  const [height, setHeight] = useState(DEFAULT_PRESET.height)
  const [presetId, setPresetId] = useState<string | null>(DEFAULT_PRESET.id)
  const factor = dilationFactorAtHeight(height)
  const clocks = useTwinClocks(factor, reducedMotion)
  const preset = HEIGHT_PRESETS.find((p) => p.id === presetId)

  const pick = (picked: HeightPreset) => {
    setHeight(picked.height)
    setPresetId(picked.id)
  }

  return (
    <HudPanel title="Drop a clock" tone="pulse">
      <p className="max-w-3xl text-sm leading-relaxed text-dust">
        Lower a clock toward the black hole and keep one on Earth. The closer the clock gets to the edge, the
        slower it ticks compared with Earth.
      </p>

      <div className="mt-5">
        <HeightDiagram height={height} markers={DIAGRAM_MARKERS} />
      </div>

      <div className="mt-4 space-y-4">
        <Slider
          label="Clock height"
          value={sliderPositionFromHeight(height)}
          min={0}
          max={HEIGHT_SLIDER_MAX}
          step={1}
          onChange={(position) => {
            setHeight(heightFromSliderPosition(position))
            setPresetId(null)
          }}
          formatValue={() => formatHeight(height)}
          hint="Slide right to lower the clock. Each step brings it closer by the same ratio."
        />
        <div className="flex flex-wrap gap-2">
          {HEIGHT_PRESETS.map((item) => (
            <Button
              key={item.id}
              size="sm"
              variant="ghost"
              pressed={item.id === presetId}
              onClick={() => pick(item)}
            >
              {item.label}
            </Button>
          ))}
        </div>
        {preset && <p className="text-sm text-neon-bright">{preset.note}</p>}
      </div>

      <div className="mt-6 grid gap-5 sm:grid-cols-3">
        <Readout
          label="Time runs slower by"
          value={factor}
          format={(v) => `×${formatNumber(v)}`}
          tone="pulse"
        />
        <Readout
          label="1 hour at the clock ="
          value={SECONDS_PER_HOUR * factor}
          format={formatDuration}
          unit="on Earth"
          tone="neon"
        />
        <Readout
          label="1 year on Earth ="
          value={SECONDS_PER_YEAR / factor}
          format={formatDuration}
          unit="at the clock"
        />
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <div className="flex items-center gap-4 rounded-md border border-pulse/40 bg-space/60 p-4">
          <ClockDial seconds={clocks.near} tone="pulse" />
          <div>
            <p className="font-mono text-[0.7rem] uppercase tracking-[0.2em] text-dust">
              Near the black hole
            </p>
            <p className="mt-1 font-mono text-xl text-pulse-soft tabular-nums">
              {formatDuration(clocks.near)}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-4 rounded-md border border-neon-dim bg-space/60 p-4">
          <ClockDial seconds={clocks.earth} tone="neon" blur={factor > BLUR_FACTOR} />
          <div>
            <p className="font-mono text-[0.7rem] uppercase tracking-[0.2em] text-dust">On Earth</p>
            <p className="mt-1 font-mono text-xl text-neon tabular-nums">{formatDuration(clocks.earth)}</p>
            {factor > BLUR_FACTOR && <p className="mt-1 text-xs text-dust">Spinning too fast to see.</p>}
          </div>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-start justify-between gap-4">
        <p className="max-w-2xl text-xs leading-relaxed text-dust">
          For Sagittarius A*, the black hole at the centre of our galaxy, this clock would hover{' '}
          <span className="text-starlight">{formatLength(height * SAG_A_RADIUS_M)}</span> above the edge. The
          clock holds itself still with very strong rockets. In the film, Miller's planet orbits a
          fast-spinning black hole instead, but the slowdown works the same way.
        </p>
        <Button size="sm" variant="ghost" onClick={clocks.reset}>
          Restart clocks
        </Button>
      </div>
    </HudPanel>
  )
}
