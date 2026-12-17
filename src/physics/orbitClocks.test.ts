import { describe, expect, it } from 'vitest'
import { SECONDS_PER_DAY } from './constants'
import { EARTH_SCHWARZSCHILD_RADIUS, GPS_DRIFT, ISS_DRIFT, orbitClockDrift } from './orbitClocks'
import { findSpeedPreset } from './presets'

const MICRO = 1e6

describe('orbit clocks', () => {
  it('give the Earth a horizon of about 9 mm', () => {
    expect(EARTH_SCHWARZSCHILD_RADIUS * 1000).toBeCloseTo(8.87, 2)
  })

  it('put GPS clocks 45.7 µs a day ahead from gravity and 7.2 µs behind from speed', () => {
    expect(GPS_DRIFT.gravityGain * MICRO).toBeCloseTo(45.7, 1)
    expect(GPS_DRIFT.speedLoss * MICRO).toBeCloseTo(7.2, 1)
    expect(GPS_DRIFT.net * MICRO).toBeCloseTo(38.5, 1)
  })

  it('make space station clocks fall behind, because speed wins in a low orbit', () => {
    expect(ISS_DRIFT.net).toBeLessThan(0)
    expect(ISS_DRIFT.speedLoss * MICRO).toBeCloseTo(28.2, 1)
    expect(ISS_DRIFT.gravityGain * MICRO).toBeCloseTo(3.72, 2)
  })

  it('show no gravity effect for a clock that stays on the ground', () => {
    const drift = orbitClockDrift(6.371e6, 1e-9)
    expect(drift.gravityGain).toBe(0)
    expect(drift.net).toBeLessThan(0)
    expect(drift.speedLoss).toBeLessThan(1e-12 * SECONDS_PER_DAY)
  })
})

describe('findSpeedPreset', () => {
  it('finds a preset by id and rejects unknown ones', () => {
    expect(findSpeedPreset('iss').label).toBe('Space station (ISS)')
    expect(() => findSpeedPreset('warp-9')).toThrow(RangeError)
  })
})
