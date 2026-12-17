import { describe, expect, it } from 'vitest'
import { formatNumber } from './format'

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
