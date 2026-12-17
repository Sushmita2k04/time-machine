import { describe, expect, it } from 'vitest'
import { betaFromSliderPosition, MAX_SLIDER_BETA, SLIDER_MAX, sliderPositionFromBeta } from './speedScale'

describe('speed slider scale', () => {
  it.each([
    [0, 0],
    [250, 0.9],
    [500, 0.99],
    [750, 0.999],
    [1000, 0.9999],
  ])('position %s is %s of light speed', (position, beta) => {
    expect(betaFromSliderPosition(position)).toBeCloseTo(beta, 12)
  })

  it('goes back and forth without drifting', () => {
    for (const beta of [0, 0.123, 0.9, 0.99, 0.9995]) {
      expect(betaFromSliderPosition(sliderPositionFromBeta(beta))).toBeCloseTo(beta, 12)
    }
  })

  it('stays inside the track', () => {
    expect(betaFromSliderPosition(-50)).toBe(0)
    expect(betaFromSliderPosition(SLIDER_MAX + 50)).toBeCloseTo(MAX_SLIDER_BETA, 12)
    expect(sliderPositionFromBeta(0.999999)).toBeCloseTo(SLIDER_MAX, 9)
    expect(sliderPositionFromBeta(-1)).toBe(0)
  })

  it('puts real-world speeds right at the start', () => {
    expect(sliderPositionFromBeta(2.55e-5)).toBeLessThan(0.05)
  })
})
