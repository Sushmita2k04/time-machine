import { describe, expect, it } from 'vitest'
import { hasWebGL, pickQualityTier, QUALITY_SETTINGS } from './quality'

describe('pickQualityTier', () => {
  it('shows the drawing when there is no WebGL', () => {
    expect(pickQualityTier({ webgl: false, touch: false, cores: 16, memoryGb: 32 })).toBe('none')
  })

  it('uses Lite on phones and tablets', () => {
    expect(pickQualityTier({ webgl: true, touch: true, cores: 8, memoryGb: 8 })).toBe('low')
  })

  it('uses Lite on computers with few cores or little memory', () => {
    expect(pickQualityTier({ webgl: true, touch: false, cores: 4 })).toBe('low')
    expect(pickQualityTier({ webgl: true, touch: false, cores: 12, memoryGb: 4 })).toBe('low')
  })

  it('uses High on a normal desktop, even when the browser hides its memory size', () => {
    expect(pickQualityTier({ webgl: true, touch: false, cores: 12, memoryGb: 16 })).toBe('high')
    expect(pickQualityTier({ webgl: true, touch: false, cores: 8 })).toBe('high')
  })
})

describe('QUALITY_SETTINGS', () => {
  it('make Lite cheaper than High in every way', () => {
    const { high, low } = QUALITY_SETTINGS
    expect(low.maxSteps).toBeLessThan(high.maxSteps)
    expect(low.octaves).toBeLessThan(high.octaves)
    expect(low.dpr[1]).toBeLessThan(high.dpr[1])
    expect(low.bloom).toBe(false)
  })
})

describe('hasWebGL', () => {
  it('says no when the browser cannot create a WebGL context', () => {
    // The test setup makes every canvas return null, like a browser without WebGL.
    expect(hasWebGL()).toBe(false)
  })
})
