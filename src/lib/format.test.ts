import { describe, expect, it } from 'vitest'
import {
  formatDuration,
  formatLength,
  formatLightDistance,
  formatNumber,
  formatSpeed,
  formatStretch,
  formatYear,
} from './format'

describe('formatNumber', () => {
  it.each([
    [0, '0'],
    [2.294, '2.29'],
    [21.27, '21.27'],
    [123.45, '123.5'],
    [1234.5, '1,235'],
    [2_537_000, '2.54 million'],
    [5.47e9, '5.47 billion'],
    [0.0000072, '7.20 × 10⁻⁶'],
    [5.47e20, '5.47 × 10²⁰'],
    [Number.POSITIVE_INFINITY, '∞'],
  ])('formats %s as %s', (value, expected) => {
    expect(formatNumber(value)).toBe(expected)
  })

  it('respects the number of digits', () => {
    expect(formatNumber(2.294157, 4)).toBe('2.2942')
  })
})

describe('formatDuration', () => {
  const YEAR = 365.25 * 86_400

  it.each([
    [0, '0 s'],
    [1e-11, '1.00 × 10⁻¹¹ s'],
    [3.2e-9, '3.20 ns'],
    [7.214e-6, '7.21 µs'],
    [5.151e-3, '5.15 ms'],
    [0.5, '500 ms'],
    [42, '42.0 s'],
    [90, '1.50 min'],
    [3 * 3600, '3.00 hours'],
    [2 * 86_400, '2.00 days'],
    [21.27 * YEAR, '21.27 years'],
    [2_537_000 * YEAR, '2.54 million years'],
  ])('formats %s seconds as %s', (seconds, expected) => {
    expect(formatDuration(seconds)).toBe(expected)
  })
})

describe('formatSpeed', () => {
  const C_KM = 299_792.458

  it.each([
    [0.9, '90.0% c'],
    [0.99, '99.00% c'],
    [0.9999, '99.99% c'],
    [7.66 / C_KM, '7.66 km/s'],
    [191.7 / C_KM, '192 km/s'],
    [900 / 3600 / C_KM, '900 km/h'],
    [5 / 3600 / C_KM, '5 km/h'],
  ])('formats %s as %s', (beta, expected) => {
    expect(formatSpeed(beta)).toBe(expected)
  })
})

describe('formatStretch', () => {
  it('shows a normal factor at high speed', () => {
    expect(formatStretch(7.08881, 6.08881)).toBe('7.09')
  })

  it('shows the tiny extra near 1 instead of hiding it', () => {
    expect(formatStretch(1, 3.26e-10)).toBe('1 + 3.26 × 10⁻¹⁰')
  })

  it('shows exactly 1 when standing still', () => {
    expect(formatStretch(1, 0)).toBe('1')
  })
})

describe('formatLength', () => {
  it.each([
    [0, '0 m'],
    [0.0005, '5.00 × 10⁻⁴ m'],
    [0.0042, '4.20 mm'],
    [0.42, '42.0 cm'],
    [1.27, '1.27 m'],
    [12_700, '12.7 km'],
    [6.35e9, '6.35 million km'],
    [Infinity, '∞'],
  ])('%s m → %s', (metres, expected) => {
    expect(formatLength(metres)).toBe(expected)
  })
})

describe('formatLightDistance', () => {
  const YEAR = 365.25 * 86_400
  it.each([
    [1.28 / YEAR, '1.28 light seconds'],
    [750 / YEAR, '12.5 light minutes'],
    [(5 * 3600) / YEAR, '5.00 light hours'],
    [0.5, '183 light days'],
    [1, '1.00 light year'],
    [40.7, '40.7 light years'],
    [550, '550 light years'],
    [26_670, '26,670 light years'],
    [2_537_000, '2.54 million light years'],
  ])('%s ly → %s', (lightYears, expected) => {
    expect(formatLightDistance(lightYears)).toBe(expected)
  })
})

describe('formatYear', () => {
  it.each([
    [2030.9, '2030'],
    [28_697.2, '28,697'],
    [5.4761e14, '547.61 trillion'],
    [Infinity, '∞'],
  ])('%s → %s', (year, expected) => {
    expect(formatYear(year)).toBe(expected)
  })
})
