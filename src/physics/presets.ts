import { SPEED_OF_LIGHT } from './constants'

export interface SpeedPreset {
  id: string
  label: string
  /** Fraction of light speed. */
  beta: number
  /** True for speeds that people or machines really reach today. */
  real: boolean
  note: string
}

function fromKmPerSecond(kmPerSecond: number): number {
  return (kmPerSecond * 1000) / SPEED_OF_LIGHT
}

function fromKmPerHour(kmPerHour: number): number {
  return kmPerHour / 3.6 / SPEED_OF_LIGHT
}

/** Speed buttons for the calculator, slowest first. */
export const SPEED_PRESETS: readonly SpeedPreset[] = [
  { id: 'walking', label: 'Walking', beta: fromKmPerHour(5), real: true, note: '5 km/h' },
  { id: 'car', label: 'Car on a highway', beta: fromKmPerHour(100), real: true, note: '100 km/h' },
  { id: 'airliner', label: 'Passenger plane', beta: fromKmPerHour(900), real: true, note: '900 km/h' },
  {
    id: 'gps',
    label: 'GPS satellite',
    beta: fromKmPerSecond(3.874),
    real: true,
    note: '3.9 km/s. GPS clocks are corrected for this every day.',
  },
  {
    id: 'iss',
    label: 'Space station (ISS)',
    beta: fromKmPerSecond(7.66),
    real: true,
    note: '7.66 km/s, once around the Earth every 90 minutes.',
  },
  {
    id: 'voyager-1',
    label: 'Voyager 1',
    beta: fromKmPerSecond(17),
    real: true,
    note: '17 km/s. The farthest human-made object.',
  },
  {
    id: 'parker-solar-probe',
    label: 'Parker Solar Probe',
    beta: fromKmPerSecond(191.7),
    real: true,
    note: '191.7 km/s at its closest pass by the Sun. The fastest object ever built.',
  },
  { id: 'half-light', label: '50% of light', beta: 0.5, real: false, note: 'Far beyond any rocket today.' },
  {
    id: 'ninety',
    label: '90% of light',
    beta: 0.9,
    real: false,
    note: 'About 2.3 Earth years per ship year.',
  },
  {
    id: 'ninety-nine',
    label: '99% of light',
    beta: 0.99,
    real: false,
    note: 'About 7 Earth years per ship year.',
  },
  {
    id: 'three-nines',
    label: '99.9% of light',
    beta: 0.999,
    real: false,
    note: 'About 22 Earth years per ship year.',
  },
]

/** A speed preset by id. Throws for an unknown id, since ids are fixed in the code above. */
export function findSpeedPreset(id: string): SpeedPreset {
  const preset = SPEED_PRESETS.find((p) => p.id === id)
  if (!preset) throw new RangeError(`No speed preset called "${id}"`)
  return preset
}
