import { SPEED_OF_LIGHT } from './constants'

/**
 * Speed time dilation (special relativity).
 *
 * Speeds are given as beta, the fraction of light speed: 0.9 means 90% of light speed.
 * A moving clock runs slower by the Lorentz factor gamma = 1 / √(1 − beta²).
 */

function assertBeta(beta: number): void {
  if (!Number.isFinite(beta) || beta < 0 || beta >= 1) {
    throw new RangeError(`Speed must be at least 0 and below light speed (beta in [0, 1)), got ${beta}`)
  }
}

function assertDuration(value: number, name: string): void {
  if (!Number.isFinite(value) || value < 0) {
    throw new RangeError(`${name} must be a number of at least 0, got ${value}`)
  }
}

/** Turns a speed in metres per second into a fraction of light speed. */
export function betaFromSpeed(metresPerSecond: number): number {
  const beta = metresPerSecond / SPEED_OF_LIGHT
  assertBeta(beta)
  return beta
}

/** The Lorentz factor: how many seconds pass on Earth for each second on the moving ship. */
export function lorentzFactor(beta: number): number {
  assertBeta(beta)
  return 1 / Math.sqrt(1 - beta * beta)
}

/**
 * gamma − 1, worked out so it stays accurate at everyday speeds.
 * At walking speed gamma is 1.000000000000000012, which a normal number rounds to exactly 1.
 * Using gamma − 1 = beta² / (s · (1 + s)) with s = √(1 − beta²) keeps the tiny part.
 */
export function lorentzFactorMinusOne(beta: number): number {
  assertBeta(beta)
  const s = Math.sqrt(1 - beta * beta)
  return (beta * beta) / (s * (1 + s))
}

/** Time that passes on Earth while the traveller feels `shipTime` (same unit in and out). */
export function earthTimeFromShipTime(shipTime: number, beta: number): number {
  assertDuration(shipTime, 'Ship time')
  return shipTime * lorentzFactor(beta)
}

/** Time the traveller feels while `earthTime` passes on Earth (same unit in and out). */
export function shipTimeFromEarthTime(earthTime: number, beta: number): number {
  assertDuration(earthTime, 'Earth time')
  return earthTime / lorentzFactor(beta)
}

/**
 * How much further Earth's clock moves than the traveller's, in the unit given.
 * This is the "jump into the future". It stays accurate even for tiny speeds like a plane.
 */
export function timeGained(shipTime: number, beta: number): number {
  assertDuration(shipTime, 'Ship time')
  return shipTime * lorentzFactorMinusOne(beta)
}

/** The calendar year you arrive back in, after `earthYears` have passed on Earth. */
export function arrivalYear(startYear: number, earthYears: number): number {
  assertDuration(earthYears, 'Earth years')
  return Math.floor(startYear + earthYears)
}
