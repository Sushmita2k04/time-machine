import { useState } from 'react'
import { Link } from 'react-router'
import { ClockCurve } from '../components/charts/ClockCurve'
import { SpeedControls } from '../components/speed/SpeedControls'
import { HudPanel, Readout, Slider } from '../components/ui'
import { formatDuration, formatNumber, formatSpeed, formatStretch } from '../lib/format'
import {
  arrivalYear,
  earthTimeFromShipTime,
  lorentzFactorMinusOne,
  SECONDS_PER_YEAR,
  SPEED_PRESETS,
  timeGained,
} from '../physics'

const START_YEAR = new Date().getFullYear()
const DEFAULT_PRESET = SPEED_PRESETS.find((preset) => preset.id === 'ninety-nine')!
function years(value: number): string {
  return value === 1 ? '1 year' : `${formatNumber(value)} years`
}

export default function Calculator() {
  const [beta, setBeta] = useState(DEFAULT_PRESET.beta)
  const [presetId, setPresetId] = useState<string | null>(DEFAULT_PRESET.id)
  const [shipYears, setShipYears] = useState(3)

  const earthYears = earthTimeFromShipTime(shipYears, beta)
  const gainedSeconds = timeGained(shipYears * SECONDS_PER_YEAR, beta)
  const stretchMinusOne = lorentzFactorMinusOne(beta)
  const homeYear = arrivalYear(START_YEAR, earthYears)

  const changeSpeed = (nextBeta: number, nextPresetId: string | null) => {
    setBeta(nextBeta)
    setPresetId(nextPresetId)
  }

  return (
    <div className="mx-auto max-w-6xl px-5 py-10 sm:py-14">
      <header className="max-w-3xl">
        <p className="font-mono text-xs uppercase tracking-[0.3em] text-pulse">Speed time travel</p>
        <h1 className="mt-2 font-display text-3xl font-bold uppercase tracking-wider text-white sm:text-5xl">
          How far into the future?
        </h1>
        <p className="mt-4 text-dust">
          Pick a speed and how long your trip feels to you. The faster you go, the slower your clock ticks, so
          more time passes on Earth while you're away.
        </p>
      </header>

      <div className="mt-10 grid gap-5 lg:grid-cols-[1.15fr_1fr]">
        <HudPanel title="Flight controls">
          <SpeedControls beta={beta} presetId={presetId} onChange={changeSpeed}>
            <Slider
              label="Your trip"
              value={shipYears}
              min={1}
              max={50}
              step={1}
              onChange={setShipYears}
              formatValue={years}
              hint="How long the trip feels to you, on the ship's clock."
            />
          </SpeedControls>
        </HudPanel>

        <HudPanel title="Results" tone="pulse">
          <div className="grid grid-cols-2 gap-x-5 gap-y-6">
            <Readout label="Your clock" value={shipYears} format={years} />
            <Readout label="Earth clock" value={earthYears} format={years} tone="neon" />
            <Readout label="Time gained" value={gainedSeconds} format={formatDuration} tone="pulse" />
            <Readout
              label="Arrival year"
              value={homeYear}
              format={(value) => String(Math.round(value))}
              tone="pulse"
            />
            <div className="col-span-2">
              <Readout
                label="Time stretch"
                value={stretchMinusOne}
                format={(value) => `×${formatStretch(1 + value, value)}`}
              />
            </div>
          </div>
          <p className="mt-6 border-t border-pulse/30 pt-4 text-sm leading-relaxed text-starlight">
            You travel for <strong className="font-medium text-white">{years(shipYears)}</strong> at{' '}
            <strong className="font-medium text-white">{formatSpeed(beta)}</strong>. When you get home,{' '}
            <strong className="font-medium text-neon">{years(earthYears)}</strong> have passed on Earth and
            it's <strong className="font-medium text-pulse-soft">{homeYear}</strong>.
          </p>
        </HudPanel>
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-[1.6fr_1fr]">
        <HudPanel title="Clock speed vs your speed">
          <ClockCurve beta={beta} />
        </HudPanel>

        <HudPanel title="How it works" tone="pulse">
          <div className="space-y-3 text-sm leading-relaxed text-dust">
            <p>
              Einstein showed that a moving clock ticks slower. The time stretch, called{' '}
              <span className="text-starlight">gamma</span>, tells you by how much:
            </p>
            <p className="rounded-md bg-space/70 px-3 py-2 text-center font-mono text-neon-bright">
              γ = 1 / √(1 − v²/c²)
            </p>
            <p>
              Earth time = your time × γ. At everyday speeds γ is almost exactly 1, so nobody notices. Near
              light speed it shoots up.
            </p>
            <p>
              This is not just theory. Astronauts and GPS satellites really do drift by tiny amounts.{' '}
              <Link to="/science" className="text-neon underline underline-offset-4 hover:text-neon-bright">
                See the proof
              </Link>
            </p>
          </div>
        </HudPanel>
      </div>
    </div>
  )
}
