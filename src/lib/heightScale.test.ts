import { describe, expect, it } from 'vitest'
import {
  HEIGHT_SLIDER_MAX,
  heightFromSliderPosition,
  MAX_HEIGHT,
  MIN_HEIGHT,
  sliderPositionFromHeight,
} from './heightScale'

describe('height slider scale', () => {
  it('goes from far away on the left to a hair from the edge on the right', () => {
    expect(heightFromSliderPosition(0)).toBeCloseTo(MAX_HEIGHT)
    expect(heightFromSliderPosition(HEIGHT_SLIDER_MAX)).toBeCloseTo(MIN_HEIGHT, 20)
  })

  it('multiplies the height by the same amount for each equal step', () => {
    const a = heightFromSliderPosition(100)
    const b = heightFromSliderPosition(200)
    const c = heightFromSliderPosition(300)
    expect(a / b).toBeCloseTo(b / c)
  })

  it('turns a height back into the same slider position', () => {
    for (const position of [0, 137, 500, 912, HEIGHT_SLIDER_MAX]) {
      expect(sliderPositionFromHeight(heightFromSliderPosition(position))).toBeCloseTo(position, 6)
    }
  })

  it('keeps heights outside the range on the ends of the slider', () => {
    expect(sliderPositionFromHeight(1e6)).toBe(0)
    expect(sliderPositionFromHeight(0)).toBe(HEIGHT_SLIDER_MAX)
    expect(heightFromSliderPosition(-50)).toBeCloseTo(MAX_HEIGHT)
  })
})
