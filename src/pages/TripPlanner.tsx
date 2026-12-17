import { useState } from 'react'
import { SpeedControls } from '../components/speed/SpeedControls'
import { JourneyMap } from '../components/trip/JourneyMap'
import { Button, HudPanel, Readout } from '../components/ui'
import { cx } from '../lib/cx'
import { formatDuration, formatLightDistance, formatNumber, formatSpeed, formatYear } from '../lib/format'
import {
  arrivalYear,
  DESTINATIONS,
  findDestination,
  planTrip,
  SECONDS_PER_YEAR,
  SHIPS,
  SPEED_PRESETS,
  type Ship,
} from '../physics'

const START_YEAR = new Date().getFullYear()
const DEFAULT_DESTINATION = findDestination('proxima-centauri')!
const DEFAULT_SPEED = SPEED_PRESETS.find((preset) => preset.id === 'ninety-nine')!
const DEFAULT_SHIP = SHIPS.find((ship) => ship.id === 'crew')!

/** A trip length given in years, in the friendliest unit. */
function tripTime(years: number): string {
  return formatDuration(years * SECONDS_PER_YEAR)
}

function ShipPicker({ shipId, onPick }: { shipId: string; onPick: (ship: Ship) => void }) {
  return (
    <div>
      <h3 className="mb-2 font-mono text-[0.7rem] uppercase tracking-[0.2em] text-dust">Ship size</h3>
      <div className="flex flex-wrap gap-2">
        {SHIPS.map((ship) => (
          <Button
            key={ship.id}
            size="sm"
            variant="ghost"
            pressed={ship.id === shipId}
            onClick={() => onPick(ship)}
          >
            {ship.label}
          </Button>
        ))}
      </div>
    </div>
  )
}

/** Two bars that compare how long the trip feels on the ship with how long it takes on Earth. */
function ClockBars({ shipYears, earthYears }: { shipYears: number; earthYears: number }) {
  const shipShare = earthYears > 0 ? Math.max(shipYears / earthYears, 0.004) : 1
  const rows = [
    { label: 'Your clock', value: tripTime(shipYears), share: shipShare, bar: 'bg-pulse-soft' },
    { label: 'Earth clock', value: tripTime(earthYears), share: 1, bar: 'bg-neon' },
  ]
  return (
    <div className="space-y-3" aria-hidden="true">
      {rows.map((row) => (
        <div key={row.label}>
          <div className="mb-1 flex justify-between font-mono text-[0.7rem] uppercase tracking-[0.2em] text-dust">
            <span>{row.label}</span>
            <span>{row.value}</span>
          </div>
          <div className="h-2.5 rounded-full bg-space">
            <div
              className={cx('h-full rounded-full shadow-[0_0_10px_currentColor]', row.bar)}
              style={{ width: `${row.share * 100}%` }}
            />
          </div>
        </div>
      ))}
    </div>
  )
}

export default function TripPlanner() {
  const [destinationId, setDestinationId] = useState(DEFAULT_DESTINATION.id)
  const [beta, setBeta] = useState(DEFAULT_SPEED.beta)
  const [presetId, setPresetId] = useState<string | null>(DEFAULT_SPEED.id)
  const [shipId, setShipId] = useState(DEFAULT_SHIP.id)

  const destination = findDestination(destinationId) ?? DEFAULT_DESTINATION
  const ship = SHIPS.find((s) => s.id === shipId) ?? DEFAULT_SHIP
  const trip = planTrip(destination.distanceLy, beta, ship.massKg)
  const landingYear = arrivalYear(START_YEAR, trip.earthYears)
  // A radio message sent on landing still has to cross the whole distance at light speed.
  const newsYear = arrivalYear(START_YEAR, trip.earthYears + destination.distanceLy)

  const changeSpeed = (nextBeta: number, nextPresetId: string | null) => {
    setBeta(nextBeta)
    setPresetId(nextPresetId)
  }

  return (
    <div className="mx-auto max-w-6xl px-5 py-10 sm:py-14">
      <header className="max-w-3xl">
        <p className="font-mono text-xs uppercase tracking-[0.3em] text-pulse">Plan a journey</p>
        <h1 className="mt-2 font-display text-3xl font-bold uppercase tracking-wider text-white sm:text-5xl">
          Where do you want to go?
        </h1>
        <p className="mt-4 text-dust">
          Pick a place, a speed and a ship. See how long the trip feels to you, how long it takes on Earth,
          and how much energy it needs.
        </p>
      </header>

      <div className="mt-10 grid gap-5 lg:grid-cols-2">
        <HudPanel title="Destination">
          <div className="grid gap-2 sm:grid-cols-2">
            {DESTINATIONS.map((place) => (
              <button
                key={place.id}
                type="button"
                aria-pressed={place.id === destination.id}
                onClick={() => setDestinationId(place.id)}
                className="rounded-md border border-neon-dim px-3 py-2 text-left transition hover:border-neon aria-pressed:border-neon aria-pressed:bg-neon/15 aria-pressed:shadow-[0_0_14px_var(--color-neon)]"
              >
                <span className="block text-sm text-starlight">{place.name}</span>
                <span className="sr-only">,</span>{' '}
                <span className="block font-mono text-[0.7rem] text-dust">
                  {formatLightDistance(place.distanceLy)}
                </span>
              </button>
            ))}
          </div>
          <p className="mt-4 text-sm text-neon-bright">{destination.note}</p>
        </HudPanel>

        <HudPanel title="Flight controls">
          <SpeedControls beta={beta} presetId={presetId} onChange={changeSpeed} minPosition={1}>
            <div>
              <ShipPicker shipId={ship.id} onPick={(picked) => setShipId(picked.id)} />
              <p className="mt-2 text-xs text-dust">{ship.note}</p>
            </div>
          </SpeedControls>
        </HudPanel>
      </div>

      <div className="mt-5">
        <HudPanel title="Route">
          <JourneyMap destination={destination} />
        </HudPanel>
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-[1.3fr_1fr]">
        <HudPanel title="Trip results" tone="pulse">
          <div className="grid grid-cols-2 gap-x-5 gap-y-6">
            <Readout label="Trip for you" value={trip.shipYears} format={tripTime} />
            <Readout label="Trip on Earth" value={trip.earthYears} format={tripTime} tone="neon" />
            <Readout label="You land in" value={landingYear} format={formatYear} tone="pulse" />
            <Readout label="Earth hears in" value={newsYear} format={formatYear} />
            <Readout
              label="Energy needed"
              value={trip.energyJoules}
              format={formatNumber}
              unit="joules"
              tone="pulse"
            />
            <Readout
              label="All Earth's energy for"
              value={trip.worldEnergyYears * SECONDS_PER_YEAR}
              format={formatDuration}
            />
          </div>
          <div className="mt-6 border-t border-pulse/30 pt-5">
            <ClockBars shipYears={trip.shipYears} earthYears={trip.earthYears} />
          </div>
        </HudPanel>

        <HudPanel title="Your journey">
          <div className="space-y-3 text-sm leading-relaxed text-starlight">
            <p>
              You fly to <strong className="font-medium text-white">{destination.name}</strong> at{' '}
              <strong className="font-medium text-white">{formatSpeed(beta)}</strong>. The trip feels like{' '}
              <strong className="font-medium text-pulse-soft">{tripTime(trip.shipYears)}</strong> to you, but{' '}
              <strong className="font-medium text-neon">{tripTime(trip.earthYears)}</strong> pass on Earth.
              You land in <strong className="font-medium text-pulse-soft">{formatYear(landingYear)}</strong>.
            </p>
            <p>
              Your "we made it" message travels home at light speed and takes{' '}
              {tripTime(destination.distanceLy)}, so Earth hears the news in {formatYear(newsYear)}.
            </p>
            <p className="text-dust">
              Getting a {ship.label.toLowerCase()} up to speed takes as much energy as the whole world uses in{' '}
              {formatDuration(trip.worldEnergyYears * SECONDS_PER_YEAR)}. That's the bare minimum: a real
              rocket also has to push its own fuel, and slowing down at the end costs at least as much again.
              To keep the maths simple, the ship goes full speed the whole way.
            </p>
          </div>
        </HudPanel>
      </div>
    </div>
  )
}
