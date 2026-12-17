import { GRAVITATIONAL_CONSTANT, SECONDS_PER_HOUR, SECONDS_PER_YEAR, SPEED_OF_LIGHT } from './constants'

/**
 * Gravity time dilation (general relativity, Schwarzschild black hole: no spin, no charge).
 *
 * A clock hovering at distance r from the centre ticks at rate √(1 − rs / r) compared with a clock
 * far away, where rs is the Schwarzschild radius (the edge of the black hole, the event horizon).
 * The same formula works for the Earth, where the effect is tiny.
 */

/**
 * How much faster Earth's clock runs than the clock near the black hole in the movie Interstellar:
 * 1 hour on Miller's planet is 7 years on Earth.
 */
export const INTERSTELLAR_MILLER_FACTOR = (7 * SECONDS_PER_YEAR) / SECONDS_PER_HOUR

function assertPositive(value: number, name: string): void {
  if (!Number.isFinite(value) || value <= 0) {
    throw new RangeError(`${name} must be a number above 0, got ${value}`)
  }
}

function assertOutsideHorizon(radius: number, schwarzschildRadius: number): void {
  assertPositive(schwarzschildRadius, 'Schwarzschild radius')
  if (!Number.isFinite(radius) || radius <= schwarzschildRadius) {
    throw new RangeError(
      `The clock must stay outside the event horizon (radius above ${schwarzschildRadius}), got ${radius}`,
    )
  }
}

/** The size of the event horizon for a mass in kilograms, in metres: rs = 2GM / c². */
export function schwarzschildRadius(massKg: number): number {
  assertPositive(massKg, 'Mass')
  return (2 * GRAVITATIONAL_CONSTANT * massKg) / (SPEED_OF_LIGHT * SPEED_OF_LIGHT)
}

/**
 * How fast a hovering clock ticks compared with a clock far away: 1 is normal speed, 0.5 is half speed.
 * Radius is measured from the centre, in the same unit as the Schwarzschild radius.
 */
export function clockRate(radius: number, schwarzschildRadius: number): number {
  assertOutsideHorizon(radius, schwarzschildRadius)
  return Math.sqrt(1 - schwarzschildRadius / radius)
}

/**
 * 1 − clockRate, worked out so it stays accurate when the effect is tiny (like on Earth).
 * Uses 1 − √(1 − x) = x / (1 + √(1 − x)).
 */
export function clockSlowdown(radius: number, schwarzschildRadius: number): number {
  assertOutsideHorizon(radius, schwarzschildRadius)
  const x = schwarzschildRadius / radius
  return x / (1 + Math.sqrt(1 - x))
}

/** How many seconds pass far away for each second on the hovering clock. */
export function gravityDilationFactor(radius: number, schwarzschildRadius: number): number {
  return 1 / clockRate(radius, schwarzschildRadius)
}

/**
 * Where a clock must hover so that far-away time runs `factor` times faster.
 * This is the inverse of gravityDilationFactor. Returns a radius in the unit of the Schwarzschild radius.
 */
export function radiusForDilationFactor(factor: number, schwarzschildRadius: number): number {
  assertPositive(schwarzschildRadius, 'Schwarzschild radius')
  if (!Number.isFinite(factor) || factor < 1) {
    throw new RangeError(`Factor must be at least 1, got ${factor}`)
  }
  return schwarzschildRadius / (1 - 1 / (factor * factor))
}

/**
 * Dilation factor for a clock hovering `height` above the event horizon, where height is measured in
 * Schwarzschild radii (height 1 means one horizon size above the edge). Measuring from the edge keeps
 * the answer accurate very close to the horizon, where r and rs are almost the same number.
 * Uses rate = √(h / (1 + h)).
 */
export function dilationFactorAtHeight(height: number): number {
  assertPositive(height, 'Height above the horizon')
  return Math.sqrt((1 + height) / height)
}

/** The height above the horizon, in Schwarzschild radii, that gives a dilation factor. Inverse of the above. */
export function heightForDilationFactor(factor: number): number {
  if (!Number.isFinite(factor) || factor <= 1) {
    throw new RangeError(`Factor must be above 1, got ${factor}`)
  }
  return 1 / (factor * factor - 1)
}

/**
 * The difference in tick speed between two hovering clocks around the same mass.
 * Positive means the clock at `radiusB` runs faster than the clock at `radiusA`.
 */
export function rateDifference(radiusA: number, radiusB: number, schwarzschildRadius: number): number {
  return clockSlowdown(radiusA, schwarzschildRadius) - clockSlowdown(radiusB, schwarzschildRadius)
}
