import { SPEED_OF_LIGHT, WORLD_ENERGY_PER_YEAR } from './constants'
import { lorentzFactor, lorentzFactorMinusOne } from './relativity'

export interface TripResult {
  /** Years that pass on Earth during the one-way trip. */
  earthYears: number
  /** Years the traveller feels during the one-way trip. */
  shipYears: number
  /** Kinetic energy needed to reach the cruise speed, in joules. */
  energyJoules: number
  /** That energy as years of the whole world's energy use. */
  worldEnergyYears: number
}

/**
 * Energy needed to bring a ship of `massKg` up to speed: (gamma − 1) · m · c².
 * This is the bare minimum. A real rocket also has to push its fuel, so it needs much more.
 */
export function kineticEnergy(massKg: number, beta: number): number {
  if (!Number.isFinite(massKg) || massKg < 0) {
    throw new RangeError(`Mass must be a number of at least 0, got ${massKg}`)
  }
  return lorentzFactorMinusOne(beta) * massKg * SPEED_OF_LIGHT * SPEED_OF_LIGHT
}

/**
 * A one-way trip at a steady speed. To keep it simple, the ship is already at full speed at the start
 * and stops instantly at the end (no time spent speeding up or slowing down).
 */
export function planTrip(distanceLy: number, beta: number, shipMassKg: number): TripResult {
  if (!Number.isFinite(distanceLy) || distanceLy < 0) {
    throw new RangeError(`Distance must be a number of at least 0, got ${distanceLy}`)
  }
  if (beta <= 0) {
    throw new RangeError(`Speed must be above 0 to go anywhere, got ${beta}`)
  }
  const earthYears = distanceLy / beta
  const shipYears = earthYears / lorentzFactor(beta)
  const energyJoules = kineticEnergy(shipMassKg, beta)
  return {
    earthYears,
    shipYears,
    energyJoules,
    worldEnergyYears: energyJoules / WORLD_ENERGY_PER_YEAR,
  }
}
