import { describe, expect, it } from 'vitest'
import { plainDigits, spokenScientific } from './scientific'

describe('scientific text helpers', () => {
  it('turns superscript digits into plain ones', () => {
    expect(plainDigits('⁻¹⁰')).toBe('-10')
  })

  it('reads every exponent out for screen readers', () => {
    expect(spokenScientific('2.66 × 10⁻¹⁰ horizon radii')).toBe('2.66 × 10 to the power of -10 horizon radii')
    expect(spokenScientific('1 × 10³ and 2 × 10⁶')).toBe(
      '1 × 10 to the power of 3 and 2 × 10 to the power of 6',
    )
  })

  it('leaves text without exponents alone', () => {
    expect(spokenScientific('0.50 horizon radii')).toBe('0.50 horizon radii')
  })
})
