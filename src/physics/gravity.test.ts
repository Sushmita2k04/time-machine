import { describe, expect, it } from 'vitest'
import {
  EARTH_GM,
  EARTH_RADIUS,
  SECONDS_PER_DAY,
  SECONDS_PER_HOUR,
  SECONDS_PER_YEAR,
  SOLAR_MASS,
  SPEED_OF_LIGHT,
} from './constants'
import {
  INTERSTELLAR_MILLER_FACTOR,
  clockRate,
  clockSlowdown,
  dilationFactorAtHeight,
  gravityDilationFactor,
  heightForDilationFactor,
  radiusForDilationFactor,
  rateDifference,
  schwarzschildRadius,
} from './gravity'
import { SPEED_PRESETS } from './presets'
import { timeGained } from './relativity'

function expectRelative(actual: number, expected: number, tolerance: number) {
  expect(Math.abs(actual - expected) / Math.abs(expected)).toBeLessThan(tolerance)
}

/** Radius of a GPS satellite orbit, from the centre of the Earth, in metres. */
const GPS_ORBIT_RADIUS = 26_561_750

describe('schwarzschildRadius', () => {
  it('is about 2.95 km for the Sun', () => {
    const rs = schwarzschildRadius(SOLAR_MASS)
    expect(rs).toBeGreaterThan(2950)
    expect(rs).toBeLessThan(2956)
  })

  it('rejects zero or negative mass', () => {
    expect(() => schwarzschildRadius(0)).toThrow(RangeError)
    expect(() => schwarzschildRadius(-1)).toThrow(RangeError)
  })
})

describe('clockRate', () => {
  it('ticks at about 71% speed at twice the horizon radius', () => {
    expect(clockRate(2, 1)).toBeCloseTo(Math.SQRT1_2, 12)
    expect(gravityDilationFactor(4, 1)).toBeCloseTo(1 / Math.sqrt(0.75), 12)
  })

  it('agrees with clockSlowdown', () => {
    expect(1 - clockRate(3, 1)).toBeCloseTo(clockSlowdown(3, 1), 12)
  })

  it('refuses a clock at or inside the event horizon', () => {
    expect(() => clockRate(1, 1)).toThrow(RangeError)
    expect(() => clockRate(0.5, 1)).toThrow(RangeError)
  })
})

describe('Interstellar: 1 hour = 7 years', () => {
  it('has a factor of exactly 61,362 (the hours in 7 years)', () => {
    expect((SECONDS_PER_HOUR * INTERSTELLAR_MILLER_FACTOR) / SECONDS_PER_YEAR).toBeCloseTo(7, 10)
    expect(INTERSTELLAR_MILLER_FACTOR).toBeCloseTo(61_362, 6)
  })

  it('finds the height above the horizon that gives that factor, and back again', () => {
    const height = heightForDilationFactor(INTERSTELLAR_MILLER_FACTOR)
    expect(height).toBeGreaterThan(0)
    expect(height).toBeLessThan(1e-9)
    expectRelative(dilationFactorAtHeight(height), INTERSTELLAR_MILLER_FACTOR, 1e-12)
  })

  it('agrees with the centre-based radius formula', () => {
    const radius = radiusForDilationFactor(INTERSTELLAR_MILLER_FACTOR, 1)
    expectRelative(gravityDilationFactor(radius, 1), INTERSTELLAR_MILLER_FACTOR, 1e-5)
  })
})

describe('height helpers', () => {
  it('match the centre-based formula far from the horizon', () => {
    expect(dilationFactorAtHeight(1)).toBeCloseTo(gravityDilationFactor(2, 1), 12)
  })

  it('reject bad input', () => {
    expect(() => dilationFactorAtHeight(0)).toThrow(RangeError)
    expect(() => heightForDilationFactor(1)).toThrow(RangeError)
    expect(() => radiusForDilationFactor(0.5, 1)).toThrow(RangeError)
  })
})

describe('GPS satellites', () => {
  const earthRs = (2 * EARTH_GM) / (SPEED_OF_LIGHT * SPEED_OF_LIGHT)

  it('run about 45.7 microseconds a day fast because gravity is weaker up there', () => {
    const microseconds = rateDifference(EARTH_RADIUS, GPS_ORBIT_RADIUS, earthRs) * SECONDS_PER_DAY * 1e6
    expect(microseconds).toBeCloseTo(45.7, 1)
  })

  it('end up about 38 microseconds a day fast once speed is counted too', () => {
    const gps = SPEED_PRESETS.find((p) => p.id === 'gps')!
    const gravityGain = rateDifference(EARTH_RADIUS, GPS_ORBIT_RADIUS, earthRs) * SECONDS_PER_DAY
    const speedLoss = timeGained(SECONDS_PER_DAY, gps.beta)
    expect((gravityGain - speedLoss) * 1e6).toBeCloseTo(38.5, 1)
  })
})
