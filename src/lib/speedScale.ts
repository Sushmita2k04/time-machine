/**
 * A "nines" scale for the speed slider.
 *
 * On a plain 0–100% slider, 99%, 99.9% and 99.99% would all squeeze into the last pixel, yet that is
 * where the time travel gets exciting. Here each quarter of the track adds one more nine:
 *   position 0     → 0% of light
 *   position 250   → 90%
 *   position 500   → 99%
 *   position 750   → 99.9%
 *   position 1000  → 99.99%
 * Formula: beta = 1 − 10^(−NINES · position / SLIDER_MAX).
 */

export const SLIDER_MAX = 1000
const NINES = 4

/** The fastest speed the slider reaches: 99.99% of light. */
export const MAX_SLIDER_BETA = 1 - 10 ** -NINES

export function betaFromSliderPosition(position: number): number {
  const clamped = Math.min(SLIDER_MAX, Math.max(0, position))
  return 1 - 10 ** ((-NINES * clamped) / SLIDER_MAX)
}

export function sliderPositionFromBeta(beta: number): number {
  const clamped = Math.min(MAX_SLIDER_BETA, Math.max(0, beta))
  // Math.max turns -0 (from log10(1) = 0) into a plain 0.
  return Math.max(0, (-Math.log10(1 - clamped) * SLIDER_MAX) / NINES)
}
