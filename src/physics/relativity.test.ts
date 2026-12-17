import { describe, expect, it } from 'vitest'
import { SECONDS_PER_DAY, SECONDS_PER_YEAR } from './constants'
import { SPEED_PRESETS } from './presets'
import {
  arrivalYear,
  betaFromSpeed,
  earthTimeFromShipTime,
  lorentzFactor,
  lorentzFactorMinusOne,
  shipTimeFromEarthTime,
  timeGained,
} from './relativity'

function presetBeta(id: string): number {
  const preset = SPEED_PRESETS.find((p) => p.id === id)
  if (!preset) throw new Error(`No preset ${id}`)
  return preset.beta
}

describe('lorentzFactor', () => {
  it('is 1 when standing still', () => {
    expect(lorentzFactor(0)).toBe(1)
  })

  it.each([
    [0.6, 1.25],
    [0.8, 5 / 3],
    [0.9, 2.294157339],
    [0.99, 7.08881205],
    [0.999, 22.36627204],
  ])('at %s of light speed is %s', (beta, gamma) => {
    expect(lorentzFactor(beta)).toBeCloseTo(gamma, 7)
  })

  it.each([1, 1.5, -0.1, Number.NaN, Number.POSITIVE_INFINITY])('rejects an impossible speed %s', (beta) => {
    expect(() => lorentzFactor(beta)).toThrow(RangeError)
  })
})

describe('lorentzFactorMinusOne', () => {
  it('matches gamma − 1 at high speed', () => {
    expect(lorentzFactorMinusOne(0.99)).toBeCloseTo(lorentzFactor(0.99) - 1, 12)
  })

  it('keeps the tiny effect at walking speed, where plain gamma rounds to exactly 1', () => {
    const beta = presetBeta('walking')
    expect(lorentzFactor(beta)).toBe(1)
    const result = lorentzFactorMinusOne(beta)
    expect(result).toBeGreaterThan(0)
    expect(result / ((beta * beta) / 2)).toBeCloseTo(1, 10)
  })
})

describe('ship time and Earth time', () => {
  it('1 ship year at 99.5% of light speed is about 10 Earth years', () => {
    expect(earthTimeFromShipTime(1, 0.995)).toBeCloseTo(10.0125, 3)
  })

  it('converts both ways', () => {
    const earth = earthTimeFromShipTime(3, 0.9)
    expect(shipTimeFromEarthTime(earth, 0.9)).toBeCloseTo(3, 12)
  })

  it('rejects negative time', () => {
    expect(() => earthTimeFromShipTime(-1, 0.5)).toThrow(RangeError)
    expect(() => shipTimeFromEarthTime(-1, 0.5)).toThrow(RangeError)
  })
})

describe('real-world checks', () => {
  it('ISS astronauts gain about 5 milliseconds in 6 months', () => {
    const gained = timeGained(SECONDS_PER_YEAR / 2, presetBeta('iss'))
    expect(gained).toBeGreaterThan(0.005)
    expect(gained).toBeLessThan(0.0052)
  })

  it('GPS satellite clocks run about 7.2 microseconds a day slow from speed alone', () => {
    const microseconds = timeGained(SECONDS_PER_DAY, presetBeta('gps')) * 1e6
    expect(microseconds).toBeCloseTo(7.2, 1)
  })
})

describe('betaFromSpeed', () => {
  it('turns metres per second into a fraction of light speed', () => {
    expect(betaFromSpeed(299_792_458 / 2)).toBe(0.5)
  })

  it('refuses light speed or faster', () => {
    expect(() => betaFromSpeed(299_792_458)).toThrow(RangeError)
  })
})

describe('arrivalYear', () => {
  it('counts only full years that have passed', () => {
    expect(arrivalYear(2026, 2.29)).toBe(2028)
    expect(arrivalYear(2026, 0)).toBe(2026)
  })
})
