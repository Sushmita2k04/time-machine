/**
 * A log scale for the "drop a clock" slider. The interesting heights above the event horizon range from
 * 100 horizon radii (time barely slows) down to 10⁻¹⁰ (time almost stops), so each slider step multiplies
 * the height by the same amount instead of adding to it.
 *   position 0     → 100 horizon radii above the edge (far away)
 *   position 1000  → 10⁻¹⁰ horizon radii above the edge (a hair's width away)
 */

export const HEIGHT_SLIDER_MAX = 1000
export const MAX_HEIGHT = 100
export const MIN_HEIGHT = 1e-10

const LOG_MAX = Math.log10(MAX_HEIGHT)
const LOG_MIN = Math.log10(MIN_HEIGHT)

export function heightFromSliderPosition(position: number): number {
  const t = Math.min(HEIGHT_SLIDER_MAX, Math.max(0, position)) / HEIGHT_SLIDER_MAX
  return 10 ** (LOG_MAX + (LOG_MIN - LOG_MAX) * t)
}

export function sliderPositionFromHeight(height: number): number {
  const clamped = Math.min(MAX_HEIGHT, Math.max(MIN_HEIGHT, height))
  // Math.max turns the -0 that the far end gives into a plain 0.
  return Math.max(0, ((Math.log10(clamped) - LOG_MAX) / (LOG_MIN - LOG_MAX)) * HEIGHT_SLIDER_MAX)
}
