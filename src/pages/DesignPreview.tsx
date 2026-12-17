import { useState } from 'react'
import { Button, HudPanel, Readout, Slider } from '../components/ui'
import { arrivalYear, earthTimeFromShipTime, lorentzFactor, SPEED_PRESETS } from '../physics'

const swatches = [
  { name: 'Space', className: 'bg-space' },
  { name: 'Panel', className: 'bg-panel' },
  { name: 'Neon', className: 'bg-neon' },
  { name: 'Neon dim', className: 'bg-neon-dim' },
  { name: 'Pulse', className: 'bg-pulse' },
  { name: 'Pulse soft', className: 'bg-pulse-soft' },
  { name: 'Starlight', className: 'bg-starlight' },
  { name: 'Dust', className: 'bg-dust' },
  { name: 'Flare', className: 'bg-flare' },
]

const START_YEAR = 2026
const fastPresets = SPEED_PRESETS.filter((preset) => !preset.real)

/** A page that shows every design part together, for checking the look. Only available in development. */
export default function DesignPreview() {
  const [speedPercent, setSpeedPercent] = useState(99)
  const [shipYears, setShipYears] = useState(3)
  const beta = speedPercent / 100
  const earthYears = earthTimeFromShipTime(shipYears, beta)

  return (
    <div className="mx-auto max-w-5xl space-y-10 px-5 py-12">
      <header>
        <p className="font-mono text-xs uppercase tracking-[0.3em] text-pulse">Design system</p>
        <h1 className="mt-2 font-display text-3xl font-bold uppercase tracking-wider text-white sm:text-5xl">
          Jump into the future
        </h1>
        <p className="mt-3 max-w-2xl text-dust">
          Body text uses Inter. Headings use Orbitron. Numbers and labels use JetBrains Mono, so digits line
          up like a ship's computer.
        </p>
      </header>

      <HudPanel title="Colors">
        <ul className="grid grid-cols-3 gap-3 sm:grid-cols-5 lg:grid-cols-9">
          {swatches.map((swatch) => (
            <li key={swatch.name} className="text-center">
              <div className={`h-12 rounded-md border border-white/10 ${swatch.className}`} />
              <span className="mt-1 block font-mono text-[0.65rem] text-dust">{swatch.name}</span>
            </li>
          ))}
        </ul>
      </HudPanel>

      <HudPanel title="Buttons">
        <div className="flex flex-wrap items-center gap-3">
          <Button size="lg">Launch</Button>
          <Button>Primary</Button>
          <Button variant="ghost">Ghost</Button>
          <Button size="sm" variant="ghost">
            Small
          </Button>
          <Button disabled>Disabled</Button>
        </div>
      </HudPanel>

      <div className="grid gap-5 md:grid-cols-[1.3fr_1fr]">
        <HudPanel title="Controls">
          <div className="space-y-5">
            <Slider
              label="Velocity"
              value={speedPercent}
              min={10}
              max={99.9}
              step={0.1}
              onChange={setSpeedPercent}
              formatValue={(value) => `${value.toFixed(1)}% c`}
              hint="Percent of light speed. Light speed itself is not allowed."
            />
            <Slider
              label="Ship time"
              value={shipYears}
              min={1}
              max={20}
              onChange={setShipYears}
              formatValue={(value) => `${value} yr`}
            />
            <div className="flex flex-wrap gap-2">
              {fastPresets.map((preset) => (
                <Button
                  key={preset.id}
                  size="sm"
                  variant="ghost"
                  pressed={Math.abs(preset.beta * 100 - speedPercent) < 0.05}
                  onClick={() => setSpeedPercent(Number((preset.beta * 100).toFixed(1)))}
                >
                  {preset.label}
                </Button>
              ))}
            </div>
          </div>
        </HudPanel>

        <HudPanel title="Readouts" tone="pulse">
          <div className="grid grid-cols-2 gap-5">
            <Readout label="Your clock" value={shipYears} unit="yr" />
            <Readout label="Earth clock" value={earthYears} unit="yr" tone="neon" />
            <Readout
              label="Arrival year"
              value={arrivalYear(START_YEAR, earthYears)}
              format={(value) => String(Math.round(value))}
              tone="pulse"
            />
            <Readout label="Time stretch" value={lorentzFactor(beta)} unit="×" />
          </div>
        </HudPanel>
      </div>

      <HudPanel title="Big readout" tone="pulse">
        <Readout label="Years passed on Earth" value={earthYears} unit="years" tone="neon" size="lg" />
      </HudPanel>
    </div>
  )
}
