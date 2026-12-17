import { describe, expect, it } from 'vitest'
import { SECONDS_PER_YEAR } from './constants'
import { DESTINATIONS, findDestination } from './destinations'
import { SPEED_PRESETS } from './presets'
import { findShip, SHIPS } from './ships'
import { kineticEnergy, planTrip } from './trip'

describe('planTrip', () => {
  it('to Proxima Centauri at 99% of light speed', () => {
    const proxima = findDestination('proxima-centauri')!
    const trip = planTrip(proxima.distanceLy, 0.99, 1000)
    expect(trip.earthYears).toBeCloseTo(4.2894, 4)
    expect(trip.shipYears).toBeCloseTo(0.6051, 4)
    expect(trip.energyJoules / 1e20).toBeCloseTo(5.472, 3)
    expect(trip.worldEnergyYears).toBeCloseTo(0.88, 2)
  })

  it('takes no time and no energy for zero distance and zero mass', () => {
    const trip = planTrip(0, 0.5, 0)
    expect(trip.earthYears).toBe(0)
    expect(trip.shipYears).toBe(0)
    expect(trip.energyJoules).toBe(0)
  })

  it('rejects a trip that never moves, or bad numbers', () => {
    expect(() => planTrip(4, 0, 1000)).toThrow(RangeError)
    expect(() => planTrip(-1, 0.5, 1000)).toThrow(RangeError)
    expect(() => planTrip(4, 1, 1000)).toThrow(RangeError)
    expect(() => kineticEnergy(-5, 0.5)).toThrow(RangeError)
  })
})

describe('DESTINATIONS', () => {
  it('have unique ids and are sorted nearest first', () => {
    const ids = DESTINATIONS.map((d) => d.id)
    expect(new Set(ids).size).toBe(ids.length)
    for (let i = 1; i < DESTINATIONS.length; i++) {
      expect(DESTINATIONS[i].distanceLy).toBeGreaterThan(DESTINATIONS[i - 1].distanceLy)
    }
  })

  it('put the Moon about 1.28 light seconds away', () => {
    const moon = findDestination('moon')!
    expect(moon.distanceLy * SECONDS_PER_YEAR).toBeCloseTo(1.28, 2)
  })

  it('return undefined for an unknown id', () => {
    expect(findDestination('narnia')).toBeUndefined()
  })
})

describe('SPEED_PRESETS', () => {
  it('have unique ids, stay below light speed and go slowest first', () => {
    const ids = SPEED_PRESETS.map((p) => p.id)
    expect(new Set(ids).size).toBe(ids.length)
    for (const preset of SPEED_PRESETS) {
      expect(preset.beta).toBeGreaterThan(0)
      expect(preset.beta).toBeLessThan(1)
    }
    for (let i = 1; i < SPEED_PRESETS.length; i++) {
      expect(SPEED_PRESETS[i].beta).toBeGreaterThan(SPEED_PRESETS[i - 1].beta)
    }
  })

  it('mark only today-reachable speeds as real', () => {
    for (const preset of SPEED_PRESETS.filter((p) => p.real)) {
      expect(preset.beta).toBeLessThan(0.001)
    }
  })
})

describe('SHIPS', () => {
  it('have unique ids and go lightest first', () => {
    const ids = SHIPS.map((ship) => ship.id)
    expect(new Set(ids).size).toBe(ids.length)
    for (let i = 1; i < SHIPS.length; i++) {
      expect(SHIPS[i].massKg).toBeGreaterThan(SHIPS[i - 1].massKg)
    }
  })

  it('can be found by id', () => {
    expect(findShip('probe')?.massKg).toBe(1000)
    expect(findShip('ufo')).toBeUndefined()
  })
})
