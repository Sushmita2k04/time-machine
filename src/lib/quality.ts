/**
 * Picks how hard the 3D black hole may work on this device.
 *  - high: full ray steps, sharp resolution, glow (bloom)
 *  - low: fewer steps, lower resolution, no glow, for phones and weaker computers
 *  - none: no WebGL at all, so we show a drawn picture instead
 */
export type QualityTier = 'high' | 'low' | 'none'

export interface DeviceInfo {
  webgl: boolean
  /** Logical CPU cores, from navigator.hardwareConcurrency. */
  cores?: number
  /** Memory in GB, from navigator.deviceMemory (only some browsers share it). */
  memoryGb?: number
  /** True for touch-first devices like phones and tablets. */
  touch: boolean
}

export function pickQualityTier(device: DeviceInfo): QualityTier {
  if (!device.webgl) return 'none'
  if (device.touch) return 'low'
  if (device.cores !== undefined && device.cores <= 4) return 'low'
  if (device.memoryGb !== undefined && device.memoryGb <= 4) return 'low'
  return 'high'
}

export interface QualitySettings {
  maxSteps: number
  stepScale: number
  octaves: number
  /** Allowed device pixel ratio range. The low end is used when the frame rate drops. */
  dpr: [number, number]
  bloom: boolean
}

export const QUALITY_SETTINGS: Record<Exclude<QualityTier, 'none'>, QualitySettings> = {
  high: { maxSteps: 360, stepScale: 1, octaves: 5, dpr: [0.75, 1.25], bloom: true },
  low: { maxSteps: 220, stepScale: 1.3, octaves: 3, dpr: [0.5, 0.85], bloom: false },
}

/** Checks whether this browser can draw WebGL. */
export function hasWebGL(): boolean {
  if (typeof document === 'undefined') return false
  try {
    const canvas = document.createElement('canvas')
    return Boolean(canvas.getContext('webgl2') ?? canvas.getContext('webgl'))
  } catch {
    return false
  }
}

/** Reads what the browser tells us about this device. */
export function readDeviceInfo(): DeviceInfo {
  const nav =
    typeof navigator === 'undefined' ? undefined : (navigator as Navigator & { deviceMemory?: number })
  const touch =
    typeof window !== 'undefined' && typeof window.matchMedia === 'function'
      ? window.matchMedia('(pointer: coarse)').matches
      : false
  return {
    webgl: hasWebGL(),
    cores: nav?.hardwareConcurrency,
    memoryGb: nav?.deviceMemory,
    touch,
  }
}
